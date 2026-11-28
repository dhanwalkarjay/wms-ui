import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: process.env.HOST ?? '0.0.0.0',
    port: Number(process.env.PORT ?? 3000),
    strictPort: true,
  },
  define: {
    __API_BASE_URL__: JSON.stringify(
      process.env.VITE_API_BASE_URL ??
      process.env.REACT_APP_API_BASE_URL ??
      process.env.API_BASE_URL ??
      'http://127.0.0.1:8000',
    ),
  },
})
