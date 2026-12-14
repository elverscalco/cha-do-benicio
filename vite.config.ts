import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Gera um único index.html (CSS, JS e imagem embutidos).
// Funciona tanto no GitHub Pages (/cha-do-benicio/) quanto como página do Claude.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  build: { assetsInlineLimit: 100_000_000 },
})
