import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'kma-dist',
    assetsDir: 'kma-app',
    emptyOutDir: true,
    rollupOptions: {
      input: 'app.html',
    },
  },
})
