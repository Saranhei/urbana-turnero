import { describe, expect, it } from 'vitest'
import { findService } from '../data/catalog.js'
import { blockingReason, missingAnswers, quote, requiredWarnings } from './quote.js'
import { freeStarts, workWindow } from './slots.js'
import { validateContact } from './contact.js'

const svc = (id) => findService(id).service

describe('quote', () => {
  it('servicio simple: precio de lista y seña del 50%', () => {
    const q = quote(svc('unas-nivelacion'), { removerUnas: 'no' })
    expect(q.price).toBe(38400)
    expect(q.deposit).toBe(19200)
    expect(q.minutes).toBe(60)
  })

  it('suma remoción de otro salón; el diseño suma tiempo pero no precio online', () => {
    const q = quote(svc('unas-capping'), { removerUnas: 'si', disenoUnas: 'complejo' })
    expect(q.price).toBe(43000 + 12000)
    expect(q.minutes).toBe(90 + 30 + 30)
    expect(quote(svc('unas-nivelacion'), { removerUnas: 'no', disenoUnas: 'simple' }).minutes).toBe(75)
  })

  it('Naty suma media hora en pestañas, con tope de 2 h; Anto no', async () => {
    const { minutesWith } = await import('../data/catalog.js')
    expect(minutesWith('naty', 'pestanas-set', 75)).toBe(105)
    expect(minutesWith('naty', 'pestanas-set', 120)).toBe(120) // remoción + aplicación: tope
    expect(minutesWith('anto', 'pestanas-set', 120)).toBe(120)
    expect(minutesWith('naty', 'fac-basica', 60)).toBe(60)
  })

  it('ignora respuestas de preguntas que quedaron ocultas', () => {
    const q = quote(svc('micro-cejas'), {
      sesion: 'retoque', // oculta la pregunta de trabajo previo
      primeraEnUrbana: 'si',
      trabajoPrevio: 'si',
      tecnica: 'microblading',
    })
    expect(requiredWarnings(svc('micro-cejas'), { sesion: 'retoque', trabajoPrevio: 'si' })).not.toContain('microTrabajoPrevio')
    expect(q.price).toBe(72000)
  })

  it('micropigmentación: precio según primera sesión o retoque', () => {
    expect(quote(svc('micro-cejas'), { sesion: 'primera', tecnica: 'combinadas' }).price).toBe(180000)
    expect(quote(svc('micro-cejas'), { sesion: 'retoque', primeraEnUrbana: 'si', tecnica: 'combinadas' }).price).toBe(90000)
    expect(quote(svc('micro-labios'), { sesion: 'retoque', primeraEnUrbana: 'si' }).deposit).toBe(50000)
  })

  it('pestañas: set y service tienen precios distintos', () => {
    expect(quote(svc('pestanas-set'), { removerPestanas: 'no', estilo: 'miami' }).price).toBe(52000)
    expect(quote(svc('pestanas-service'), { condicionService: 'si', estilo: 'miami' }).price).toBe(45600)
  })
})

describe('preguntas y avisos', () => {
  it('suma la remoción solo si hay extensiones de otro salón', () => {
    expect(quote(svc('pestanas-set'), { removerPestanas: 'si', estilo: 'clasicas' })).toMatchObject({ price: 48000 + 12000, minutes: 75 + 30 })
    expect(quote(svc('pestanas-set'), { removerPestanas: 'no', estilo: 'clasicas' }).price).toBe(48000)
  })

  it('lifting: suma remoción si tiene extensiones, de donde sean', () => {
    expect(quote(svc('lifting'), { tienePestanas: 'si' }).price).toBe(40800 + 24000)
  })

  it('detecta preguntas sin responder', () => {
    expect(missingAnswers(svc('micro-cejas'), {}).map((q) => q.id)).toEqual(['sesion', 'tecnica'])
  })

  it('bloquea el service si el set no es de Urbana', () => {
    expect(blockingReason(svc('pestanas-service'), { condicionService: 'no' })).toMatch(/set nuevo/)
    expect(blockingReason(svc('pestanas-service'), { condicionService: 'si' })).toBeNull()
  })

  it('micropigmentación siempre pide contraindicaciones; un trabajo previo suma otro aviso', () => {
    expect(requiredWarnings(svc('micro-pecas'), { sesion: 'primera', trabajoPrevio: 'no' })).toEqual(['microContraindicaciones'])
    expect(requiredWarnings(svc('micro-pecas'), { sesion: 'primera', trabajoPrevio: 'si' })).toContain('microTrabajoPrevio')
  })
})

describe('horarios', () => {
  const anto = { schedule: { 1: [9, 18], 6: [9, 18] } }

  it('no ofrece turnos que pisan otros o que terminan después del cierre', () => {
    const starts = freeStarts({ window: [9 * 60, 12 * 60], busy: [{ start: 600, end: 660 }], duration: 60 })
    expect(starts).toEqual([540, 660])
  })

  it('respeta los días del servicio (bronceado de martes a viernes)', () => {
    expect(workWindow(anto, { days: [2, 3, 4, 5] }, '2026-11-30')).toBeNull() // lunes
  })

  it('respeta el horario reducido del servicio (maquillaje sábados hasta 16:30)', () => {
    expect(workWindow(anto, { hours: { 6: [9, 16.5] } }, '2026-11-28')).toEqual([540, 990])
  })
})

describe('contacto', () => {
  it('exige nombre y al menos email o teléfono', () => {
    expect(validateContact({ name: 'Sol' })).toHaveProperty('contact')
    expect(validateContact({ name: 'Sol', phone: '11 5555-1234' })).toEqual({})
    expect(validateContact({ name: 'Sol', email: 'sol@' })).toHaveProperty('email')
  })
})

describe('agregar al calendario', async () => {
  const { googleCalendarUrl, icsContent } = await import('./calendarLink.js')
  const booking = { id: 'x1', serviceName: 'Lifting', proName: 'Naty', date: '2026-11-28', start: 600, minutes: 60 }

  it('convierte la hora de Argentina a UTC', () => {
    expect(googleCalendarUrl(booking)).toContain('dates=20261128T130000Z%2F20261128T140000Z')
    expect(icsContent(booking)).toContain('DTSTART:20261128T130000Z')
  })
})
