/** Respuestas JSON y manejo de errores comunes a todas las funciones. */
import { BookingError } from '../../../src/domain/booking.js'

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

/** Lee el body JSON con un límite de tamaño. */
export async function readJson(req, maxBytes = 10_000) {
  const text = await req.text()
  if (text.length > maxBytes) throw new BookingError('Pedido demasiado grande.')
  try {
    return JSON.parse(text)
  } catch {
    throw new BookingError('Pedido inválido.')
  }
}

/** Envuelve un handler: los errores de validación van a la clienta, el resto al log. */
export function handler(fn) {
  return async (req, context) => {
    try {
      return await fn(req, context)
    } catch (error) {
      if (error instanceof BookingError) return json({ error: error.message }, 400)
      console.error(error)
      return json({ error: 'No pudimos completar el pedido. Probá de nuevo en unos minutos.' }, 500)
    }
  }
}
