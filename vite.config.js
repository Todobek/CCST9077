import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the built game works from any folder (e.g. GitHub Pages).
  base: './',
  server: { port: 5173, open: true },
  // Phaser itself is ~1.2 MB, so raise the warning limit.
  build: { chunkSizeWarningLimit: 1600 },
});
