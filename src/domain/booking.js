/**
 * Lógica de reserva compartida entre la demo (navegador) y el servidor
 * (funciones de Netlify): horarios libres y validación completa del pedido.
 * No sabe de dónde salen los turnos ocupados: se los pasan con `busyFor`.
 */
import { PROFESSIONALS, findService, minutesWith } from '../data/catalog.js'
import { blockingReason, missingAnswers, quote, requiredWarnings } from './quote.js'
import { freeStarts, nowInStudio, workWindow, MIN_NOTICE } from './slots.js'
import { validateContact } from './contact.js'

export const DAYS_AHEAD = 28

export function prosFor(service, proChoice) {
  const pros = PROFESSIONALS.filter((p) => service.pros.includes(p.id))
  return proChoice && proChoice !== 'any' ? pros.filter((p) => p.id === proChoice) : pros
}

/**
 * Horarios libres de un día. Con la opción conjunta ("Anto o Naty") une las
 * agendas; cada horario dice qué profesionales están libres.
 * `busyFor(proId)` devuelve [{ start, end }] en minutos de ese día.
 */
export function slotsForDay({ service, baseMinutes, proChoice, date, busyFor, now = nowInStudio() }) {
  if (date < now.date) return []
  const notBefore = date === now.date ? now.minutes + MIN_NOTICE : 0
  const byStart = new Map()
  for (const pro of prosFor(service, proChoice)) {
    const starts = freeStarts({
      window: workWindow(pro, service, date),
      busy: busyFor(pro.id),
      duration: minutesWith(pro.id, service.id, baseMinutes),
      notBefore,
    })
    for (const start of starts) {
      if (!byStart.has(start)) byStart.set(start, [])
      byStart.get(start).push(pro.id)
    }
  }
  return [...byStart.entries()].sort(([a], [b]) => a - b).map(([start, pros]) => ({ start, pros }))
}

export class BookingError extends Error {}

/**
 * Valida un pedido de reserva tal como llega del navegador y recalcula precio
 * y duración desde el catálogo. Nunca se usa un precio enviado por el cliente.
 */
export function validateBookingRequest({ serviceId, answers = {}, contact = {}, acknowledgedWarnings = [], acceptedPolicies, date, start }) {
  const found = findService(serviceId)
  if (!found || found.service.consultOnly) throw new BookingError('Este servicio no se reserva online.')
  const { service, category } = found
  if (typeof answers !== 'object' || Array.isArray(answers)) throw new BookingError('Respuestas inválidas.')
  if (missingAnswers(service, answers).length) throw new BookingError('Faltan respuestas.')
  const block = blockingReason(service, answers)
  if (block) throw new BookingError(block)
  const pending = requiredWarnings(service, answers).filter((w) => !acknowledgedWarnings.includes(w))
  if (pending.length) throw new BookingError('Falta confirmar que leíste los avisos.')
  if (acceptedPolicies !== true) throw new BookingError('Falta aceptar las políticas.')
  if (Object.keys(validateContact(contact)).length) throw new BookingError('Revisá tus datos.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date)) || !Number.isInteger(start)) throw new BookingError('Horario inválido.')
  return { service, category, quote: quote(service, answers) }
}
