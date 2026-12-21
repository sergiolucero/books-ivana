import { Link } from 'react-router-dom'
import chapters from '../data/chapters.json'
import { deathLabel, deathSortYear } from '../dates.js'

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
              <span className="timeline__name">{c.name}</span>
              <span className="timeline__meta">p. {c.page}{c.country ? ` · ${c.country}` : ''}</span>
            </Link>
            <span className="timeline__line" aria-hidden="true" />
          </li>
        ))}
      </ol>
      <p className="dossier__back"><Link to="/">← Volver al índice</Link></p>
    </div>
  )
}
