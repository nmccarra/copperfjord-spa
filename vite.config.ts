/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The copperfjord API, for the dev server's proxy. Override with COPPERFJORD_API_URL.
const apiUrl = process.env.COPPERFJORD_API_URL ?? 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],
  server: {
    // Forward API calls, so the browser sees one origin and the API needs no CORS setup.
    proxy: { '/api': apiUrl },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
