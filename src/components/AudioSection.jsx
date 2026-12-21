import { useState } from 'react'
import { asset } from '../assets.js'

function YouTubeVoice({ track }) {
  const [playing, setPlaying] = useState(false)
  const src = `https://www.youtube-nocookie.com/embed/${track.youtubeId}?autoplay=1&rel=0`

  if (playing) {
    return (
      <div className="audio-embed">
        <iframe
          src={src}
          title={`${track.title} — ${track.speaker}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    )
  }

  return (
    <div className="audio-embed">
      <button type="button" className="audio-embed__facade" onClick={() => setPlaying(true)}>
        <span className="audio-embed__play" aria-hidden="true">▶</span>
        <span className="audio-embed__label">
          <strong>Escuchar la voz</strong>
          <small>{track.duration} · video de YouTube</small>
        </span>
      </button>
    </div>
  )
}

export default function AudioSection({ chapter }) {
  const tracks = chapter.audio || []
  const note = chapter.audioNote
  if (!tracks.length && !note) return null

  return (
    <section className="dossier-section audio-section">
      <h2>La voz</h2>
      <p className="audio-intro">
        Grabaciones para escuchar directamente a {chapter.name}.
      </p>

      {tracks.length > 0 && (
        <div className="audio-tracks">
          {tracks.map((track, i) => (
            <article className="audio-track" key={`${track.title}-${i}`}>
              <div className="audio-track__head">
                <h3>{track.title}</h3>
                <span className="audio-track__duration">{track.duration}</span>
              </div>
              {track.description && <p className="audio-track__desc">{track.description}</p>}

              {track.file && (
                <audio className="audio-player" controls preload="none" src={asset(track.file)}>
                  Tu navegador no puede reproducir audio HTML5.
                </audio>
              )}
              {track.youtubeId && <YouTubeVoice track={track} />}

              <div className="audio-track__meta">
                {track.lang && <span className="audio-lang">{track.lang}</span>}
                {track.sourceUrl && (
                  <a href={track.sourceUrl} target="_blank" rel="noreferrer">
                    {track.sourceLabel || 'Fuente'} ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {note && <p className="audio-note">{note}</p>}
    </section>
  )
}
