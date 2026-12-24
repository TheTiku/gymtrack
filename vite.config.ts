import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import { serviceWorker } from './build/serviceWorker.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    // En GitHub Pages la app vive en /<repositorio>/: se configura con VITE_BASE_PATH.
    base: env.VITE_BASE_PATH || '/',
    plugins: [react(), tailwindcss(), serviceWorker()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    test: { environment: 'node', include: ['tests/**/*.test.ts'] },
  }
})
