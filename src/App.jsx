/**
 * Flujo de reserva de turnos de Urbana Beauty Studio.
 *
 *   inicio → servicio → preguntas → avisos (popups) → día y horario → datos → seña
 *
 * El estado de todo el flujo vive acá; cada paso es un componente que recibe
 * lo que necesita y avisa cambios. Las reglas (precios, duraciones, avisos)
 * están en src/domain y el catálogo en src/data/catalog.js.
 */
import { useEffect, useMemo, useState } from 'react'
import { api } from './api/index.js'
import { CATEGORIES, STUDIO, WARNINGS, findService, minutesWith } from './data/catalog.js'
import { blockingReason, formatDuration, formatPrice, missingAnswers, quote, requiredWarnings } from './domain/quote.js'
import { formatLongDate, formatTime } from './domain/slots.js'
import { Questions } from './components/Questions.jsx'
import { WarningModal } from './components/WarningModal.jsx'
import { Schedule } from './components/Schedule.jsx'
import { ContactStep } from './components/ContactStep.jsx'
import { DoneStep } from './components/DoneStep.jsx'
import { WhatsAppIcon, MENSAJES, Sparkle, StepTitle, WhatsAppButton, whatsappUrl } from './components/ui.jsx'

const BASE = import.meta.env.BASE_URL
const EMPTY_CONTACT = { name: '', email: '', phone: '' }
const STEP_ORDER = ['home', 'services', 'questions', 'schedule', 'contact', 'done']

