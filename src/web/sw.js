/**
 * The service worker: the app's own files, for offline use. A new version takes over as soon as it
 * has them all, so nobody is left on an old one. The page decides when to reload (game/update.ts),
 * so until then an old page may still be running: the files it was built with are put by for it,
 * because the server no longer has them.
 *
 * The voice packs (cache `hanasu-voices`), saved progress and the voice diary are not touched here.
 */
/* global __BUILD__ */
import { createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

const manifest = self.__WB_MANIFEST;

/** Where the files of earlier versions are put by, one cache for each version that replaced them. */
const BEFORE = 'hanasu-before-';
const KEEP = 3;

/** Copies every hashed file this version no longer has, before the old precache is cleared. */
async function putBy() {
  const ours = new Set(manifest.map(({ url }) => new URL(url, self.registration.scope).pathname));
  const before = await caches.open(BEFORE + __BUILD__);
  for (const name of await caches.keys()) {
    if (!name.startsWith('workbox-precache')) continue;
    const precache = await caches.open(name);
    for (const request of await precache.keys()) {
      const { pathname } = new URL(request.url);
      if (!pathname.startsWith('/assets/') || ours.has(pathname)) continue;
      const response = await precache.match(request);
      if (response) await before.put(request, response);
    }
  }
}

async function forgetOldest() {
  const names = (await caches.keys()).filter((name) => name.startsWith(BEFORE)).sort();
  for (const name of names.slice(0, -KEEP)) await caches.delete(name);
}

self.addEventListener('install', (event) => {
  // Not waiting for every tab to close: the app as it was before this had no way to ask for it.
  void self.skipWaiting();
  // No room to put them by is no reason to stay on the old version.
  event.waitUntil(putBy().catch(() => {}));
});
self.addEventListener('activate', (event) => event.waitUntil(forgetOldest()));

precacheAndRoute(manifest);
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html'), { denylist: [/^\/api\//, /^\/health$/, /^\/privacy\.html/] }));
// A file an old page asks for that this version doesn't have.
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname.startsWith('/assets/'),
  async ({ request }) => (await caches.match(request, { ignoreVary: true })) ?? fetch(request),
);
