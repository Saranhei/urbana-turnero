/**
 * Cálculo de horarios libres. Trabaja con minutos desde la medianoche, en la
 * hora de Argentina, para no depender de la zona horaria del dispositivo.
 */
export const TIMEZONE = 'America/Argentina/Buenos_Aires'
export const SLOT_STEP = 30 // cada cuántos minutos se ofrece un turno
export const MIN_NOTICE = 120 // no se puede reservar con menos de 2 h de anticipación

/** Día de la semana (0 = domingo) de una fecha 'YYYY-MM-DD'. */
export function dayOfWeek(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + days))
  return date.toISOString().slice(0, 10)
}

/** Fecha y minuto actuales en Argentina. */
export function nowInStudio(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  )
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  }
}

/**
 * Ventana de trabajo [desde, hasta] en minutos para una profesional, un
 * servicio y un día, o null si ese día no se puede.
 */
export function workWindow(pro, service, dateStr) {
  const dow = dayOfWeek(dateStr)
  if (service.days && !service.days.includes(dow)) return null
  const proHours = pro.schedule[dow]
  if (!proHours) return null
  let [from, to] = proHours
  const serviceHours = service.hours?.[dow]
  if (serviceHours) {
    from = Math.max(from, serviceHours[0])
    to = Math.min(to, serviceHours[1])
  }
  return from < to ? [from * 60, to * 60] : null
}

const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd

/**
 * Horarios de inicio libres dentro de la ventana, donde entra un turno de
 * `duration` minutos sin pisar ningún intervalo ocupado.
 * `busy`: [{ start, end }] en minutos.
 */
export function freeStarts({ window, busy, duration, notBefore = 0, step = SLOT_STEP }) {
  if (!window || duration <= 0) return []
  const [from, to] = window
  const starts = []
  for (let start = from; start + duration <= to; start += step) {
    if (start < notBefore) continue
    if (busy.some((b) => overlaps(start, start + duration, b.start, b.end))) continue
    starts.push(start)
  }
  return starts
}

export function formatTime(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

const DAY_NAMES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
const MONTH_NAMES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export function formatDay(dateStr) {
  const [, m, d] = dateStr.split('-').map(Number)
  return { weekday: DAY_NAMES[dayOfWeek(dateStr)], day: d, month: MONTH_NAMES[m - 1] }
}

export function formatLongDate(dateStr) {
  const names = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
  const [, m, d] = dateStr.split('-').map(Number)
  return `${names[dayOfWeek(dateStr)]} ${d} de ${months[m - 1]}`
}
