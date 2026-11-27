/** Validación y normalización de los datos de contacto de la clienta. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const normalizeEmail = (email = '') => email.trim().toLowerCase()

/** Deja solo dígitos. "11 5555-1234" → "1155551234". */
export const normalizePhone = (phone = '') => phone.replace(/\D/g, '')

export function validateContact({ name = '', email = '', phone = '' }) {
  const errors = {}
  if (name.trim().length < 2) errors.name = 'Contanos tu nombre.'
  if (name.length > 80) errors.name = 'El nombre es demasiado largo.'

  const cleanEmail = normalizeEmail(email)
  const cleanPhone = normalizePhone(phone)
  if (!cleanEmail && !cleanPhone) {
    errors.contact = 'Necesitamos tu email o tu teléfono (o los dos).'
  }
  if (cleanEmail && !EMAIL_RE.test(cleanEmail)) errors.email = 'Revisá el email.'
  if (cleanPhone && (cleanPhone.length < 10 || cleanPhone.length > 13)) {
    errors.phone = 'Ingresá el celular con código de área, ej. 11 5555 1234.'
  }
  return errors
}

/** Por qué canal se avisa a la clienta, según lo que dejó. */
export function reminderChannels({ email, phone }) {
  return {
    calendar: Boolean(normalizeEmail(email)),
    whatsapp: Boolean(normalizePhone(phone)),
  }
}
