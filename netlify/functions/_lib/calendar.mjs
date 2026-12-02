/**
 * Traducción entre los turnos del turnero y los eventos de Google Calendar.
 * Funciones puras (sin red), testeadas en calendar.test.js.
 *
 * Hay UN solo calendario. Cada chica se distingue por el color del evento:
 * Anto rosa, Naty verde, Angie azul (ver `calendarColor` en el catálogo).
 * - Eventos creados por el turnero: llevan `proId` en extendedProperties.
 * - Eventos cargados a mano: se asignan por color.
 * - Eventos sin color (o de otro color): bloquean a TODAS (ej. "estudio cerrado").
 * - Eventos marcados como "Disponible" (transparent) o cancelados: no bloquean.
 */
import { PROFESSIONALS } from '../../../src/data/catalog.js'
import { nowInStudio, formatTime } from '../../../src/domain/slots.js'
import { visibleQuestions, formatPrice } from '../../../src/domain/quote.js'

export const EVERYONE = '*'
export const SOURCE = 'urbana-turnero'
const OFFSET = '-03:00' // Argentina, sin horario de verano

const proByColor = Object.fromEntries(PROFESSIONALS.map((p) => [p.calendarColor, p.id]))

/** 'YYYY-MM-DD' + minutos → '2026-12-05T10:30:00-03:00' */
export function toIso(date, minutes) {
  return `${date}T${formatTime(minutes)}:00${OFFSET}`
}

function proOf(event) {
  return event.extendedProperties?.private?.proId ?? proByColor[event.colorId] ?? EVERYONE
}

/** Rango [inicio, fin] del evento en un día dado, en minutos de Argentina. */
function rangeOn(event, date) {
  if (event.start?.date) {
    // Evento de día completo: end.date es exclusivo.
    return event.start.date <= date && date < event.end.date ? { start: 0, end: 24 * 60 } : null
  }
  const s = nowInStudio(new Date(event.start.dateTime))
  const e = nowInStudio(new Date(event.end.dateTime))
  if (s.date > date || e.date < date) return null
  return { start: s.date < date ? 0 : s.minutes, end: e.date > date ? 24 * 60 : e.minutes }
}

/**
 * Devuelve busyFor(proId) para un día: los turnos de esa chica más los
 * eventos que bloquean a todas.
 */
export function busyForDay(events, date) {
  const byPro = new Map()
  for (const event of events) {
    if (event.status === 'cancelled' || event.transparency === 'transparent') continue
    const range = rangeOn(event, date)
    if (!range) continue
    const pro = proOf(event)
    if (!byPro.has(pro)) byPro.set(pro, [])
    byPro.get(pro).push(range)
  }
  return (proId) => [...(byPro.get(proId) ?? []), ...(byPro.get(EVERYONE) ?? [])]
}

/** Respuestas legibles para la descripción del evento. */
export function describeAnswers(service, answers) {
  const lines = []
  for (const q of visibleQuestions(service, answers)) {
    const value = answers[q.id]
    if (value == null || value === '' || (Array.isArray(value) && !value.length)) continue
    const values = Array.isArray(value) ? value : [value]
    const labels = values.map((v) => q.options?.find((o) => o.value === v)?.label ?? String(v))
    lines.push(`• ${q.label} ${labels.join(', ')}`)
  }
  return lines
}

/** Arma el evento de Google Calendar para un turno. */
export function buildEvent({ booking, service, pro, contact, answers }) {
  const pending = booking.status === 'pending_deposit'
  const description = [
    `Clienta: ${contact.name}`,
    contact.email ? `Email: ${contact.email}` : null,
    contact.phone ? `WhatsApp: ${contact.phone}` : null,
    '',
    `Servicio: ${service.name}`,
    `Con: ${pro.name}`,
    ...describeAnswers(service, answers),
    '',
    `Total (lista): ${formatPrice(booking.price)}`,
    booking.deposit ? `Seña: ${formatPrice(booking.deposit)} · ${pending ? 'PENDIENTE' : 'pagada'}` : 'Seña: no corresponde (ya es clienta)',
    '',
    'Reservado desde el turnero online de Urbana.',
  ].filter((l) => l !== null)

  return {
    summary: `${pro.name} · ${service.name} — ${contact.name}${pending ? ' (seña pendiente)' : ''}`,
    description: description.join('\n'),
    location: 'Urbana Beauty Studio · Av. Rivadavia 10850, 10°, Liniers, CABA',
    colorId: pro.calendarColor,
    start: { dateTime: toIso(booking.date, booking.start), timeZone: 'America/Argentina/Buenos_Aires' },
    end: { dateTime: toIso(booking.date, booking.start + booking.minutes), timeZone: 'America/Argentina/Buenos_Aires' },
    attendees: contact.email ? [{ email: contact.email, displayName: contact.name }] : undefined,
    guestsCanSeeOtherGuests: false,
    guestsCanInviteOthers: false,
    extendedProperties: {
      private: {
        source: SOURCE,
        bookingId: booking.id,
        proId: pro.id,
        serviceId: service.id,
        status: booking.status,
        clientEmail: contact.email || '',
        clientPhone: contact.phone || '',
      },
    },
  }
}
