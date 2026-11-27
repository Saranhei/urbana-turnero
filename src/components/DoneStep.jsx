/** Resultado de la reserva: pago de seña (primera vez) o turno confirmado. */
import { useState } from 'react'
import { api } from '../api/index.js'
import { PROFESSIONALS } from '../data/catalog.js'
import { formatPrice, formatDuration } from '../domain/quote.js'
import { formatLongDate, formatTime } from '../domain/slots.js'
import { Sparkle } from './ui.jsx'
import { downloadIcs, googleCalendarUrl } from '../domain/calendarLink.js'

export function DoneStep({ booking, serviceName, onRestart }) {
  const [status, setStatus] = useState(booking.status)
  const [paying, setPaying] = useState(false)
  const pro = PROFESSIONALS.find((p) => p.id === booking.proId)?.name

  const pay = async () => {
    // En producción: window.location = booking.paymentUrl (checkout de Mercado Pago).
    setPaying(true)
    await api.simulateDepositPaid(booking.id, booking._client)
    setPaying(false)
    setStatus('confirmed')
  }

  return (
    <div className="done">
      <div className="ticket">
        <p className="eyebrow">
          <Sparkle filled size={12} /> {status === 'confirmed' ? 'Turno confirmado' : 'Turno reservado'}
        </p>
        <h1>{serviceName}</h1>
        <dl>
          <div><dt>Día</dt><dd>{formatLongDate(booking.date)}</dd></div>
          <div><dt>Hora</dt><dd>{formatTime(booking.start)} h</dd></div>
          <div><dt>Con</dt><dd>{pro}</dd></div>
          <div><dt>Duración</dt><dd>aprox. {formatDuration(booking.minutes)}</dd></div>
          <div><dt>Total</dt><dd>{formatPrice(booking.price)}</dd></div>
        </dl>
      </div>

      {status === 'pending_deposit' ? (
        <section className="deposit">
          <h2>Falta la seña para confirmarlo</h2>
          <p>
            Como es tu primera vez, el turno se confirma con una seña del 50%: <strong>{formatPrice(booking.deposit)}</strong>.
            Lo guardamos 30 minutos mientras pagás.
          </p>
          <button type="button" className="btn btn-mp btn-block" onClick={pay} disabled={paying}>
            {paying ? 'Procesando pago…' : `Pagar seña con Mercado Pago · ${formatPrice(booking.deposit)}`}
          </button>
          <p className="muted small">Demo: el pago es simulado, no se cobra nada.</p>
        </section>
      ) : (
        <section className="deposit is-ok">
          <h2>¡Listo, te esperamos!</h2>
          {booking.deposit > 0 ? (
            <p>Recibimos tu seña de {formatPrice(booking.deposit)}. El resto se abona en el estudio.</p>
          ) : (
            <p>Como ya sos clienta de Urbana, no hace falta seña.</p>
          )}
          <ul className="channels">
            {booking.channels.calendar && <li>Te enviamos la invitación a tu calendario por email.</li>}
            {booking.channels.whatsapp && <li>Te vamos a mandar un recordatorio por WhatsApp 2 días antes.</li>}
          </ul>
          <div className="calendar-links">
            <a
              className="btn btn-primary btn-block"
              href={googleCalendarUrl({ ...booking, serviceName, proName: pro })}
              target="_blank"
              rel="noopener noreferrer"
            >
              Agregar a Google Calendar
            </a>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => downloadIcs({ ...booking, serviceName, proName: pro })}
            >
              Agregar a iPhone / Outlook
            </button>
          </div>
        </section>
      )}

      <button type="button" className="btn btn-ghost btn-block" onClick={onRestart}>
        Reservar otro turno
      </button>
    </div>
  )
}
