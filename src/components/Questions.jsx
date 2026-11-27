/**
 * Formulario de preguntas de un servicio, generado a partir del catálogo.
 * - radio: opción única, con indicador en forma de estrella.
 * - check: varias opciones (extras).
 * - count: cantidad de uñas con decoración.
 */
import { CheckMark, Sparkle } from './ui.jsx'
import { formatPrice, resolveValue, visibleQuestions } from '../domain/quote.js'

function PriceTag({ option, answers, absolute }) {
  const price = resolveValue(option.price, answers)
  if (!price) return null
  return <span className="opt-price">{absolute ? '' : '+ '}{formatPrice(price)}</span>
}

function RadioQuestion({ question, value, answers, onChange, showError }) {
  return (
    <fieldset className={`question ${showError ? 'has-error' : ''}`}>
      <legend>{question.label}</legend>
      {question.help && <p className="q-help">{question.help}</p>}
      <div className="options" role="radiogroup">
        {question.options.map((option) => {
          const checked = value === option.value
          return (
            <label key={option.value} className={`option ${checked ? 'is-on' : ''}`}>
              <input
                type="radio"
                name={question.id}
                value={option.value}
                checked={checked}
                onChange={() => onChange(question.id, option.value)}
              />
              <Sparkle filled={checked} className="star" />
              <span className="opt-text">
                <span className="opt-label">{option.label}</span>
                {option.help && <span className="opt-help">{option.help}</span>}
              </span>
              <PriceTag option={option} answers={answers} absolute={question.absolute} />
            </label>
          )
        })}
      </div>
      {showError && <p className="field-error">Elegí una opción.</p>}
    </fieldset>
  )
}

function CheckQuestion({ question, value = [], answers, onChange }) {
  const toggle = (v) => onChange(question.id, value.includes(v) ? value.filter((x) => x !== v) : [...value, v])
  return (
    <fieldset className="question">
      <legend>{question.label}</legend>
      {question.help && <p className="q-help">{question.help}</p>}
      <div className="options">
        {question.options.map((option) => {
          const checked = value.includes(option.value)
          return (
            <label key={option.value} className={`option ${checked ? 'is-on' : ''}`}>
              <input type="checkbox" checked={checked} onChange={() => toggle(option.value)} />
              <CheckMark checked={checked} />
              <span className="opt-text">
                <span className="opt-label">{option.label}</span>
              </span>
              <PriceTag option={option} answers={answers} />
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function CountQuestion({ question, value = 0, onChange }) {
  const max = question.max ?? 10
  const set = (n) => onChange(question.id, Math.max(0, Math.min(max, n)))
  return (
    <fieldset className="question question-count">
      <div>
        <legend>{question.label}</legend>
        {question.help && <p className="q-help">{question.help}</p>}
        <p className="q-help">{formatPrice(question.unit.price)} por uña</p>
      </div>
      <div className="counter">
        <button type="button" onClick={() => set(value - 1)} disabled={value <= 0} aria-label="Menos">
          −
        </button>
        <output aria-live="polite">{value}</output>
        <button type="button" onClick={() => set(value + 1)} disabled={value >= max} aria-label="Más">
          +
        </button>
      </div>
    </fieldset>
  )
}

export function Questions({ service, answers, onChange, missing }) {
  const missingIds = new Set(missing.map((q) => q.id))
  return (
    <div className="questions">
      {visibleQuestions(service, answers).map((question) => {
        const props = { key: question.id, question, value: answers[question.id], answers, onChange }
        if (question.type === 'check') return <CheckQuestion {...props} />
        if (question.type === 'count') return <CountQuestion {...props} />
        return <RadioQuestion {...props} showError={missingIds.has(question.id)} />
      })}
    </div>
  )
}
