/**
 * POST /api/book
 * Valida el pedido, recalcula precio y duración, verifica que el horario siga
 * libre y crea el evento en el calendario de Urbana con el color de la chica.
 * Si la clienta dejó email, Google le manda la invitación a su calendario.
 * La seña se pide solo si ese email o teléfono no tiene turnos confirmados.
 */
import { PROFESSIONALS, minutesWith } from '../../src/data/catalog.js'
import { normalizeEmail, normalizePhone, reminderChannels } from '../../src/domain/contact.js'
import { addDays } from '../../src/domain/slots.js'
import { BookingError, slotsForDay, validateBookingRequest } from '../../src/domain/booking.js'
import { insertEvent, listEvents } from './_lib/google.mjs'
import { SOURCE, buildEvent, busyForDay, toIso } from './_lib/calendar.mjs'
import { handler, json, readJson } from './_lib/http.mjs'

/** ¿Ya tiene un turno confirmado con ese email o teléfono? (últimos 2 años) */
async function isReturning({ email, phone }) {
  const now = new Date()
  const range = {
    timeMin: new Date(now.getTime() - 2 * 365 * 86400_000).toISOString(),
    timeMax: new Date(now.getTime() + 365 * 86400_000).toISOString(),
  }
  const queries = []
  if (email) queries.push(listEvents({ ...range, privateExtendedProperty: `clientEmail=${email}` }))
  if (phone) queries.push(listEvents({ ...range, privateExtendedProperty: `clientPhone=${phone}` }))
  const results = (await Promise.all(queries)).flat()
  return results.some((e) => e.extendedProperties?.private?.source === SOURCE && e.extendedProperties.private.status === 'confirmed')
}

export default handler(async (req) => {
  const request = await readJson(req)
  const { service, quote: q } = validateBookingRequest(request)
  const { date, start, proChoice = 'any', answers = {} } = request
  const contact = {
    name: String(request.contact.name).trim().slice(0, 80),
    email: normalizeEmail(request.contact.email ?? ''),
    phone: normalizePhone(request.contact.phone ?? ''),
  }

  // Se vuelve a mirar el calendario justo antes de reservar.
  const events = await listEvents({ timeMin: toIso(date, 0), timeMax: toIso(addDays(date, 1), 0) })
  const slot = slotsForDay({ service, baseMinutes: q.minutes, proChoice, date, busyFor: busyForDay(events, date) }).find(
    (s) => s.start === start,
  )
  if (!slot) throw new BookingError('Ese horario se acaba de ocupar. Elegí otro, por favor.')

  const pro = PROFESSIONALS.find((p) => p.id === slot.pros[0])
  const returning = await isReturning(contact)
  const booking = {
    id: crypto.randomUUID(),
    serviceId: service.id,
    proId: pro.id,
    date,
    start,
    minutes: minutesWith(pro.id, service.id, q.minutes),
    price: q.price,
    deposit: returning ? 0 : q.deposit,
    status: returning ? 'confirmed' : 'pending_deposit',
  }

  await insertEvent(buildEvent({ booking, service, pro, contact, answers }), { notify: Boolean(contact.email) })

  return json({
    ...booking,
    channels: reminderChannels(contact),
    // Fase 6: acá va el link de pago de Mercado Pago.
    paymentUrl: null,
  })
})

export const config = { path: '/api/book', method: 'POST' }
