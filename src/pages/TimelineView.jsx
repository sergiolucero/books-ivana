import { Link } from 'react-router-dom'
import chapters from '../data/chapters.json'

export default function TimelineView() {
  const entries = chapters
    .filter((c) => c.birthYear)
    .sort((a, b) => a.birthYear - b.birthYear)

  return (
    <div className="timeline-page">
      <p className="eyebrow">1841 — 2019</p>
      <h1>Cronología</h1>
      <p className="hero__lede">
        Las fechas se muestran tal como aparecen impresas en el libro, incluidas las
        comillas de <code>“1890”</code> y el signo <code>¿?</code>.
      </p>
      <ol className="timeline">
        {entries.map((c) => (
          <li key={c.id} className="timeline__item">
            <span className="timeline__year">{c.birthYear}</span>
            <Link to={`/chapter/${c.id}`} className="timeline__card">
              <span className="timeline__name">{c.name}</span>
              <span className="timeline__dates">{c.dates}</span>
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
