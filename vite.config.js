import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  assetsInclude: ['**/*.glsl'],
  optimizeDeps: {
    exclude: ['@react-three/rapier'],
  },
  server: {
    headers: {
      // Required for SharedArrayBuffer (Rapier WASM)
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
})
