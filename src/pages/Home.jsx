import { Link } from 'react-router-dom'
import chapters from '../data/chapters.json'
import PolaroidCard from '../components/PolaroidCard.jsx'

export default function Home() {
  const sorted = [...chapters].sort((a, b) => a.order - b.order)

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">Ivana Peric Maluk · Pólvora Editorial</p>
        <h1>Performance mortuoria</h1>
        <p className="hero__sub">Colección de esquelas cinematográficas</p>
        <p className="hero__lede">
          Un compañero de lectura página a página: once esquelas, diez cineastas y las películas
          que sus muertes dejan abiertas. Toca una tarjeta para revelar su esquela.
        </p>
        <div className="hero__actions">
          <Link className="button" to="/apertura">Comenzar por la apertura</Link>
          <Link className="button button--ghost" to="/timeline">Ver cronología</Link>
          <Link className="button button--ghost" to="/mapa">Explorar mapa</Link>
        </div>
      </section>

      <section aria-labelledby="indice-title">
        <div className="section-head">
          <h2 id="indice-title">Índice de esquelas</h2>
          <span className="section-head__meta">{sorted.length} entradas · págs. 11–157</span>
        </div>
        <div className="polaroid-grid">
          {sorted.map((chapter, i) => (
            <PolaroidCard key={chapter.id} chapter={chapter} index={i} />
          ))}
        </div>
      </section>
    </div>
  )
}
