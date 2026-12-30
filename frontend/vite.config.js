import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'


export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/query': 'http://localhost:8000' } },
})