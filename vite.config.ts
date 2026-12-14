import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Gera um único index.html (CSS e JS embutidos) para publicar como página.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
})
