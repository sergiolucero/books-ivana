import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const API_BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
const API_URL = `${API_BASE}/api/upload`
const API_UPLOADS = `${API_BASE}/api/uploads`
const STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === '1'

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function UploadPage() {
  const [files, setFiles] = useState([])
  const [token, setToken] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const [results, setResults] = useState([])
  const [uploads, setUploads] = useState([])
  const [missing, setMissing] = useState([])
  const [reviewStatus, setReviewStatus] = useState('idle')
  const [reviewError, setReviewError] = useState(null)

  async function loadUploads() {
    if (STATIC_DEMO) return
    setReviewStatus('loading')
    setReviewError(null)
    try {
      const res = await fetch(API_UPLOADS)
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) throw new Error(data.error || `Error ${res.status} al listar las fotografías.`)
      setUploads(data.uploads || [])
      setMissing(data.missing || [])
      setReviewStatus('done')
    } catch (err) {
      setReviewError(err.message || 'No se pudo conectar con el servidor para listar las fotografías.')
      setReviewStatus('error')
    }
  }

  useEffect(() => {
    loadUploads()
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setResults([])
    if (!files.length) {
      setError('Selecciona al menos una fotografía.')
      return
    }
    const body = new FormData()
    for (const f of files) body.append('photos', f)
    setStatus('uploading')
    try {
      const headers = {}
      if (token) headers['x-upload-token'] = token
      const res = await fetch(API_URL, { method: 'POST', headers, body })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `Error ${res.status} al subir las fotos.`)
      }
      setResults(data.uploaded || [])
      setStatus('done')
      setFiles([])
      e.target.reset()
      loadUploads()
    } catch (err) {
      setError(err.message || 'No se pudo conectar con el servidor de subida.')
      setStatus('error')
    }
  }

  return (
    <div className="upload-page">
      <p className="eyebrow">Archivo de trabajo</p>
      <h1>Subir fotografías</h1>
      <p className="hero__lede">
        Sube fotos de páginas del libro para incorporarlas al archivo. Se guardan en{' '}
        <code>source-images/</code> con un nombre único; después se añaden a{' '}
        <code>scripts/process-plates.py</code> para generar su placa web.
      </p>

      {STATIC_DEMO ? (
        <p className="upload-static-note">
          Esta es la copia estática de GitHub Pages: la subida de fotografías necesita el servidor Node
          (DigitalOcean / local). El resto de la app —lectura, audio, mapa y cronología— funciona con normalidad.
        </p>
      ) : (
      <form className="upload-form" onSubmit={onSubmit}>
        <label className="upload-drop">
          <span className="upload-drop__title">Elegir fotografías</span>
          <span className="upload-drop__hint">JPEG, PNG, WebP, HEIC o TIFF · hasta 20 archivos · 30 MB cada uno</span>
          <input
            type="file"
            name="photos"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/tiff"
            multiple
            onChange={(e) => {
              setFiles(Array.from(e.target.files || []))
              setError(null)
              setStatus('idle')
            }}
          />
        </label>

        {files.length > 0 && (
          <ul className="upload-list">
            {files.map((f) => (
              <li key={`${f.name}-${f.size}`}>
                <span>{f.name}</span>
                <span>{formatSize(f.size)}</span>
              </li>
            ))}
          </ul>
        )}

        <label className="upload-token">
          <span>Token de subida (solo si el servidor lo requiere)</span>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="x-upload-token"
            autoComplete="off"
          />
        </label>

        <div className="upload-actions">
          <button className="button" type="submit" disabled={status === 'uploading' || !files.length}>
            {status === 'uploading' ? 'Subiendo…' : 'Subir fotografías'}
          </button>
          <span className="upload-note">POST <code>/api/upload</code> · campo <code>photos</code></span>
        </div>
      </form>
      )}

      {error && <p className="upload-error" role="alert">{error}</p>}

      {results.length > 0 && (
        <div className="upload-results">
          <h2>{results.length} fotografía{results.length === 1 ? '' : 's'} guardada{results.length === 1 ? '' : 's'}</h2>
          <ul>
            {results.map((r) => (
              <li key={r.filename}>
                <strong>{r.originalName}</strong>
                <code>{r.path}</code>
                <span>{formatSize(r.size)}</span>
              </li>
            ))}
          </ul>
          <p>
            Siguiente paso: agregar cada archivo a <code>PLATES</code> en{' '}
            <code>scripts/process-plates.py</code> y ejecutar{' '}
            <code>python scripts/process-plates.py</code>.
          </p>
        </div>
      )}

      {!STATIC_DEMO && (
        <section className="review-section" aria-labelledby="review-title">
          <div className="section-title-row">
            <h2 id="review-title">Fotografías para revisar</h2>
            <span className="review-count">
              {reviewStatus === 'done' ? `${uploads.length} en source-images/` : 'GET /api/uploads'}
            </span>
          </div>
          <p className="review-intro">
            Estas son las fotografías guardadas en <code>source-images/</code>. Las marcadas
            «Sin asignar» son candidatas para las esquelas que aún usan marcador tipográfico.
          </p>

          {missing.length > 0 && (
            <div className="review-missing">
              <p className="review-missing__label">Esquelas que aún necesitan placa</p>
              <ul>
                {missing.map((m) => (
                  <li key={m.id}>
                    <span className="review-missing__page">p. {m.page}</span>
                    <strong>{m.name}</strong>
                    <span className="review-missing__dates">{m.deathYear ?? m.dates}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {reviewStatus === 'loading' && <p className="review-loading">Cargando fotografías…</p>}
          {reviewError && <p className="upload-error" role="alert">{reviewError}</p>}

          {reviewStatus === 'done' && uploads.length === 0 && (
            <p className="review-loading">Todavía no hay fotografías en <code>source-images/</code>.</p>
          )}

          {uploads.length > 0 && (
            <div className="review-grid">
              {uploads.map((u) => (
                <article className={`review-card${u.usedAs ? ' review-card--used' : ''}`} key={u.filename}>
                  <a className="review-card__image" href={u.url} target="_blank" rel="noreferrer">
                    <img src={u.url} alt={`Fotografía ${u.originalName || u.filename}`} loading="lazy" />
                  </a>
                  <div className="review-card__body">
                    <span className={`review-badge${u.usedAs ? ' review-badge--used' : ''}`}>
                      {u.usedAs ? `Usada en ${u.usedAs}` : 'Sin asignar'}
                    </span>
                    <strong className="review-card__name">{u.originalName || u.filename}</strong>
                    <code className="review-card__file">{u.filename}</code>
                    <div className="review-card__meta">
                      <span>{formatSize(u.size)}</span>
                      <span>{new Date(u.uploadedAt).toLocaleDateString('es-CL')}</span>
                    </div>
                    <div className="review-card__actions">
                      <a href={u.url} target="_blank" rel="noreferrer">Abrir original ↗</a>
                      <span className="review-card__endpoint">GET /api/uploads/{u.filename}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {!STATIC_DEMO && (
        <p className="upload-static-note">
          Nota: este endpoint requiere el servidor Node (<code>npm run dev</code> o <code>npm run preview</code>).
          En un despliegue puramente estático (GitHub Pages) no hay backend de subida.
        </p>
      )}

      <p className="dossier__back"><Link to="/">← Volver al índice</Link></p>
    </div>
  )
}
