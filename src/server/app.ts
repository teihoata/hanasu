import { join } from 'node:path';
import express, { type Express } from 'express';

/** The whole server: a health check, and the built web app from `webDir`. */
export function createApp(webDir: string): Express {
  const app = express();
  app.disable('x-powered-by');
  // One proxy in front: the Cloudflare Tunnel, which ends TLS and sets X-Forwarded-Proto.
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
      'Permissions-Policy': 'microphone=(self), camera=(), geolocation=()',
    });
    next();
  });

  app.get('/health', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ ok: true });
  });

  // The microphone needs https. Only the tunnel sends this header, so http on the home network still works.
  app.use((req, res, next) => {
    if (req.get('x-forwarded-proto') !== 'http' || !req.hostname) return next();
    res.redirect(308, `https://${req.hostname}${req.originalUrl}`);
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'not_found' });
  });

  // Vite names these files by their content, so they never change.
  app.use('/assets', express.static(join(webDir, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
  // The voice packs are named by content too. Phones keep them, and the background sounds are asked for again.
  app.use('/audio', express.static(join(webDir, 'audio'), { setHeaders: (res, path) => res.setHeader('Cache-Control', path.endsWith('.bin') ? 'public, max-age=31536000, immutable' : 'no-cache'), fallthrough: false }));
  // Everything else, sw.js above all, is checked again on every visit.
  const page = { 'Cache-Control': 'no-cache' };
  // Cloudflare stores .js files and tells browsers to keep them for hours; private stops both, so a
  // new release reaches phones straight away.
  const worker = join(webDir, 'sw.js');
  app.use(
    express.static(webDir, {
      setHeaders: (res, path) => res.setHeader('Cache-Control', path === worker ? 'private, no-cache' : page['Cache-Control']),
    }),
  );

  // The app's own addresses all open index.html; a missing file stays a 404.
  app.get(/^\/[^.]*$/, (_req, res) => {
    res.set(page).sendFile(join(webDir, 'index.html'));
  });

  return app;
}
