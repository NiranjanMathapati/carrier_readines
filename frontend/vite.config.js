import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Requests to /api are forwarded to the Express server
  server: { port: 5173, strictPort: true, proxy: { '/api': 'http://127.0.0.1:5000' } },
  preview: { port: 5173, proxy: { '/api': 'http://127.0.0.1:5000' } },
});
