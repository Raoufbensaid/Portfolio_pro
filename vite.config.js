import { defineConfig } from 'vite';

// Deux pages : l'accueil et l'étude de cas Ra Pilot.
export default defineConfig({
  build: { rollupOptions: { input: { index: 'index.html', raPilot: 'ra-pilot/index.html' } } },
});
