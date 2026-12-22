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

const LABEL_H = 28
const LABEL_PAD = 8

function labelWidth(name) {
  return Math.max(54, name.length * 6.2 + 16)
}

function overlaps(a, b) {
  return (
    Math.abs(a.lx - b.lx) < (a.w + b.w) / 2 + LABEL_PAD &&
    Math.abs(a.ly - b.ly) < (a.h + b.h) / 2 + 8
  )
}

// Cartographic label placement: start each director label at its place and
// relax overlapping boxes apart while gently pulling them back to their anchor.
// Leader lines connect displaced labels to the exact dot on the map.
function placeLabels(list) {
  const items = list.map((p, index) => {
    const w = labelWidth(p.chapter.name)
    const h = LABEL_H
    const angle = index * 2.399963229728653
    return {
      p,
      index,
      w,
      h,
      ax: p.x,
      ay: p.y,
      lx: p.x + Math.cos(angle) * 0.5,
      ly: p.y + Math.sin(angle) * 0.5,
    }
  })

  const clamp = (it) => {
    it.lx = Math.min(W - it.w / 2 - 4, Math.max(it.w / 2 + 4, it.lx))
    it.ly = Math.min(H - it.h / 2 - 4, Math.max(it.h / 2 + 4, it.ly))
  }

  const relax = (iterations, spring) => {
    for (let iter = 0; iter < iterations; iter++) {
      if (spring > 0) {
        for (const it of items) {
          it.lx += (it.ax - it.lx) * spring
          it.ly += (it.ay - it.ly) * spring
        }
      }
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i]
          const b = items[j]
          let dx = b.lx - a.lx
          let dy = b.ly - a.ly
          const overlapX = (a.w + b.w) / 2 + LABEL_PAD - Math.abs(dx)
          const overlapY = (a.h + b.h) / 2 + 6 - Math.abs(dy)
          if (overlapX <= 0 || overlapY <= 0) continue
          if (Math.abs(dx) < 0.001) dx = a.index < b.index ? -0.2 : 0.2
          if (Math.abs(dy) < 0.001) dy = a.index < b.index ? -0.2 : 0.2
          if (overlapX < overlapY) {
            const dir = dx >= 0 ? 1 : -1
            a.lx -= dir * overlapX * 0.28
            b.lx += dir * overlapX * 0.28
          } else {
            const dir = dy >= 0 ? 1 : -1
            a.ly -= dir * overlapY * 0.28
            b.ly += dir * overlapY * 0.28
          }
        }
      }
      for (const it of items) clamp(it)
    }
  }

  relax(320, 0.012)
  relax(220, 0)

  for (const it of items) {
    it.p.lx = it.lx
    it.p.ly = it.ly
    it.p.w = it.w
    it.p.h = it.h
    it.p.leader = Math.hypot(it.lx - it.ax, it.ly - it.ay) > 5
  }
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
    placeLabels(list)
    return list
  }, [])

  const selected = places.find((p) => p.id === selectedId) || null

  return (
    <div className="map-page">
      <p className="eyebrow">Geografía de las esquelas</p>
      <h1>Mapa</h1>
      <p className="hero__lede">
        Nacimientos, muertes, exilios y rodajes de las diez cineastas y cineastas del libro.
        Los puntos llevan el nombre de cada cineasta; selecciona uno para abrir su esquela.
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
              <g aria-hidden="true">
                {places.filter((p) => p.leader).map((p) => (
                  <line
                    key={`leader-${p.id}`}
                    x1={p.x}
                    y1={p.y}
                    x2={p.lx}
                    y2={p.ly}
                    className={`map-leader${selectedId === p.id ? ' map-leader--active' : ''}`}
                  />
                ))}
                {places.map((p) => (
                  <circle
                    key={`dot-${p.id}`}
                    cx={p.x}
                    cy={p.y}
                    r="2.7"
                    className={`map-dot${selectedId === p.id ? ' map-dot--active' : ''}`}
                  />
                ))}
              </g>
            </svg>

            {places.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`map-pin${selectedId === p.id ? ' map-pin--active' : ''}`}
                style={{
                  left: `${(p.lx / W) * 100}%`,
                  top: `${(p.ly / H) * 100}%`,
                }}
                onClick={() => setSelectedId(p.id)}
                aria-label={`${p.chapter.name}: ${p.label}`}
                aria-pressed={selectedId === p.id}
                title={`${p.chapter.name} — ${p.label}`}
              >
                {p.chapter.name}
              </button>
            ))}
          </div>
          <p className="map-caption">
            Natural Earth 110m · proyección equirectangular · cada punto lleva el nombre de su cineasta.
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
              <p>Cada marca del mapa lleva el nombre de un cineasta. Elige un lugar para ver su esquela.</p>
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
