import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' permette il deploy su GitHub Pages su qualsiasi nome di repository
export default defineConfig({
  base: './',
  plugins: [react()],
});
