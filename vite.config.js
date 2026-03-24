import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/chat': {
        target: 'https://openrouter.ai',
        changeOrigin: true,
        rewrite: () => '/api/v1/chat/completions',
      }
    }
  }
})
