import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    port: 5180,
    strictPort: true,
    allowedHosts: ['.ngrok-free.dev'],
    proxy: { '/api': 'http://localhost:3000' },
  },
  test: {
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    environment: 'jsdom',
    // Test fetch mocks parse absolute URLs; CI has no .env (it is gitignored).
    env: { VITE_API_URL: 'http://localhost:3000' },
    setupFiles: './src/test/setup.ts',
    css: true,
  },
})
