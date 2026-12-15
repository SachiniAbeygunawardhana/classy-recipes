import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In dev, the Spring Boot app runs on :8080; API calls are proxied so cookies stay same-origin.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:8080' },
  },
})
