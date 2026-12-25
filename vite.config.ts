import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Every browser we support reads woff2, so leave the bigger woff copies out of the build.
const woff2Only: Plugin = {
  name: 'woff2-only',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('@fontsource') || !id.endsWith('.css')) return null;
    return code.replace(/,\s*url\([^)]+\.woff\)\s*format\('woff'\)/g, '');
  },
};

export default defineConfig({
  root: 'src/web',
  plugins: [
    woff2Only,
    react(),
    tailwindcss(),
    VitePWA({
      // A new version waits for the next cold start, so it never reloads mid-conversation.
      registerType: 'prompt',
      // main.tsx registers it: on the web only, never inside the native apps.
      injectRegister: null,
      manifest: {
        id: '/',
        name: 'Hanasu',
        short_name: 'Hanasu',
        description: 'Speak Japanese out loud, one real-life scene at a time.',
        lang: 'en-NZ',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f2f0e9',
        theme_color: '#1f3763',
        categories: ['education', 'games'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        navigateFallbackDenylist: [/^\/api\//, /^\/health$/],
        // The Japanese font is cut into about 120 slices a weight. Keep the ones each phone uses;
        // until then the phone's own Japanese font stands in.
        runtimeCaching: [
          {
            urlPattern: /\.woff2$/,
            handler: 'CacheFirst',
            options: { cacheName: 'fonts', expiration: { maxEntries: 300 } },
          },
        ],
      },
    }),
  ],
  build: { outDir: '../../dist/web', emptyOutDir: true, assetsInlineLimit: 0 },
  server: { proxy: { '/api': `http://127.0.0.1:${process.env.PORT ?? 3000}` } },
});
