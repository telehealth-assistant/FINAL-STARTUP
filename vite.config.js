import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/uploads': 'http://127.0.0.1:5000',
      '/api': 'http://127.0.0.1:5000'
    },
    watch: {
      ignored: [
        '**/backend/**',
        '**/dist/**',
        '**/.pytest_cache/**',
        '**/scratch/**',
        '**/.git/**'
      ]
    }
  }
})