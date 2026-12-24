import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendOrigin = env.VITE_BACKEND_ORIGIN || 'http://localhost/Workhive_backend-main';
  const parsed = new URL(backendOrigin);
  const target = `${parsed.protocol}//${parsed.host}`;
  const basePath = parsed.pathname.replace(/\/$/, '');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
          rewrite: (path) => `${basePath}${path.replace(/^\/api/, '')}`,
        },
        '/uploads': {
          target,
          changeOrigin: true,
          rewrite: (path) => `${basePath}${path}`,
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/recharts')) return 'charts';
            if (id.includes('node_modules/axios')) return 'http';
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) {
              return 'vendor';
            }
            return undefined;
          },
        },
      },
    },
  };
});
