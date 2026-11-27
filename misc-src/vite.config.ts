import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The desk is served from /misc/ on c13752hz.github.io. `npm run build`
// writes the site straight into ../misc, which GitHub Pages publishes.
export default defineConfig({
  base: '/misc/',
  plugins: [react()],
  build: {
    outDir: '../misc',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
  },
})
