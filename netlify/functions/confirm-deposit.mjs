/**
 * POST /api/confirm-deposit  { bookingId }
 * SOLO PARA PRUEBAS: marca la seña como pagada sin cobrar nada, para poder
 * mostrar el flujo antes de conectar Mercado Pago. Funciona únicamente si la
 * variable DEMO_PAYMENTS vale "true". En producción la seña la confirma el
 * webhook de Mercado Pago, nunca el navegador.
 */
import { BookingError } from '../../src/domain/booking.js'
import { listEvents, patchEvent } from './_lib/google.mjs'
import { SOURCE } from './_lib/calendar.mjs'
import { handler, json, readJson } from './_lib/http.mjs'

export default handler(async (req) => {
  if (process.env.DEMO_PAYMENTS !== 'true') return json({ error: 'No disponible.' }, 404)
  const { bookingId } = await readJson(req, 500)
  if (typeof bookingId !== 'string' || !/^[0-9a-f-]{36}$/.test(bookingId)) throw new BookingError('Reserva inválida.')

  const now = Date.now()
  const [event] = await listEvents({
    timeMin: new Date(now - 86400_000).toISOString(),
    timeMax: new Date(now + 60 * 86400_000).toISOString(),
    privateExtendedProperty: `bookingId=${bookingId}`,
  })
  const props = event?.extendedProperties?.private
  if (!event || props?.source !== SOURCE) throw new BookingError('No encontramos la reserva.')
  if (props.status !== 'pending_deposit') return json({ status: props.status })

  await patchEvent(event.id, {
    summary: event.summary.replace(' (seña pendiente)', ''),
    description: event.description.replace('· PENDIENTE', '· pagada (prueba, sin cobro real)'),
    extendedProperties: { private: { ...props, status: 'confirmed' } },
  })
  return json({ status: 'confirmed' })
})

export const config = { path: '/api/confirm-deposit', method: 'POST' }
