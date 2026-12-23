import { Link, NavLink } from 'react-router-dom'
import chapters from '../data/chapters.json'

const sorted = [...chapters].sort((a, b) => a.page - b.page)
const STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === '1'

export default function NavHeader() {
  return (
    <header className="site-header">
      <div className="site-header__top">
        <Link to="/" className="brand">
          <span className="brand__title">Performance mortuoria</span>
          <span className="brand__author">Ivana Peric Maluk</span>
          <span className="brand__sub">Compañero de lectura</span>
        </Link>
        <nav className="site-nav" aria-label="Navegación principal">
          <NavLink to="/" end>Portada</NavLink>
          <NavLink to="/apertura">Apertura</NavLink>
          <NavLink to="/timeline">Cronología</NavLink>
          <NavLink to="/mapa">Mapa</NavLink>
          <NavLink to="/radio">Radio</NavLink>
          {!STATIC_DEMO && <NavLink to="/subir">Subir fotos</NavLink>}
        </nav>
      </div>
      <nav className="page-bar" aria-label="Índice por capítulos">
        {sorted.map((c) => (
          <Link
            key={c.id}
            to={c.id === 'apertura' ? '/apertura' : `/chapter/${c.id}`}
            className="page-bar__item"
            title={`p. ${c.page} — ${c.name}`}
          >
            {c.id === 'apertura' ? 'Apertura' : c.name}
          </Link>
        ))}
      </nav>
    </header>
  )
}
