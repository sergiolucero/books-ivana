import { Link } from 'react-router-dom'
import chapters from '../data/chapters.json'
import { deathLabel, deathSortYear } from '../dates.js'
import { PLACEHOLDER_NAMES } from '../components/PolaroidCard.jsx'
import { asset } from '../assets.js'

function TimelineThumb({ chapter }) {
  const plate = chapter.plate || {}
  const ready = plate.status === 'ready' && plate.image
  const style = plate.style || 'apertura'

  return (
    <span className={`timeline__thumb ${ready ? '' : 'timeline__thumb--placeholder'}`}>
      {ready ? (
        <img
          src={asset(plate.thumb || plate.image)}
          alt={plate.alt || `Esquela de ${chapter.name}`}
          loading="lazy"
          width="400"
          height="533"
        />
      ) : (
        <span className={`placeholder placeholder--${style}`} aria-label={plate.alt}>
          <span className="placeholder__name">
            {PLACEHOLDER_NAMES[style] || chapter.name}
          </span>
        </span>
      )}
    </span>
  )
}

export default function TimelineView() {
  const entries = chapters
    .filter((c) => c.id !== 'apertura')
    .sort((a, b) => deathSortYear(a) - deathSortYear(b) || a.order - b.order)

  return (
    <div className="timeline-page">
      <p className="eyebrow">1890 — 2019</p>
      <h1>Cronología</h1>
      <p className="hero__lede">
        Orden cronológico por año de muerte. Se conservan las marcas tipográficas del
        libro, incluidas las comillas de <code>“1890”</code> y el signo <code>¿?</code>.
      </p>
      <ol className="timeline">
        {entries.map((c) => (
          <li key={c.id} className="timeline__item">
            <span className="timeline__year">{deathLabel(c)}</span>
            <Link to={`/chapter/${c.id}`} className="timeline__card">
              <TimelineThumb chapter={c} />
              <span className="timeline__body">
                <span className="timeline__name">{c.name}</span>
                <span className="timeline__meta">p. {c.page}{c.country ? ` · ${c.country}` : ''}</span>
              </span>
            </Link>
            <span className="timeline__line" aria-hidden="true" />
          </li>
        ))}
      </ol>
      <p className="dossier__back"><Link to="/">← Volver al índice</Link></p>
    </div>
  )
}
