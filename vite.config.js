import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Supports GitHub Pages subpaths via VITE_BASE_URL (e.g. "/startup-simulator/")
// and defaults to relative "./" for portable static & Tauri builds.
const base = process.env.VITE_BASE_URL || './';

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser'],
          react: ['react', 'react-dom'],
          charts: ['recharts'],
        },
      },
    },
  },
});
