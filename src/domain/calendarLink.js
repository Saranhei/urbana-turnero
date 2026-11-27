/**
 * Links para que la clienta agregue el turno a su calendario sin backend:
 * - Google Calendar: link "render?action=TEMPLATE" con el evento prellenado.
 * - Apple / Outlook: archivo .ics.
 *
 * En la fase 2 esto se complementa con la invitación automática (la clienta
 * queda como invitada del evento en el calendario de la profesional).
 */
import { STUDIO } from '../data/catalog.js'

const AR_OFFSET_HOURS = 3 // Argentina es UTC-3 todo el año

/** 'YYYY-MM-DD' + minutos (hora de Argentina) → '20261128T130000Z' */
function toUtcStamp(dateStr, minutes) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d, 0, minutes) + AR_OFFSET_HOURS * 3600_000)
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function eventData({ serviceName, proName, date, start, minutes }) {
  return {
    title: `${serviceName} · ${STUDIO.name}`,
    start: toUtcStamp(date, start),
    end: toUtcStamp(date, start + minutes),
    details: `Turno con ${proName}. Tolerancia de 10 minutos. Para reprogramar, avisanos con 48 h hábiles de anticipación.`,
    location: STUDIO.address,
  }
}

export function googleCalendarUrl(booking) {
  const e = eventData(booking)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${e.start}/${e.end}`,
    details: e.details,
    location: e.location,
    ctz: 'America/Argentina/Buenos_Aires',
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

/** Escapa texto según RFC 5545. */
const icsText = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

export function icsContent(booking) {
  const e = eventData(booking)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Urbana Beauty Studio//Turnero//ES',
    'BEGIN:VEVENT',
    `UID:${booking.id}@urbana-turnero`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART:${e.start}`,
    `DTEND:${e.end}`,
    `SUMMARY:${icsText(e.title)}`,
    `DESCRIPTION:${icsText(e.details)}`,
    `LOCATION:${icsText(e.location)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Mañana tenés turno en Urbana',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

export function downloadIcs(booking) {
  const blob = new Blob([icsContent(booking)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'turno-urbana.ics'
  a.click()
  URL.revokeObjectURL(url)
}
