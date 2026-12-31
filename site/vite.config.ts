import { defineConfig } from 'vite';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Relative base so assets resolve on GitHub Pages project pages
// (https://<org>.github.io/brandlyframes/) as well as custom domains.
export default defineConfig({
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  plugins: [react(), tailwindcss()],
  server: {
    port: 4322,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
