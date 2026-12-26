import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `vite build --mode single` makes one HTML file that opens by double-click.
export default defineConfig(({ mode }) => ({
  base: './',
  server: { proxy: { '/api': 'http://localhost:3000' } },
  plugins: [react(), mode === 'single' && viteSingleFile()],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
}))
