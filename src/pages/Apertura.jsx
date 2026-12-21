import { Link } from 'react-router-dom'
import chapters from '../data/chapters.json'
import { asset } from '../assets.js'

export default function Apertura() {
  const apertura = chapters.find((c) => c.id === 'apertura')
  const plates = [...chapters]
    .filter((c) => c.plate?.status === 'ready')
    .sort((a, b) => a.order - b.order)

  return (
    <article className="dossier dossier--apertura">
      <div className="dossier__plate">
        <div className="plate-frame placeholder placeholder--apertura">
          <span className="placeholder__rule" />
          <span className="placeholder__name">Apertura</span>
          <span className="placeholder__dates">p. 11</span>
          <span className="placeholder__note">Performance mortuoria</span>
          <span className="placeholder__rule" />
        </div>
        <p className="plate-caption">
          Nota inicial · p. 11 · esquela pendiente de fotografía.
        </p>
      </div>

      <div className="dossier__body">
        <p className="eyebrow">p. 11 · Apertura</p>
        <h1>{apertura?.name}</h1>
        <p className="dossier__summary">{apertura?.summary}</p>

        <blockquote className="apertura-quote">
          «La esquela no anuncia una ausencia: fija la página donde una obra sigue
          proyectándose.»
        </blockquote>

        <section className="dossier-section">
          <h2>Cómo usar este compañero</h2>
          <ol className="howto">
            <li>Recorre el índice de la portada; cada tarjeta corresponde a una página del libro.</li>
            <li>
              En cada capítulo, la esquela se acompaña de su transcripción y traducción cuando
              el texto es legible.
            </li>
            <li>
              Las fichas de <em>Cronología</em> ordenan a los autores por su año de muerte,
              conservando las marcas del libro (<code>“1890”</code>, <code>¿?</code>).
            </li>
            <li>
              Las esquelas aún no fotografiadas se muestran como marcadores tipográficos,
              listos para sustituirse cuando llegue su imagen.
            </li>
          </ol>
        </section>

        <section className="dossier-section">
          <h2>Esquelas disponibles</h2>
          <div className="plate-strip">
            {plates.map((c) => (
              <Link key={c.id} to={`/chapter/${c.id}`} className="plate-strip__item">
                <img src={asset(c.plate.thumb || c.plate.image)} alt={c.plate.alt} loading="lazy" />
                <span>{c.name}</span>
              </Link>
            ))}
          </div>
        </section>

        <p className="dossier__back">
          <Link to="/">← Volver al índice</Link>
        </p>
      </div>
    </article>
  )
}
