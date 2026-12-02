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
import { findService, minutesWith } from '../data/catalog.js'
import { quote } from '../domain/quote.js'
import { addDays, nowInStudio } from '../domain/slots.js'
import { normalizeEmail, normalizePhone, reminderChannels } from '../domain/contact.js'
import { DAYS_AHEAD, slotsForDay as computeSlots, validateBookingRequest } from '../domain/booking.js'

const STORAGE_KEY = 'urbana-demo-v1'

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

function slotsForDay(service, baseMinutes, proChoice, date) {
  return computeSlots({ service, baseMinutes, proChoice, date, busyFor: (proId) => busyFor(proId, date) })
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
  async createBooking(request) {
    await delay(500)
    const { serviceId, proChoice, date, start, contact } = request
    const { service, quote: q } = validateBookingRequest(request)
    const { price, minutes: baseMinutes, deposit } = q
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
