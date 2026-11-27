import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En GitHub Pages el sitio vive en /urbana-turnero/; en Netlify, en la raíz.
// El workflow de Pages define BASE_PATH; si no está, se usa '/'.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
})
