import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import chapters from '../data/chapters.json'
import { asset } from '../assets.js'
import PlateViewer from '../components/PlateViewer.jsx'
import ScreeningRoom from '../components/ScreeningRoom.jsx'
import AudioSection from '../components/AudioSection.jsx'
import { deathLabel } from '../dates.js'

const PLACEHOLDER_NAMES = {
  cyrillic: 'Лариса Шепитько',
  didone: 'Jean Epstein',
  arabic: 'Jocelyne Saab',
  kanji: '羽田澄子',
  apertura: 'Apertura',
}

export default function FilmmakerPage() {
  const { slug } = useParams()
  const [viewerOpen, setViewerOpen] = useState(false)
  const sorted = [...chapters].sort((a, b) => a.order - b.order)
  const idx = sorted.findIndex((c) => c.id === slug)
  const chapter = sorted[idx]

  if (!chapter) {
    return (
      <div className="not-found">
        <h1>Esquela no encontrada</h1>
        <p><Link to="/">Volver al índice</Link></p>
      </div>
    )
  }

  const prev = sorted[idx - 1]
  const next = sorted[idx + 1]
  const plate = chapter.plate || {}
  const ready = plate.status === 'ready' && plate.image
  const style = plate.style || 'apertura'
  const lang = plate.language || 'es'
  const dir = plate.dir || 'ltr'

  return (
    <article className="dossier">
      <div className="dossier__plate">
        {ready ? (
          <button
            className="plate-frame plate-frame--button"
            onClick={() => setViewerOpen(true)}
            aria-label={`Ampliar esquela de ${chapter.name}`}
          >
            <img src={asset(plate.image)} alt={plate.alt || `Esquela de ${chapter.name}`} />
            <span className="plate-frame__zoom">Ampliar ⤢</span>
          </button>
        ) : (
          <div className={`plate-frame placeholder placeholder--${style}`} aria-label={plate.alt}>
            <span className="placeholder__rule" />
            <span className="placeholder__name">
              {PLACEHOLDER_NAMES[style] || chapter.name}
            </span>
            <span className="placeholder__dates">{deathLabel(chapter)}</span>
            <span className="placeholder__note">esquela pendiente</span>
            <span className="placeholder__rule" />
          </div>
        )}

        <div className="plate-meta">
          <p className="plate-caption">
            p. {chapter.page} · {deathLabel(chapter)}
            {ready ? ` · ${plate.caption || 'Esquela del libro'}` : ' · esquela pendiente de fotografía'}
          </p>

          {ready && (plate.originalText || plate.translation) && (
            <div className="transcription">
              {plate.originalText && (
                <>
                  <h2 className="transcription__label">Transcripción</h2>
                  <p className="transcription__original" lang={lang} dir={dir}>
                    {plate.originalText}
                  </p>
                </>
              )}
              {plate.translation && (
                <>
                  <h2 className="transcription__label">Traducción / lectura</h2>
                  <p className="transcription__translation">{plate.translation}</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="dossier__body">
        <p className="eyebrow">
          p. {chapter.page}
          {chapter.country ? ` · ${chapter.country}` : ''}
        </p>
        <h1>{chapter.name}</h1>
        <p className="dossier__dates">{deathLabel(chapter)}</p>
        <p className="dossier__summary">{chapter.summary}</p>

        {chapter.wikipedia && (
          <section className="dossier-section wiki-block">
            <h2>En Wikipedia</h2>
            <p className="wiki-extract">{chapter.wikipedia.extract}</p>
            <div className="external-links">
              <a href={chapter.wikipedia.url} target="_blank" rel="noreferrer">
                Wikipedia ({chapter.wikipedia.lang}) ↗
              </a>
            </div>
          </section>
        )}

        <AudioSection chapter={chapter} />

        {(chapter.filmography?.length > 0 || chapter.imdb) && (
          <section className="dossier-section">
            <div className="section-title-row">
              <h2>Filmografía</h2>
              {chapter.imdb && (
                <div className="external-links">
                  <a href={chapter.imdb} target="_blank" rel="noreferrer">
                    IMDb ↗
                  </a>
                </div>
              )}
            </div>
            {chapter.filmography?.length > 0 ? (
              <ul className="filmography">
                {chapter.filmography.map((f, i) => (
                  <li key={i}>
                    <span className="filmography__year">{f.year}</span>
                    <span className="filmography__title">
                      {f.title}
                      {f.note && <em> — {f.note}</em>}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="filmography__empty">Filmografía pendiente de completar.</p>
            )}
          </section>
        )}

        <ScreeningRoom media={chapter.media} />

        {chapter.relatedFilmmakers?.length > 0 && (
          <section className="dossier-section related-filmmakers-section">
            <h2>Cineastas relacionados</h2>
            <ul className="related-filmmakers">
              {chapter.relatedFilmmakers.map((filmmaker, i) => (
                <li key={i} className="related-filmmaker">
                  <div className="related-filmmaker__head">
                    <strong>{filmmaker.name}</strong>
                    <span className="related-filmmaker__film">
                      {filmmaker.film}
                      {filmmaker.year ? ` (${filmmaker.year})` : ''}
                    </span>
                  </div>
                  {filmmaker.reason && (
                    <p className="related-filmmaker__reason">{filmmaker.reason}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {chapter.related?.length > 0 && (
          <section className="dossier-section related-section">
            <h2>Esquelas relacionadas</h2>
            <div className="related-grid">
              {chapter.related.map(({ id, reason }) => {
                const rel = chapters.find((c) => c.id === id)
                if (!rel) return null
                const rp = rel.plate || {}
                const ready = rp.status === 'ready' && rp.image
                return (
                  <Link key={id} to={`/chapter/${id}`} className="related-card">
                    {ready ? (
                      <img src={asset(rp.thumb || rp.image)} alt="" loading="lazy" />
                    ) : (
                      <div className={`related-card__ph placeholder--${rp.style || 'apertura'}`} aria-hidden="true">
                        {rel.name.slice(0, 1)}
                      </div>
                    )}
                    <div className="related-card__body">
                      <span className="related-card__page">p. {rel.page} · {deathLabel(rel)}</span>
                      <strong>{rel.name}</strong>
                      <span className="related-card__reason">{reason}</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {chapter.links?.length > 0 && (
          <section className="dossier-section">
            <h2>Enlaces</h2>
            <ul className="link-list">
              {chapter.links.map((l, i) => (
                <li key={i}>
                  <a href={l.url} target="_blank" rel="noreferrer">{l.label || l.url} ↗</a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="pager" aria-label="Capítulos anterior y siguiente">
          {prev ? (
            <Link to={prev.id === 'apertura' ? '/apertura' : `/chapter/${prev.id}`} className="pager__link">
              <span className="pager__dir">← p. {prev.page}</span>
              <span>{prev.name}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link to={`/chapter/${next.id}`} className="pager__link pager__link--next">
              <span className="pager__dir">p. {next.page} →</span>
              <span>{next.name}</span>
            </Link>
          ) : <span />}
        </nav>
      </div>

      {viewerOpen && (
        <PlateViewer plate={plate} title={chapter.name} onClose={() => setViewerOpen(false)} />
      )}
    </article>
  )
}
