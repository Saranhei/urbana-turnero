/** Datos de la clienta + aceptación de políticas. */
import { useState } from 'react'
import { POLICIES } from '../data/catalog.js'
import { validateContact } from '../domain/contact.js'
import { CheckMark } from './ui.jsx'

export function ContactStep({ contact, onContact, accepted, onAccepted, onSubmit, submitting, error }) {
  const [touched, setTouched] = useState(false)
  const errors = validateContact(contact)
  const valid = Object.keys(errors).length === 0 && accepted
  const set = (field) => (e) => onContact({ ...contact, [field]: e.target.value })
  const show = (field) => touched && errors[field]

  const submit = (e) => {
    e.preventDefault()
    setTouched(true)
    if (valid) onSubmit()
  }

  return (
    <form className="contact" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="name">Nombre y apellido</label>
        <input id="name" autoComplete="name" value={contact.name} onChange={set('name')} maxLength={80} />
        {show('name') && <p className="field-error">{errors.name}</p>}
      </div>

      <p className="field-note">
        Dejanos tu <strong>email</strong>, tu <strong>celular</strong> o los dos. Con el email te llega el turno a tu
        calendario; con el celular, un recordatorio por WhatsApp.
      </p>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" inputMode="email" autoComplete="email" value={contact.email} onChange={set('email')} />
        {show('email') && <p className="field-error">{errors.email}</p>}
      </div>

      <div className="field">
        <label htmlFor="phone">Celular (WhatsApp)</label>
        <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="11 5555 1234" value={contact.phone} onChange={set('phone')} />
        {show('phone') && <p className="field-error">{errors.phone}</p>}
      </div>
      {show('contact') && <p className="field-error">{errors.contact}</p>}

      <section className="policies">
        <h2 className="block-title">{POLICIES.title}</h2>
        <ul>
          {POLICIES.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <label className={`ack ${accepted ? 'is-on' : ''}`}>
          <input type="checkbox" checked={accepted} onChange={(e) => onAccepted(e.target.checked)} />
          <CheckMark checked={accepted} />
          <span>{POLICIES.ack}</span>
        </label>
        {touched && !accepted && <p className="field-error">Necesitamos que aceptes las políticas.</p>}
      </section>

      {error && <p className="form-error" role="alert">{error}</p>}

      <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
        {submitting ? 'Reservando…' : 'Confirmar turno'}
      </button>
    </form>
  )
}
