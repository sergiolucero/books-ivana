import { Link } from 'react-router-dom'
import { asset } from '../assets.js'
import { deathLabel } from '../dates.js'

export const PLACEHOLDER_NAMES = {
  apertura: 'Apertura',
  cyrillic: 'Лариса Шепитько',
  didone: 'Jean Epstein',
  arabic: 'Jocelyne Saab',
  kanji: '羽田澄子',
}

export default function PolaroidCard({ chapter, index = 0 }) {
  const plate = chapter.plate || {}
  const ready = plate.status === 'ready' && plate.image
  const style = plate.style || 'apertura'
  const to = chapter.id === 'apertura' ? '/apertura' : `/chapter/${chapter.id}`

  return (
    <Link to={to} className="polaroid" style={{ '--tilt': `${((index % 3) - 1) * 0.6}deg` }}>
      <div className="polaroid__frame">
        <span className="polaroid__page">p. {chapter.page}</span>
        <div className={`polaroid__image-wrap ${ready ? '' : 'polaroid__image-wrap--placeholder'}`}>
          {ready ? (
            <img
              src={asset(plate.thumb || plate.image)}
              alt={plate.alt || `Esquela de ${chapter.name}`}
              loading="lazy"
              width="400"
              height="533"
            />
          ) : (
            <div className={`placeholder placeholder--${style}`} aria-label={plate.alt}>
              <span className="placeholder__rule" />
              <span className="placeholder__name">
                {PLACEHOLDER_NAMES[style] || chapter.name}
              </span>
              <span className="placeholder__dates">{deathLabel(chapter)}</span>
              <span className="placeholder__note">esquela pendiente</span>
              <span className="placeholder__rule" />
            </div>
          )}
        </div>
        <div className="polaroid__caption">
          <span className="polaroid__name">{chapter.name}</span>
          <span className="polaroid__dates">{deathLabel(chapter)}</span>
        </div>
      </div>
    </Link>
  )
}
