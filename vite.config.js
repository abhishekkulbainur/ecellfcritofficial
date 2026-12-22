import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// If you deploy to a sub-folder (e.g. GitHub Pages at /ecell/), set base: '/ecell/'
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
});
