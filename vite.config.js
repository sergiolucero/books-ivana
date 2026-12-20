import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps the static build portable (GitHub Pages subpath or root domain).
export default defineConfig({
  plugins: [react()],
  base: './',
})
