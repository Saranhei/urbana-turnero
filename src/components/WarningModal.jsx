/**
 * Popup de aviso / contraindicaciones. No se puede seguir sin marcar el check
 * de "leí". Cerrar el popup (Esc o "Volver") cancela el avance: la clienta
 * queda en el paso anterior.
 */
import { useEffect, useId, useRef, useState } from 'react'
import { CheckMark, Sparkle, WhatsAppButton } from './ui.jsx'

export function WarningModal({ warning, step, total, onAccept, onCancel }) {
  const [read, setRead] = useState(false)
  const titleId = useId()
  const dialogRef = useRef(null)

  useEffect(() => {
    setRead(false)
    dialogRef.current?.focus()
  }, [warning])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onCancel])

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={dialogRef}>
        <p className="eyebrow">
          <Sparkle filled size={12} /> Aviso {total > 1 ? `${step} de ${total}` : ''}
        </p>
        <h2 id={titleId}>{warning.title}</h2>
        {warning.intro && <p>{warning.intro}</p>}
        {warning.items && (
          <ul className="warning-list">
            {warning.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        {warning.outro && <p className="warning-outro">{warning.outro}</p>}
        {warning.whatsapp && (
          <WhatsAppButton text={`¡Hola Anto! Quería consultar antes de reservar: ${warning.title}`} className="link-wa">
            Consultar por WhatsApp
          </WhatsAppButton>
        )}

        <label className={`ack ${read ? 'is-on' : ''}`}>
          <input type="checkbox" checked={read} onChange={(e) => setRead(e.target.checked)} />
          <CheckMark checked={read} />
          <span>{warning.ack}</span>
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Volver
          </button>
          <button type="button" className="btn btn-primary" disabled={!read} onClick={onAccept}>
            Continuar
          </button>
        </div>
      </div>
    </div>
  )
}
