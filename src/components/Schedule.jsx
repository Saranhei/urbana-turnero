/**
 * Paso de elegir profesional, día y horario.
 * La duración del turno (que depende de las respuestas y de quién atiende)
 * se usa solo para buscar huecos en la agenda: la clienta no la ve.
 */
import { useEffect, useState } from 'react'
import { api } from '../api/index.js'
import { PROFESSIONALS } from '../data/catalog.js'
import { formatDay, formatTime } from '../domain/slots.js'
import { WhatsAppIcon, MENSAJES, whatsappUrl } from './ui.jsx'

export function Schedule({ service, answers, minutes, value, onChange }) {
  const { proChoice, date, start } = value
  const pros = PROFESSIONALS.filter((p) => service.pros.includes(p.id))
  const [days, setDays] = useState(null)
  const [slots, setSlots] = useState(null)

  useEffect(() => {
    let alive = true
    setDays(null)
    api.getDays({ serviceId: service.id, answers, proChoice }).then((d) => {
      if (!alive) return
      setDays(d)
      if (!d.some((x) => x.date === date)) onChange({ proChoice, date: d[0]?.date ?? null, start: null })
    })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service.id, proChoice, minutes])

  useEffect(() => {
    if (!date) {
      setSlots([])
      return undefined
    }
    let alive = true
    setSlots(null)
    api.getSlots({ serviceId: service.id, answers, proChoice, date }).then((s) => alive && setSlots(s))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service.id, proChoice, date, minutes])

  const proName = (id) => PROFESSIONALS.find((p) => p.id === id)?.name

  return (
    <div className="schedule">

      {pros.length > 1 && (
        <section className="block">
          <h2 className="block-title">¿Con quién?</h2>
          <div className="chips">
            {[{ id: 'any', name: pros.map((p) => p.name).join(' o ') }, ...pros].map((p) => (
              <button
                key={p.id}
                type="button"
                className={`chip ${proChoice === p.id ? 'is-on' : ''}`}
                onClick={() => onChange({ proChoice: p.id, date, start: null })}
              >
                {p.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="block">
        <h2 className="block-title">Día</h2>
        {days === null ? (
          <p className="muted">Buscando días libres…</p>
        ) : days.length === 0 ? (
          <p className="muted">No hay días libres en las próximas semanas.</p>
        ) : (
          <div className="days" role="listbox" aria-label="Días disponibles">
            {days.map((d) => {
              const f = formatDay(d.date)
              return (
                <button
                  key={d.date}
                  type="button"
                  role="option"
                  aria-selected={d.date === date}
                  className={`day ${d.date === date ? 'is-on' : ''}`}
                  onClick={() => onChange({ proChoice, date: d.date, start: null })}
                >
                  <span className="day-wd">{f.weekday}</span>
                  <span className="day-n">{f.day}</span>
                  <span className="day-m">{f.month}</span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {date && (
        <section className="block">
          <h2 className="block-title">Horario</h2>
          {slots === null ? (
            <p className="muted">Cargando horarios…</p>
          ) : (
            <div className="slots">
              {slots.map((s) => (
                <button
                  key={s.start}
                  type="button"
                  className={`slot ${start === s.start ? 'is-on' : ''}`}
                  onClick={() => onChange({ proChoice, date, start: s.start, pros: s.pros })}
                >
                  {formatTime(s.start)}
                  {proChoice === 'any' && pros.length > 1 && (
                    <small>{s.pros.map(proName).join(' · ')}</small>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <a
        className="no-slot"
        href={whatsappUrl(MENSAJES.sinHorario(service.name, proChoice !== 'any' ? proName(proChoice) : null))}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsAppIcon size={26} />
        <span>
          <strong>¿No encontrás un turno que se acomode?</strong>
          <span>Escribinos por WhatsApp y lo coordinamos.</span>
        </span>
      </a>
    </div>
  )
}

