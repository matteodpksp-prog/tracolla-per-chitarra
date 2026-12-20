import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Il sito è pubblicato da GitHub Pages su
// https://matteodpksp-prog.github.io/tracolla-per-chitarra/
// partendo dalla cartella docs/ (generata da `npm run build`).
// In sviluppo (`npm run dev`) il sito è servito dalla radice "/".
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/tracolla-per-chitarra/' : '/',
  plugins: [react(), tailwindcss()],
  build: { outDir: 'docs', emptyOutDir: true, chunkSizeWarningLimit: 600 },
}))
