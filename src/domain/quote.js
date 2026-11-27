/**
 * Reglas de negocio del turno: qué preguntas se muestran, cuánto cuesta,
 * cuánto dura, cuánto es la seña y qué avisos hay que aceptar.
 *
 * Son funciones puras (sin React ni red) para poder testearlas y para que el
 * backend use exactamente el mismo cálculo: el precio y la duración NUNCA se
 * toman de lo que manda el navegador, se recalculan con este módulo.
 */
import { DEPOSIT_RATE } from '../data/catalog.js'

/** Un valor del catálogo puede ser fijo o depender de otra respuesta. */
export function resolveValue(value, answers) {
  if (value == null) return 0
  if (typeof value === 'number') return value
  if (typeof value === 'object' && value.by) return value.values[answers[value.by]] ?? 0
  return 0
}

export function isVisible(question, answers) {
  if (!question.showIf) return true
  return question.showIf.in.includes(answers[question.showIf.q])
}

/**
 * Preguntas visibles con las respuestas actuales. Se recalcula en cada cambio,
 * así una respuesta que oculta preguntas deja de contar automáticamente.
 */
export function visibleQuestions(service, answers) {
  // En cascada: si una pregunta está oculta, su respuesta no cuenta para
  // decidir si se muestran las que dependen de ella.
  const effective = {}
  const visible = []
  for (const question of service.questions ?? []) {
    if (!isVisible(question, effective)) continue
    visible.push(question)
    effective[question.id] = answers[question.id]
  }
  return visible
}

function selectedOptions(question, answer) {
  if (!question.options) return []
  if (question.type === 'check') {
    const values = Array.isArray(answer) ? answer : []
    return question.options.filter((o) => values.includes(o.value))
  }
  return question.options.filter((o) => o.value === answer)
}

/** Redondea al múltiplo de 100 más cercano (la seña se cobra en pesos redondos). */
const round100 = (n) => Math.round(n / 100) * 100

export function quote(service, answers = {}) {
  const lines = []
  let price = resolveValue(service.price, answers)
  let minutes = resolveValue(service.minutes, answers)
  if (price) lines.push({ label: service.name, price })

  for (const question of visibleQuestions(service, answers)) {
    const answer = answers[question.id]

    if (question.type === 'count') {
      const count = Math.max(0, Math.min(question.max ?? 10, Number(answer) || 0))
      if (count > 0) {
        price += count * question.unit.price
        minutes += count * question.unit.minutes
        lines.push({ label: `${question.label} × ${count}`, price: count * question.unit.price })
      }
      continue
    }

    for (const option of selectedOptions(question, answer)) {
      const optionPrice = resolveValue(option.price, answers)
      price += optionPrice
      minutes += resolveValue(option.minutes, answers)
      if (optionPrice) lines.push({ label: option.label, price: optionPrice })
    }
  }

  return { price, minutes, deposit: round100(price * DEPOSIT_RATE), lines }
}

/** Preguntas de opción única que todavía no se contestaron. */
export function missingAnswers(service, answers) {
  return visibleQuestions(service, answers).filter(
    (q) => q.type === 'radio' && (answers[q.id] == null || answers[q.id] === ''),
  )
}

/** Si alguna respuesta impide reservar online, devuelve el motivo. */
export function blockingReason(service, answers) {
  for (const question of visibleQuestions(service, answers)) {
    const option = selectedOptions(question, answers[question.id]).find((o) => o.block)
    if (option) return option.block
  }
  return null
}

/** Avisos (popups) que hay que aceptar: los del servicio + los que dispara una respuesta. */
export function requiredWarnings(service, answers) {
  const ids = [...(service.warnings ?? [])]
  for (const question of visibleQuestions(service, answers)) {
    if (question.warning && answers[question.id] === question.warning.value) {
      ids.push(question.warning.warning)
    }
  }
  return [...new Set(ids)]
}

export function formatPrice(n) {
  return '$' + Math.round(n).toLocaleString('es-AR')
}

export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} min`
  return m ? `${h} h ${m} min` : `${h} h`
}
