import { defineConfig } from 'vite';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages: site lives at /brandlyframes/ under the org domain.
// Set base to './' for relative deployment (works on GitHub Pages custom domain
// and user/org pages). Override with --base flag if deploying to a subpath.
export default defineConfig({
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
