import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps the static build portable (GitHub Pages subpath or root domain).
const extraHosts = (process.env.ALLOWED_HOSTS || process.env.VITE_ALLOWED_HOSTS || '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean)

const allowedHosts = [...new Set(['quant.cl', '.quant.cl', ...extraHosts])]

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    allowedHosts,
  },
  preview: {
    allowedHosts,
  },
})
