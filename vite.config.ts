/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base relativa: el mismo build sirve en GitHub Pages (/VolumenPlan/) y en la raíz de cualquier host.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'node' },
});
