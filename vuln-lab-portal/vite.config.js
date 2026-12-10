import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the build work on GitHub Pages under any repo name.
// The app uses HashRouter, so no server-side routing is needed.
export default defineConfig({
  plugins: [react()],
  base: './',
});
