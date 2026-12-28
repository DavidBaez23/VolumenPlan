/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base relativa: el mismo build sirve en GitHub Pages (/VolumenPlan/) y en la raíz de cualquier host.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    // App instalable y sin conexión. Los datos ya viven en el navegador: basta con guardar la página misma.
    VitePWA({
      // El aviso de versión nueva lo muestra la app (UpdatePrompt): no se recarga sola en medio de un cambio.
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png', 'THIRD-PARTY-NOTICES.txt'],
      manifest: {
        name: 'VolumenPlan',
        short_name: 'VolumenPlan',
        description: 'Planifica tu semana de entrenamiento y mira al instante las series que recibe cada grupo muscular.',
        lang: 'es',
        dir: 'ltr',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f2f3f5',
        theme_color: '#0E1B2E',
        categories: ['health', 'fitness', 'sports'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Lo que se guarda al instalar: la página, sus pantallas y las fuentes latinas. El informe PDF (1,3 MB)
        // y las letras vietnamitas no: el PDF se guarda la primera vez que se pide (abajo).
        globPatterns: ['**/*.{js,css,html,svg,png,txt}', '**/*-latin-*.{woff,woff2}'],
        globIgnores: ['**/renderReport-*.js'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // La primera vez, la página queda bajo el service worker sin recargar (así lo que se pida, como el PDF,
        // ya se guarda). Una versión nueva igual espera a que se toque "Actualizar".
        clientsClaim: true,
        runtimeCaching: [
          {
            // Archivos con hash (no cambian nunca): el del informe PDF y cualquier otro que no esté guardado.
            urlPattern: ({ url, sameOrigin }) => sameOrigin && /\/assets\/[^/]+-[\w-]{8}\.(js|css|woff2?)$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'volumenplan-archivos', expiration: { maxEntries: 40 } },
          },
          {
            // Animaciones de StrengthLog ya vistas: se pueden volver a abrir sin conexión durante un mes.
            urlPattern: ({ url }) => url.hostname === 'i0.wp.com' || url.hostname.endsWith('strengthlog.com'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'strengthlog-animaciones',
              expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  // El informe PDF (la librería de PDF y las fuentes) va en un archivo aparte que solo se descarga al pedir un informe.
  build: { chunkSizeWarningLimit: 1400 },
  test: { environment: 'node' },
});
