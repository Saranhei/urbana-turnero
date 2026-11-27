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

const WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMBER ?? ''

/** Link a WhatsApp del estudio. El número se configura por variable de entorno. */
export function WhatsAppButton({ text, children = 'Escribinos por WhatsApp', className = 'btn btn-ghost' }) {
  if (!WHATSAPP) {
    return (
      <span className={`${className} is-disabled`} title="Configurá VITE_WHATSAPP_NUMBER">
        {children} <small>(número a configurar)</small>
      </span>
    )
  }
  const href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text ?? '¡Hola Urbana! Quería hacer una consulta.')}`
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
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