export default function App() {
  const [step, setStep] = useState('home')
  const [categoryId, setCategoryId] = useState(null)
  const [serviceId, setServiceId] = useState(null)
  const [answers, setAnswers] = useState({})
  const [showMissing, setShowMissing] = useState(false)
  const [acks, setAcks] = useState([])
  const [warningQueue, setWarningQueue] = useState([])
  const [schedule, setSchedule] = useState({ proChoice: 'any', date: null, start: null })
  const [contact, setContact] = useState(EMPTY_CONTACT)
  const [accepted, setAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [booking, setBooking] = useState(null)

  const category = CATEGORIES.find((c) => c.id === categoryId)
  const service = serviceId ? findService(serviceId).service : null
  const q = useMemo(() => (service && !service.consultOnly ? quote(service, answers) : null), [service, answers])
  const missing = service ? missingAnswers(service, answers) : []
  const block = service ? blockingReason(service, answers) : null

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  const go = (next) => {
    setError(null)
    setStep(next)
  }

  const back = () => {
    const prev = {
      services: 'home',
      questions: 'services',
      schedule: service?.questions?.length ? 'questions' : 'services',
      contact: 'schedule',
    }[step]
    if (prev) go(prev)
  }

  const restart = () => {
    setCategoryId(null)
    setServiceId(null)
    setAnswers({})
    setAcks([])
    setSchedule({ proChoice: 'any', date: null, start: null })
    setAccepted(false)
    setBooking(null)
    go('home')
  }

  const pickCategory = (id) => {
    setCategoryId(id)
    go('services')
  }

  const pickService = (id) => {
    const s = findService(id).service
    setServiceId(id)
    setAnswers({})
    setAcks([])
    setShowMissing(false)
    setSchedule({ proChoice: s.pros?.length > 1 ? 'any' : s.pros?.[0], date: null, start: null })
    if (s.consultOnly) return
    if (s.questions?.length) go('questions')
    else openWarningsOrSchedule(s, {})
  }

  const answer = (id, value) => setAnswers((a) => ({ ...a, [id]: value }))

  /** Antes de elegir horario, la clienta tiene que aceptar cada aviso pendiente. */
  function openWarningsOrSchedule(s = service, a = answers) {
    const pending = requiredWarnings(s, a).filter((w) => !acks.includes(w))
    if (pending.length) setWarningQueue(pending)
    else go('schedule')
  }

  const continueFromQuestions = () => {
    if (missing.length) {
      setShowMissing(true)
      document.querySelector('.question.has-error, .question')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (block) return
    openWarningsOrSchedule()
  }

  const acceptWarning = () => {
    const [current, ...rest] = warningQueue
    setAcks((a) => [...a, current])
    setWarningQueue(rest)
    if (!rest.length) go('schedule')
  }

  const submitBooking = async () => {
    setSubmitting(true)
    setError(null)
    try {
      const result = await api.createBooking({
        serviceId,
        answers,
        proChoice: schedule.proChoice,
        date: schedule.date,
        start: schedule.start,
        contact,
        acknowledgedWarnings: acks,
        acceptedPolicies: accepted,
      })
      setBooking(result)
      go('done')
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Si ya se sabe quién atiende (eligió profesional u horario), la duración es la de ella.
  const chosenPro = schedule.pros?.[0] ?? (schedule.proChoice !== 'any' ? schedule.proChoice : null)
  const summaryMinutes = q && chosenPro ? minutesWith(chosenPro, serviceId, q.minutes) : q?.minutes

  const stepIndex = STEP_ORDER.indexOf(step)
  const showSummary = q && ['questions', 'schedule', 'contact'].includes(step)

  return (
    <div className="app">
      <DemoBanner />
      <header className="topbar">
        {step !== 'home' && step !== 'done' ? (
          <button type="button" className="back" onClick={back} aria-label="Volver">
            ←
          </button>
        ) : (
          <span className="back-spacer" />
        )}
        <button type="button" className="brand" onClick={restart} aria-label="Ir al inicio">
          <img src={`${BASE}img/logo.jpg`} alt="Urbana Beauty Studio" />
        </button>
        <a
          className="wa-top"
          href={whatsappUrl(MENSAJES.info(service?.name))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribile a Anto por WhatsApp"
        >
          <WhatsAppIcon size={22} />
        </a>
      </header>

      {stepIndex > 0 && step !== 'done' && (
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${(stepIndex / 4) * 100}%` }} />
        </div>
      )}

      <main className={`main step-${step}`} key={step}>
        {step === 'home' && <Home onPick={pickCategory} />}

        {step === 'services' && category && (
          <>
            <StepTitle eyebrow="Reservá tu turno" lead={category.blurb}>
              {category.name}
            </StepTitle>
            <ul className="services">
              {category.services.map((s) => {
                const sq = s.consultOnly ? null : quote(s, {})
                return (
                  <li key={s.id}>
                    {s.consultOnly ? (
                      <div className="service is-consult">
                        <div>
                          <h2>{s.name}</h2>
                          {s.description && <p>{s.description}</p>}
                        </div>
                        <WhatsAppButton text={`¡Hola Anto! Quería pedir un presupuesto de ${s.name}.`}>Pedir presupuesto</WhatsAppButton>
                      </div>
                    ) : (
                      <button type="button" className="service" onClick={() => pickService(s.id)}>
                        <div>
                          <h2>{s.name}</h2>
                          {s.description && <p>{s.description}</p>}
                        </div>
                        <span className="service-price">{sq.price ? formatPrice(sq.price) : 'según opción'}</span>
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </>
        )}

        {step === 'questions' && service && (
          <>
            <StepTitle eyebrow={category.name} lead={service.description}>
              {service.name}
            </StepTitle>
            <Questions service={service} answers={answers} onChange={answer} missing={showMissing ? missing : []} />
            {block && (
              <div className="blocker" role="alert">
                <p>{block}</p>
                <WhatsAppButton text={`¡Hola Anto! Quería consultar por ${service.name}.`} />
              </div>
            )}
            <button type="button" className="btn btn-primary btn-block" onClick={continueFromQuestions} disabled={Boolean(block)}>
              Elegir día y horario
            </button>
          </>
        )}

        {step === 'schedule' && service && (
          <>
            <StepTitle eyebrow={service.name}>¿Cuándo venís?</StepTitle>
            <Schedule service={service} answers={answers} minutes={q.minutes} value={schedule} onChange={setSchedule} />
            <button type="button" className="btn btn-primary btn-block" disabled={schedule.start == null} onClick={() => go('contact')}>
              Continuar
            </button>
          </>
        )}

        {step === 'contact' && service && (
          <>
            <StepTitle eyebrow={`${formatLongDate(schedule.date)} · ${formatTime(schedule.start)} h`}>Tus datos</StepTitle>
            <ContactStep
              contact={contact}
              onContact={setContact}
              accepted={accepted}
              onAccepted={setAccepted}
              onSubmit={submitBooking}
              submitting={submitting}
              error={error}
            />
          </>
        )}

        {step === 'done' && booking && <DoneStep booking={booking} serviceName={service.name} onRestart={restart} />}
      </main>

      {showSummary && (
        <aside className="summary" aria-label="Resumen">
          <div>
            <p className="summary-name">{service.name}</p>
            <p className="summary-meta">
              {summaryMinutes > 0 ? `aprox. ${formatDuration(summaryMinutes)}` : 'Elegí una opción'}
            </p>
          </div>
          {q.price > 0 && (
            <div className="summary-price">
              <strong>{formatPrice(q.price)}</strong>
              <span>seña {formatPrice(q.deposit)}*</span>
            </div>
          )}
        </aside>
      )}

      <footer className="footer">
        <p>{STUDIO.name} · {STUDIO.address}</p>
        {showSummary && <p className="small">* La seña se pide solo la primera vez que reservás.</p>}
      </footer>

      {warningQueue.length > 0 && (
        <WarningModal
          warning={WARNINGS[warningQueue[0]]}
          step={requiredWarnings(service, answers).length - warningQueue.length + 1}
          total={requiredWarnings(service, answers).length}
          onAccept={acceptWarning}
          onCancel={() => setWarningQueue([])}
        />
      )}
    </div>
  )
}

function Home({ onPick }) {
  return (
    <>
      <section className="hero">
        <p className="eyebrow">
          <Sparkle filled size={12} /> Turnos online
        </p>
        <h1>
          Reservá tu <em>momento</em>
        </h1>
        <p className="lead">{STUDIO.tagline}. Elegí el servicio, contanos un poco y te mostramos los horarios libres.</p>
      </section>
      <ul className="categories">
        {CATEGORIES.map((c, i) => (
          <li key={c.id} style={{ '--i': i }}>
            <button
              type="button"
              className={`category tone-${i % 4} ${c.image ? 'has-image' : ''}`}
              onClick={() => onPick(c.id)}
              style={c.image ? { backgroundImage: `url(${BASE}${c.image})` } : undefined}
            >
              <span className="category-name">{c.name}</span>
              <span className="category-blurb">{c.blurb}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

function DemoBanner() {
  const reset = () => {
    api.resetDemo()
    window.location.reload()
  }
  return (
    <div className="demo-banner">
      <span>Demo · la agenda, los avisos y el pago son simulados.</span>
      <button type="button" onClick={reset}>
        Reiniciar
      </button>
    </div>
  )
}
