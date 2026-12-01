import { defineConfig } from 'vite';

// Base path diset untuk GitHub Pages (repo: kirax-12/remike-weather).
// Saat dev lokal, Vite tetap melayani dari root juga.
export default defineConfig({
  base: '/remike-weather/',
});
