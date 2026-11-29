import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // '/' for npm start and Docker; the GitHub Pages build sets BASE_PATH=/ganitvani/
  base: process.env.BASE_PATH || '/',
  server: { port: 3000 },
  // KaTeX + React in one chunk is ~550 kB (170 kB gzipped); fine for an offline-first tool.
  build: { chunkSizeWarningLimit: 800 },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
} as never);
