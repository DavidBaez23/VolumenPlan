/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base relativa: el mismo build sirve en GitHub Pages (/VolumenPlan/) y en la raíz de cualquier host.
export default defineConfig({
  base: './',
  plugins: [react()],
  // El informe PDF (la librería de PDF y las fuentes) va en un archivo aparte que solo se descarga al pedir un informe.
  build: { chunkSizeWarningLimit: 1400 },
  test: { environment: 'node' },
});
