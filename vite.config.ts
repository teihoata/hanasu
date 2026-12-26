import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Every character the app can show, from its own source. */
function written(): Set<number> {
  const src = fileURLToPath(new URL('./src/', import.meta.url));
  const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((file) => /\.tsx?$/.test(file));
  return new Set(files.flatMap((file) => Array.from(readFileSync(src + file, 'utf8'), (char) => char.codePointAt(0) ?? 0)));
}

// The Japanese font comes in about 120 slices a weight. Keep the ones our own words need, few enough
// to save for offline use; for anything else a learner types, the phone's Japanese font stands in.
// Every browser we support reads woff2, so leave the bigger woff copies out too.
const ourFontSlices: Plugin = {
  name: 'our-font-slices',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('@fontsource') || !id.endsWith('.css')) return null;
    const used = [...written()];
    return code.replace(/,\s*url\([^)]+\.woff\)\s*format\('woff'\)/g, '').replace(/@font-face\s*\{[^}]*\}/g, (face) => {
      const ranges = (/unicode-range:\s*([^;]+);/.exec(face)?.[1] ?? '').split(',').map((range) => {
        const [from = 0, to = from] = range.trim().slice(2).split('-').map((hex) => parseInt(hex, 16));
        return [from, to] as const;
      });
      return ranges.some(([from, to]) => used.some((char) => char >= from && char <= to)) ? face : '';
    });
  },
};

/** Which build this is, shown in Settings. */
const BUILT = new Date().toISOString();

export default defineConfig({
  root: 'src/web',
  define: { __BUILD__: JSON.stringify(BUILT) },
  plugins: [
    ourFontSlices,
    react(),
    tailwindcss(),
    VitePWA({
      // Our own worker: a new version takes over at once, and keeps an old page's files for it.
      strategies: 'injectManifest',
      srcDir: '.',
      filename: 'sw.js',
      // game/update.ts registers it: on the web only, never inside the native apps.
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
      injectManifest: {
        // Registered as a classic script, as the one before it was.
        rollupFormat: 'iife',
        // The voices (.bin) are far too big to fetch at once: recordings.ts keeps each place's as it is opened.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'audio/ambience/*.mp3'],
        // `define` above doesn't reach the worker's own build.
        buildPlugins: { vite: [{ name: 'build-stamp', config: () => ({ define: { __BUILD__: JSON.stringify(BUILT) } }) }] },
      },
    }),
  ],
  build: { outDir: '../../dist/web', emptyOutDir: true, assetsInlineLimit: 0 },
  server: { proxy: { '/api': `http://127.0.0.1:${process.env.PORT ?? 3000}` } },
});
