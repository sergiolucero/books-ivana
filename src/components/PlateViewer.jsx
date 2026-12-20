import { useEffect } from 'react'
import { asset } from '../assets.js'

export default function PlateViewer({ plate, title, onClose }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`Esquela de ${title}`} onClick={onClose}>
      <button className="viewer__close" onClick={onClose} aria-label="Cerrar">×</button>
      <figure className="viewer__figure" onClick={(e) => e.stopPropagation()}>
        <img src={asset(plate.image)} alt={plate.alt || `Esquela de ${title}`} />
        <figcaption>
          {plate.caption || title}
          {plate.image && (
            <a className="viewer__download" href={asset(plate.image)} target="_blank" rel="noreferrer">
              Abrir imagen
            </a>
          )}
        </figcaption>
      </figure>
    </div>
  )
}
