import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), svgr()],
  optimizeDeps: {
    exclude: ['@phosphor-icons/react'],
  },
  server: {
    watch: {
      usePolling: true,
    },
    // Avoid CORS and the backend self-signed certificate in development.
    // Production must set VITE_API_URL to the backend origin instead.
    proxy: {
      '/api': {
        target: 'https://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
      // Uploaded catalog images are stored as /uploads/... URLs.
      '/uploads': {
        target: 'https://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
