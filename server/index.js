import express from 'express'
import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { exec } from 'node:child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const UPLOAD_DIR = path.join(ROOT, 'source-images')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const args = process.argv.slice(2)
const DEV = args.includes('--dev') || !fs.existsSync(path.join(ROOT, 'dist'))
const OPEN = args.includes('--open')
const PORT = Number(process.env.PORT || 5173)
const HOST = process.env.HOST || '0.0.0.0'
const UPLOAD_TOKEN = process.env.UPLOAD_TOKEN || ''

const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/heic': '.heic',
  'image/heif': '.heif',
  'image/tiff': '.tif',
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const originalExt = path.extname(file.originalname || '').toLowerCase()
    const safeExt = /^\.(jpe?g|png|webp|heic|heif|tiff?)$/.test(originalExt) ? originalExt : ''
    const ext = EXT_BY_MIME[file.mimetype] || safeExt || '.jpg'
    cb(null, `${crypto.randomUUID()}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 30 * 1024 * 1024, files: 20 },
  fileFilter: (req, file, cb) => {
    if (!EXT_BY_MIME[file.mimetype]) {
      const err = new Error('Formato no admitido. Usa JPEG, PNG, WebP, HEIC o TIFF.')
      err.status = 400
      return cb(err)
    }
    cb(null, true)
  },
})

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '1mb' }))

const CREDITS_TEXT = 'hecho con cariño por Sergio Lucero para Ivana, con mucha ayuda de sus asistentes Gemini y 3.14149265'

app.get('/api/credits', (req, res) => {
  if (req.query.format === 'text') {
    return res.type('text/plain; charset=utf-8').send(CREDITS_TEXT)
  }
  res.json({
    ok: true,
    credits: CREDITS_TEXT,
    author: 'Sergio Lucero',
    for: 'Ivana',
    assistants: ['Gemini', '3.14149265'],
    illustration: '/images/credits-reader.svg',
  })
})

app.get('/api/health', (req, res) => {
  res.json({ ok: true, uploadDir: 'source-images', tokenRequired: Boolean(UPLOAD_TOKEN) })
})

app.post('/api/upload', (req, res, next) => {
  if (UPLOAD_TOKEN && req.headers['x-upload-token'] !== UPLOAD_TOKEN) {
    return res.status(401).json({
      ok: false,
      error: 'Token de subida requerido (cabecera x-upload-token).',
    })
  }
  upload.array('photos', 20)(req, res, (err) => {
    if (err) return next(err)
    const files = req.files || []
    if (!files.length) {
      return res.status(400).json({
        ok: false,
        error: 'Envía al menos una imagen en el campo "photos".',
      })
    }
    res.status(201).json({
      ok: true,
      uploaded: files.map((f) => ({
        filename: f.filename,
        originalName: f.originalname,
        size: f.size,
        path: `source-images/${f.filename}`,
      })),
      note: 'Fotos guardadas en source-images/. Añádelas a PLATES en scripts/process-plates.py para generar las placas web.',
    })
  })
})

app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, error: 'Ruta no encontrada.' })
})

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : 400)
  const message = err.code === 'LIMIT_FILE_SIZE'
    ? 'La imagen supera el límite de 30 MB.'
    : err.code === 'LIMIT_FILE_COUNT'
      ? 'Máximo 20 imágenes por subida.'
      : err.message || 'Error en la subida.'
  res.status(status).json({ ok: false, error: message })
})

function openBrowser(url) {
  const cmd = process.platform === 'win32'
    ? `cmd /c start "" "${url}"`
    : process.platform === 'darwin'
      ? `open "${url}"`
      : `xdg-open "${url}"`
  exec(cmd, () => {})
}

async function start() {
  if (DEV) {
    const { createServer } = await import('vite')
    const vite = await createServer({
      root: ROOT,
      server: { middlewareMode: true },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  } else {
    const dist = path.join(ROOT, 'dist')
    app.use(express.static(dist))
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next()
      res.sendFile(path.join(dist, 'index.html'))
    })
  }

  const server = app.listen(PORT, HOST, () => {
    const url = `http://localhost:${PORT}/`
    console.log(`Performance mortuoria server${DEV ? ' (dev)' : ''}`)
    console.log(`  App:     ${url}`)
    console.log(`  Subir:   POST ${url}api/upload  (campo "photos", máx. 20 × 30 MB; ${UPLOAD_TOKEN ? 'token requerido' : 'sin token'})`)
    console.log(`  Destino: source-images/`)
    if (OPEN) openBrowser(url)
  })

  for (const sig of ['SIGINT', 'SIGTERM']) {
    process.on(sig, () => server.close(() => process.exit(0)))
  }
}

start()
