import { describe, expect, it } from 'vitest'
import { findService, PROFESSIONALS } from '../../../src/data/catalog.js'
import { buildEvent, busyForDay, toIso } from './calendar.mjs'

const ev = (start, end, extra = {}) => ({ start: { dateTime: start }, end: { dateTime: end }, ...extra })

describe('busyForDay', () => {
  const day = '2026-12-05'
  const events = [
    ev('2026-12-05T10:00:00-03:00', '2026-12-05T11:30:00-03:00', { colorId: '4' }), // rosa → Anto
    ev('2026-12-05T13:00:00-03:00', '2026-12-05T14:00:00-03:00', { colorId: '10' }), // verde → Naty
    ev('2026-12-05T16:00:00-03:00', '2026-12-05T17:00:00-03:00'), // sin color → todas
    ev('2026-12-05T09:00:00-03:00', '2026-12-05T10:00:00-03:00', { colorId: '4', transparency: 'transparent' }),
    ev('2026-12-05T12:00:00-03:00', '2026-12-05T12:30:00-03:00', { extendedProperties: { private: { proId: 'angie' } } }),
    ev('2026-12-06T10:00:00-03:00', '2026-12-06T11:00:00-03:00', { colorId: '4' }), // otro día
  ]
  const busy = busyForDay(events, day)

  it('asigna por color y suma los eventos que bloquean a todas', () => {
    expect(busy('anto')).toEqual([{ start: 600, end: 690 }, { start: 960, end: 1020 }])
    expect(busy('naty')).toEqual([{ start: 780, end: 840 }, { start: 960, end: 1020 }])
    expect(busy('angie')).toEqual([{ start: 720, end: 750 }, { start: 960, end: 1020 }])
  })

  it('un evento de día completo bloquea todo el día', () => {
    const allDay = busyForDay([{ start: { date: day }, end: { date: '2026-12-06' }, colorId: '9' }], day)
    expect(allDay('angie')).toEqual([{ start: 0, end: 1440 }])
    expect(allDay('anto')).toEqual([])
  })
})

describe('buildEvent', () => {
  const { service } = findService('pestanas-set')
  const anto = PROFESSIONALS.find((p) => p.id === 'anto')
  const booking = { id: 'b1', date: '2026-12-05', start: 600, minutes: 90, price: 50400, deposit: 25200, status: 'pending_deposit' }
  const event = buildEvent({
    booking,
    service,
    pro: anto,
    contact: { name: 'Sol', email: 'sol@example.com', phone: '1155551234' },
    answers: { removerPestanas: 'no', estilo: 'foxy' },
  })

  it('usa el color de la profesional, la hora de Argentina e invita a la clienta', () => {
    expect(event.colorId).toBe('4')
    expect(event.start.dateTime).toBe('2026-12-05T10:00:00-03:00')
    expect(event.end.dateTime).toBe('2026-12-05T11:30:00-03:00')
    expect(event.attendees).toEqual([{ email: 'sol@example.com', displayName: 'Sol' }])
    expect(event.summary).toBe('Anto · Extensiones · set nuevo — Sol (seña pendiente)')
  })

  it('deja las respuestas legibles en la descripción', () => {
    expect(event.description).toContain('Foxy (Tech 3 LU)')
    expect(event.description).toContain('Seña: $25.200 · PENDIENTE')
  })

  it('toIso arma la fecha con el huso de Argentina', () => {
    expect(toIso('2026-12-05', 15 * 60 + 30)).toBe('2026-12-05T15:30:00-03:00')
  })
})
