import { Routes, Route, Navigate } from 'react-router-dom'
import NavHeader from './components/NavHeader.jsx'
import Home from './pages/Home.jsx'
import Apertura from './pages/Apertura.jsx'
import FilmmakerPage from './pages/FilmmakerPage.jsx'
import TimelineView from './pages/TimelineView.jsx'
import MapView from './pages/MapView.jsx'
import UploadPage from './pages/UploadPage.jsx'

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
          <Route path="/subir" element={<UploadPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <p>
          <em>Performance mortuoria: Colección de esquelas cinematográficas</em> — Ivana Peric Maluk,
          Pólvora Editorial. Compañero de lectura independiente.
        </p>
      </footer>
    </>
  )
}
