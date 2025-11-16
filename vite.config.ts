import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // Changed to 5173 to avoid conflicts
    host: true, // This allows access from network
    strictPort: false, // Don't fail if port is in use, find another
    open: true, // Automatically open browser
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})



