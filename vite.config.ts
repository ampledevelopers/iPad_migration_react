import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api-proxy/crm2': {
        target: 'https://api.icareservice.co.in',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-proxy\/crm2/, ''),
      },
      '/api-proxy/crm3': {
        target: 'http://napi.icareservice.co.in',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-proxy\/crm3/, ''),
      },
    },
  },
});
