import { Link } from 'react-router-dom'
import chapters from '../data/chapters.json'
import { deathLabel } from '../dates.js'

// Cuando la playlist esté lista, define VITE_SPOTIFY_EMBED_URL
// (o pega aquí la URL embed): https://open.spotify.com/embed/playlist/<id>
const SPOTIFY_EMBED_URL = import.meta.env.VITE_SPOTIFY_EMBED_URL || ''

function SpotifyHolder() {
  if (SPOTIFY_EMBED_URL) {
    return (
      <div className="radio-spotify">
        <p className="radio-aside__label">Playlist de Spotify</p>
        <iframe
          className="radio-spotify__embed"
          src={SPOTIFY_EMBED_URL}
          title="Playlist de Spotify de la Radio de las esquelas"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        />
      </div>
    )
  }

  return (
    <div className="radio-spotify radio-spotify--placeholder" data-spotify-slot>
      <p className="radio-aside__label">Playlist de Spotify</p>
      <div className="radio-spotify__art" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="58" height="58">
          <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M17 25c11-3 23-2 32 3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M19 34c9-2 18-1 26 3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M22 42c7-1 13-.5 19 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <p className="radio-spotify__title">Espacio reservado</p>
      <p className="radio-spotify__note">
        Aquí se insertará la playlist de Spotify de la radio cuando esté lista.
        El hueco ya está preparado para el reproductor.
      </p>
    </div>
  )
}

export default function RadioPage() {
  const stations = [...chapters]
    .filter((c) => c.id !== 'apertura')
    .sort((a, b) => a.order - b.order)

  const totalTracks = stations.reduce((sum, c) => sum + (c.radio?.length || 0), 0)

  return (
    <div className="radio-page">
      <p className="eyebrow">Banda sonora de las esquelas</p>
      <h1>Radio</h1>
      <p className="hero__lede">
        Las canciones y temas que suenan en las películas de las diez cineastas y cineastas.
        Por ahora sólo sus nombres, ordenados por autora y por película.
      </p>

      <div className="radio-layout">
        <div className="radio-main">
          {stations.map((chapter) => {
            const tracks = chapter.radio || []
            return (
              <section className="radio-station" key={chapter.id} aria-labelledby={`radio-${chapter.id}`}>
                <header className="radio-station__head">
                  <div>
                    <p className="radio-station__kicker">p. {chapter.page}</p>
                    <h2 id={`radio-${chapter.id}`}>{chapter.name}</h2>
                  </div>
                  <span className="radio-station__death">{deathLabel(chapter)}</span>
                </header>

                {tracks.length > 0 ? (
                  <ol className="radio-tracks">
                    {tracks.map((track, i) => (
                      <li className="radio-track" key={`${chapter.id}-${i}`}>
                        <span className="radio-track__index" aria-hidden="true">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <div className="radio-track__body">
                          <span className="radio-track__title">{track.title}</span>
                          <span className="radio-track__meta">
                            {track.artist ? `${track.artist} · ` : ''}
                            {track.film}{track.year ? ` (${track.year})` : ''}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="radio-note">{chapter.radioNote || 'Sin canciones registradas.'}</p>
                )}

                {tracks.length > 0 && chapter.radioNote && (
                  <p className="radio-note radio-note--caption">{chapter.radioNote}</p>
                )}

                <Link className="radio-station__link" to={`/chapter/${chapter.id}`}>
                  Abrir esquela →
                </Link>
              </section>
            )
          })}
        </div>

        <aside className="radio-side" aria-label="Playlist de Spotify">
          <SpotifyHolder />
          <div className="radio-side__meta">
            <span className="radio-aside__label">En el aire</span>
            <p>
              {totalTracks} pistas listadas · {stations.length} emisoras · una esquela por autora.
            </p>
          </div>
        </aside>
      </div>

      <p className="dossier__back"><Link to="/">← Volver al índice</Link></p>
    </div>
  )
}
