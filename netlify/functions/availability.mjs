/**
 * GET /api/availability?serviceId=&answers=&proChoice=[&date=]
 * Sin `date`: días con horarios libres en las próximas semanas.
 * Con `date`: horarios libres de ese día.
 * La disponibilidad sale del calendario de Urbana en Google Calendar.
 */
import { findService } from '../../src/data/catalog.js'
import { quote } from '../../src/domain/quote.js'
import { addDays, nowInStudio } from '../../src/domain/slots.js'
import { BookingError, DAYS_AHEAD, slotsForDay } from '../../src/domain/booking.js'
import { listEvents } from './_lib/google.mjs'
import { busyForDay, toIso } from './_lib/calendar.mjs'
import { handler, json } from './_lib/http.mjs'

function parseAnswers(raw) {
  if (!raw) return {}
  if (raw.length > 4000) throw new BookingError('Respuestas inválidas.')
  try {
    const value = JSON.parse(raw)
    if (typeof value !== 'object' || Array.isArray(value) || value === null) throw new Error()
    return value
  } catch {
    throw new BookingError('Respuestas inválidas.')
  }
}

export default handler(async (req) => {
  const params = new URL(req.url).searchParams
  const found = findService(params.get('serviceId') ?? '')
  if (!found || found.service.consultOnly) throw new BookingError('Servicio inválido.')
  const { service } = found
  const answers = parseAnswers(params.get('answers'))
  const proChoice = params.get('proChoice') || 'any'
  const date = params.get('date')
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new BookingError('Fecha inválida.')

  const { minutes: baseMinutes } = quote(service, answers)
  const today = nowInStudio().date
  const from = date ?? today
  const to = date ?? addDays(today, DAYS_AHEAD - 1)
  const events = await listEvents({ timeMin: toIso(from, 0), timeMax: toIso(addDays(to, 1), 0) })

  const slotsOn = (day) => slotsForDay({ service, baseMinutes, proChoice, date: day, busyFor: busyForDay(events, day) })

  if (date) return json({ slots: slotsOn(date) })

  const days = []
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const day = addDays(today, i)
    const count = slotsOn(day).length
    if (count) days.push({ date: day, count })
  }
  return json({ days })
})

export const config = { path: '/api/availability', method: 'GET' }
