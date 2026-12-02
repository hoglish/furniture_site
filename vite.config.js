import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE нужен для GitHub Pages: VITE_BASE=/kr5-react-shop/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
});
