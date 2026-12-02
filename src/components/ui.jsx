/** Piezas visuales chicas que se reusan en todo el flujo. */

/** El destello de cuatro puntas del logo de Urbana. */
export function Sparkle({ filled = false, size = 18, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CheckMark({ checked }) {
  return (
    <span className={`checkbox ${checked ? 'is-on' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 16 16" width="12" height="12">
        <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

const WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '')

/**
 * Link a WhatsApp de Anto con un mensaje precargado. El número se configura
 * con VITE_WHATSAPP_NUMBER. Si todavía no está cargado, el link abre WhatsApp
 * con el mensaje listo para elegir a quién mandarlo (sirve para la demo).
 */
export function whatsappUrl(text) {
  const message = encodeURIComponent(text)
  return WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${message}` : `https://wa.me/?text=${message}`
}

export function ChatIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 12a8 8 0 1 1 3.6 6.7L4 20l1.3-3.5A7.9 7.9 0 0 1 4 12z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9 10.5h6M9 13.5h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function WhatsAppButton({ text = MENSAJES.info(), children = 'Escribinos por WhatsApp', className = 'btn btn-ghost' }) {
  return (
    <a className={className} href={whatsappUrl(text)} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

/** Mensajes precargados según la situación. */
export const MENSAJES = {
  info: (serviceName) =>
    serviceName
      ? `¡Hola Anto! Quería más info sobre ${serviceName}.`
      : '¡Hola Anto! Quería más info sobre los servicios de Urbana.',
  sinHorario: (serviceName, proName) =>
    `¡Hola Anto! Quería sacar turno para ${serviceName}${proName ? ` con ${proName}` : ''}, pero no encontré un horario que me sirva. ¿Tienen algún otro disponible?`,
}

export function StepTitle({ eyebrow, children, lead }) {
  return (
    <header className="step-title">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{children}</h1>
      {lead && <p className="lead">{lead}</p>}
    </header>
  )
}
