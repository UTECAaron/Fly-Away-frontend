import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// El backend no tiene CORS configurado y no podemos modificarlo.
// Usamos el proxy de Vite: el navegador solo habla con localhost:5173
// (mismo origen), y Vite reenvía la petición a localhost:8080 por detrás
// (server-to-server, sin restricción de CORS).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/users': { target: 'http://localhost:8080', changeOrigin: true },
      '/auth': { target: 'http://localhost:8080', changeOrigin: true },
      '/flights': { target: 'http://localhost:8080', changeOrigin: true },
      '/cleanup': { target: 'http://localhost:8080', changeOrigin: true },
    },
  },
});
