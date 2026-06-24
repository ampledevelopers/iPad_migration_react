import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api-proxy/crm2': {
          target: env.VITE_CRM2_BASE,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api-proxy\/crm2/, ''),
        },
        '/api-proxy/crm3': {
          target: env.VITE_CRM3_BASE,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api-proxy\/crm3/, ''),
        },
      },
    },
  };
});
