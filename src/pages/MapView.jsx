import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import chapters from '../data/chapters.json'
import { WORLD_LAND_PATH } from '../data/worldLand.js'
import { asset } from '../assets.js'
import { deathLabel } from '../dates.js'

const W = 1000
const H = 520
const LAT_TOP = 84
const LAT_BOT = -58

function project(lat, lon) {
  const x = ((lon + 180) / 360) * W
  const clamped = Math.max(LAT_BOT, Math.min(LAT_TOP, lat))
  const y = ((LAT_TOP - clamped) / (LAT_TOP - LAT_BOT)) * H
  return { x, y }
}

export default function MapView() {
  const [selectedId, setSelectedId] = useState(null)

  const places = useMemo(() => {
    const list = []
    const sorted = [...chapters].sort((a, b) => a.order - b.order)
    for (const chapter of sorted) {
      const pts = chapter.places?.length
        ? chapter.places
        : chapter.coordinates
          ? [{ label: chapter.country || 'Ubicación', coordinates: chapter.coordinates }]
          : []
      pts.forEach((p, i) => {
        const { x, y } = project(p.coordinates[0], p.coordinates[1])
        list.push({
          id: `${chapter.id}-${i}`,
          chapter,
          label: p.label,
          lat: p.coordinates[0],
          lon: p.coordinates[1],
          x,
          y,
        })
      })
    }
    // Group markers sharing (nearly) the same coordinates and fan them out.
    const groups = new Map()
    for (const p of list) {
      const key = `${p.lat.toFixed(2)}|${p.lon.toFixed(2)}`
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(p)
    }
    for (const group of groups.values()) {
      const n = group.length
      group.forEach((p, i) => {
        if (n > 1) {
          const angle = -Math.PI / 2 + (2 * Math.PI * i) / n
          const r = 16
          p.px = p.x + Math.cos(angle) * r
          p.py = p.y + Math.sin(angle) * r
        } else {
          p.px = p.x
          p.py = p.y
        }
      })
    }
    return list
  }, [])

  const selected = places.find((p) => p.id === selectedId) || null

  return (
    <div className="map-page">
      <p className="eyebrow">Geografía de las esquelas</p>
      <h1>Mapa</h1>
      <p className="hero__lede">
        Nacimientos, muertes, exilios y rodajes de las diez cineastas y cineastas del libro.
        Los puntos llevan el número de página; selecciona uno para abrir su esquela.
      </p>

      <div className="map-layout">
        <div className="map-card">
          <div className="map-canvas">
            <svg
              className="map-svg"
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="Mapa del mundo con los lugares de las esquelas"
            >
              <rect width={W} height={H} className="map-ocean" />
              <path d={WORLD_LAND_PATH} className="map-land" />
              <g className="map-graticule" aria-hidden="true">
                {[-120, -60, 0, 60, 120].map((lon) => {
                  const x = ((lon + 180) / 360) * W
                  return <line key={lon} x1={x} y1="0" x2={x} y2={H} />
                })}
                {[-30, 0, 30, 60].map((lat) => {
                  const y = project(lat, 0).y
                  return <line key={lat} x1="0" y1={y} x2={W} y2={y} />
                })}
              </g>
            </svg>

            {places.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`map-pin${selectedId === p.id ? ' map-pin--active' : ''}`}
                style={{
                  left: `${(p.px / W) * 100}%`,
                  top: `${(p.py / H) * 100}%`,
                }}
                onClick={() => setSelectedId(p.id)}
                aria-label={`${p.chapter.name}: ${p.label}`}
                aria-pressed={selectedId === p.id}
                title={`${p.chapter.name} — ${p.label}`}
              >
                {p.chapter.page}
              </button>
            ))}
          </div>
          <p className="map-caption">
            Natural Earth 110m · proyección equirectangular · cada punto indica la página del libro.
          </p>
        </div>

        <aside className="map-aside" aria-label="Lugares y esquelas">
          {selected ? (
            <div className="map-detail">
              <p className="eyebrow">p. {selected.chapter.page} · {deathLabel(selected.chapter)}</p>
              <h2>{selected.chapter.name}</h2>
              <p className="map-detail__place">{selected.label}</p>
              <Link className="button" to={`/chapter/${selected.chapter.id}`}>
                Abrir esquela →
              </Link>
            </div>
          ) : (
            <div className="map-detail map-detail--empty">
              <p className="eyebrow">Selecciona un punto</p>
              <p>Cada marca del mapa corresponde a una página del libro. Elige un lugar para ver su esquela.</p>
            </div>
          )}

          <h2 className="map-list-title">Lugares</h2>
          <ul className="map-list">
            {places.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={selectedId === p.id ? 'is-active' : ''}
                  onClick={() => setSelectedId(p.id)}
                >
                  <span className="map-list__page">p. {p.chapter.page}</span>
                  <span className="map-list__body">
                    <strong>{p.chapter.name}</strong>
                    <span>{p.label}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <p className="dossier__back"><Link to="/">← Volver al índice</Link></p>
    </div>
  )
}
