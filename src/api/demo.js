/**
 * Implementación de DEMO de la API del turnero.
 *
 * Simula la agenda de cada chica, las reservas y la seña sin conectarse a
 * nada: todo vive en el navegador (localStorage). Sirve para mostrar el flujo
 * en GitHub Pages o Netlify sin credenciales.
 *
 * Tiene la misma interfaz que tendrá la API real (src/api/http.js), así que el
 * resto de la app no cambia cuando se conecte Google Calendar y Mercado Pago.
 */
import { PROFESSIONALS, findService, minutesWith } from '../data/catalog.js'
import { quote, blockingReason, missingAnswers, requiredWarnings } from '../domain/quote.js'
import { addDays, freeStarts, nowInStudio, workWindow, MIN_NOTICE } from '../domain/slots.js'
import { normalizeEmail, normalizePhone, reminderChannels, validateContact } from '../domain/contact.js'

const STORAGE_KEY = 'urbana-demo-v1'
const DAYS_AHEAD = 28

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? { bookings: [], clients: [] }
  } catch {
    return { bookings: [], clients: [] }
  }
}

function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Modo privado o almacenamiento lleno: la demo sigue andando sin persistir.
  }
}

/** Número pseudoaleatorio estable a partir de un texto (misma agenda en cada visita). */
function seeded(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}

/** Turnos "ya tomados" inventados para que la agenda no se vea vacía. */
function fakeBusy(proId, dateStr) {
  const busy = []
  const blocks = Math.floor(seeded(`${proId}${dateStr}n`) * 4)
  for (let i = 0; i < blocks; i++) {
    const start = 9 * 60 + Math.floor(seeded(`${proId}${dateStr}${i}s`) * 16) * 30
    const length = (2 + Math.floor(seeded(`${proId}${dateStr}${i}l`) * 4)) * 30
    busy.push({ start, end: start + length })
  }
  return busy
}

function busyFor(proId, dateStr) {
  const booked = load()
    .bookings.filter((b) => b.proId === proId && b.date === dateStr && b.status !== 'expired')
    .map((b) => ({ start: b.start, end: b.start + b.minutes }))
  return [...fakeBusy(proId, dateStr), ...booked]
}

function prosFor(service, proChoice) {
  const pros = PROFESSIONALS.filter((p) => service.pros.includes(p.id))
  return proChoice && proChoice !== 'any' ? pros.filter((p) => p.id === proChoice) : pros
}

/** Horarios libres de un día. Si se elige "cualquiera", une las agendas. */
function slotsForDay(service, minutes, proChoice, dateStr) {
  const now = nowInStudio()
  if (dateStr < now.date) return []
  const notBefore = dateStr === now.date ? now.minutes + MIN_NOTICE : 0
  const byStart = new Map()
  for (const pro of prosFor(service, proChoice)) {
    const starts = freeStarts({
      window: workWindow(pro, service, dateStr),
      busy: busyFor(pro.id, dateStr),
      duration: minutesWith(pro.id, service.id, minutes),
      notBefore,
    })
    for (const start of starts) {
      if (!byStart.has(start)) byStart.set(start, [])
      byStart.get(start).push(pro.id)
    }
  }
  return [...byStart.entries()]
    .sort(([a], [b]) => a - b)
    .map(([start, pros]) => ({ start, pros }))
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms))

export const demoApi = {
  mode: 'demo',

  /** Días con al menos un horario libre en las próximas semanas. */
  async getDays({ serviceId, answers, proChoice }) {
    await delay(150)
    const { service } = findService(serviceId)
    const { minutes } = quote(service, answers)
    const today = nowInStudio().date
    const days = []
    for (let i = 0; i < DAYS_AHEAD; i++) {
      const date = addDays(today, i)
      const slots = slotsForDay(service, minutes, proChoice, date)
      if (slots.length) days.push({ date, count: slots.length })
    }
    return days
  },

  async getSlots({ serviceId, answers, proChoice, date }) {
    await delay(120)
    const { service } = findService(serviceId)
    const { minutes } = quote(service, answers)
    return slotsForDay(service, minutes, proChoice, date)
  },

  /**
   * Crea la reserva. Igual que hará el backend real: recalcula precio y
   * duración, valida todo de nuevo y verifica que el horario siga libre.
   */
  async createBooking({ serviceId, answers, proChoice, date, start, contact, acknowledgedWarnings, acceptedPolicies }) {
    await delay(500)
    const found = findService(serviceId)
    if (!found || found.service.consultOnly) throw new Error('Este servicio no se reserva online.')
    const { service } = found

    if (missingAnswers(service, answers).length) throw new Error('Faltan respuestas.')
    if (blockingReason(service, answers)) throw new Error(blockingReason(service, answers))
    const pending = requiredWarnings(service, answers).filter((w) => !acknowledgedWarnings?.includes(w))
    if (pending.length) throw new Error('Falta confirmar que leíste los avisos.')
    if (!acceptedPolicies) throw new Error('Falta aceptar las políticas.')
    if (Object.keys(validateContact(contact)).length) throw new Error('Revisá tus datos.')

    const { price, minutes: baseMinutes, deposit } = quote(service, answers)
    const slot = slotsForDay(service, baseMinutes, proChoice, date).find((s) => s.start === start)
    if (!slot) throw new Error('Ese horario se acaba de ocupar. Elegí otro, por favor.')
    const proId = slot.pros[0]
    const minutes = minutesWith(proId, serviceId, baseMinutes)

    const email = normalizeEmail(contact.email)
    const phone = normalizePhone(contact.phone)
    const state = load()
    const returning = state.clients.some((c) => (email && c.email === email) || (phone && c.phone === phone))

    const booking = {
      id: crypto.randomUUID(),
      serviceId,
      proId,
      date,
      start,
      minutes,
      price,
      deposit: returning ? 0 : deposit,
      status: returning ? 'confirmed' : 'pending_deposit',
      createdAt: Date.now(),
    }
    state.bookings.push(booking)
    save(state)

    return {
      ...booking,
      channels: reminderChannels(contact),
      // En producción esto es el init_point de una preferencia de Mercado Pago.
      paymentUrl: returning ? null : `#demo-pago-${booking.id}`,
      _client: { email, phone },
    }
  },

  /** Simula el webhook de Mercado Pago aprobando el pago. */
  async simulateDepositPaid(bookingId, client) {
    await delay(700)
    const state = load()
    const booking = state.bookings.find((b) => b.id === bookingId)
    if (!booking) throw new Error('No encontramos la reserva.')
    booking.status = 'confirmed'
    state.clients.push(client)
    save(state)
    return booking
  },

  resetDemo() {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* nada que borrar */
    }
  },
}
