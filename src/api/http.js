/**
 * API real: llama a las funciones de Netlify (netlify/functions), que leen y
 * escriben el calendario de Urbana en Google Calendar. Misma interfaz que
 * demo.js. Se activa con VITE_API_MODE=live.
 */
async function request(path, options) {
  const res = await fetch(path, options)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'No pudimos conectarnos. Probá de nuevo.')
  return data
}

const query = (params) => new URLSearchParams(Object.entries(params).filter(([, v]) => v != null)).toString()

export const httpApi = {
  mode: 'live',

  async getDays({ serviceId, answers, proChoice }) {
    const { days } = await request(`/api/availability?${query({ serviceId, answers: JSON.stringify(answers), proChoice })}`)
    return days
  },

  async getSlots({ serviceId, answers, proChoice, date }) {
    const { slots } = await request(`/api/availability?${query({ serviceId, answers: JSON.stringify(answers), proChoice, date })}`)
    return slots
  },

  createBooking(payload) {
    return request('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  },

  /** Solo pruebas (DEMO_PAYMENTS=true): marca la seña como pagada sin cobrar. */
  simulateDepositPaid(bookingId) {
    return request('/api/confirm-deposit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId }),
    })
  },

  resetDemo() {},
}
