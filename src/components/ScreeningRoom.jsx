import { useState } from 'react'

function embedUrl(item) {
  if (!item.url) return null
  if (item.provider === 'youtube') {
    const m = item.url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)
    return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null
  }
  if (item.provider === 'vimeo') {
    const m = item.url.match(/vimeo\.com\/(\d+)/)
    return m ? `https://player.vimeo.com/video/${m[1]}` : null
  }
  if (item.provider === 'archive') return item.url
  if (item.provider === 'dailymotion') {
    const m = item.url.match(/dailymotion\.com\/(?:video|embed\/video|hub)\/([A-Za-z0-9]+)/)
    return m ? `https://www.dailymotion.com/embed/video/${m[1]}` : null
  }
  return null
}

function MediaCard({ item }) {
  const [play, setPlay] = useState(false)
  const src = embedUrl(item)

  return (
    <div className="screening-card">
      <div className="screening-card__frame">
        {play && src ? (
          <iframe
            src={src}
            title={item.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            className="screening-card__facade"
            onClick={() => src && setPlay(true)}
            disabled={!src}
          >
            <span className="screening-card__play">▶</span>
            <span>{src ? 'Reproducir' : 'Enlace pendiente'}</span>
          </button>
        )}
      </div>
      <div className="screening-card__meta">
        <strong>{item.title}</strong>
        {item.note && <span>{item.note}</span>}
        {item.url && !src && (
          <a href={item.url} target="_blank" rel="noreferrer">Abrir enlace externo ↗</a>
        )}
      </div>
    </div>
  )
}

export default function ScreeningRoom({ media = [] }) {
  if (!media.length) return null
  return (
    <section className="dossier-section">
      <h2>Sala de proyección</h2>
      <div className="screening-grid">
        {media.map((item, i) => <MediaCard key={i} item={item} />)}
      </div>
    </section>
  )
}
