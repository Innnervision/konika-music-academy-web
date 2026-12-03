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
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three-core'
          if (
            id.includes('node_modules/@react-three/') ||
            id.includes('node_modules/three-stdlib/') ||
            id.includes('node_modules/troika-') ||
            id.includes('node_modules/suspend-react/')
          ) {
            return 'r3f-drei'
          }
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'react-vendor'
          }
          return undefined
        },
      },
    },
  },
})
