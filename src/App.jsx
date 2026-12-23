import { Routes, Route, Navigate } from 'react-router-dom'
import NavHeader from './components/NavHeader.jsx'
import Home from './pages/Home.jsx'
import Apertura from './pages/Apertura.jsx'
import FilmmakerPage from './pages/FilmmakerPage.jsx'
import TimelineView from './pages/TimelineView.jsx'
import MapView from './pages/MapView.jsx'
import RadioPage from './pages/RadioPage.jsx'
import UploadPage from './pages/UploadPage.jsx'
import { asset } from './assets.js'

export default function App() {
  return (
    <>
      <NavHeader />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/apertura" element={<Apertura />} />
          <Route path="/chapter/:slug" element={<FilmmakerPage />} />
          <Route path="/timeline" element={<TimelineView />} />
          <Route path="/mapa" element={<MapView />} />
          <Route path="/radio" element={<RadioPage />} />
          <Route path="/subir" element={<UploadPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="site-footer__credits">
          <img
            className="site-footer__reader"
            src={asset('/images/credits-reader.svg')}
            alt="Ilustración de un lector con pinta de matemático y goatee"
            width="104"
            height="104"
            loading="lazy"
          />
          <p className="site-footer__credit-line">
            hecho con cariño por Sergio Lucero para Ivana, con mucha ayuda de sus asistentes Gemini y 3.14149265
          </p>
        </div>
        <p>
          <em>Performance mortuoria: Colección de esquelas cinematográficas</em> — Ivana Peric Maluk,
          Pólvora Editorial. Compañero de lectura independiente.
        </p>
      </footer>
    </>
  )
}
