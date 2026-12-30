/* SurfHub offline service worker — Luis, 2026-12-30.
   Strategy:
   - App shell + key pages precached (directory/guide data ships in the JS bundles).
   - Navigations: network-first, cache fallback (offline page loads work).
   - /_next/static: cache-first (immutable hashed assets).
   - Images: stale-while-revalidate.
   - API GET (feed/forum/reports/forecast): network-first, last-known cache fallback
     with x-surfhub-cached-at header so the UI can show how old it is.
   - OSM tiles: cache-first runtime cache (visited areas) + core Guadeloupe
     tiles z10–12 precached in the background (~240 tiles, a few MB).
   Bump VERSION to invalidate shell/static caches on deploy. */
const VERSION = 'surfhub-v1';
const SHELL = `${VERSION}-shell`;
const STATIC = `${VERSION}-static`;
const IMAGES = `${VERSION}-images`;
const API = `${VERSION}-api`;
const TILES = 'surfhub-tiles-v1'; // keep tiles across shell updates
const TILE_LIMIT = 1800;

const PRECACHE = [
  '/', '/guide', '/directory', '/forum', '/swell-forecaster',
  '/manifest.webmanifest', '/icon.svg', '/icon',
];

// Core Guadeloupe tiles: lon -61.95..-60.95, lat 15.75..16.6, z10–12.
function coreTiles() {
  const urls = [];
  const lon2x = (lon, z) => Math.floor(((lon + 180) / 360) * 2 ** z);
  const lat2y = (lat, z) => {
    const r = (lat * Math.PI) / 180;
    return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z);
  };
  for (const z of [10, 11, 12]) {
    const x0 = lon2x(-61.95, z), x1 = lon2x(-60.95, z);
    const y0 = lat2y(16.6, z), y1 = lat2y(15.75, z);
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        urls.push(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`);
  }
  return urls;
}

async function precacheTiles() {
  const cache = await caches.open(TILES);
  const urls = coreTiles();
  let i = 0;
  const worker = async () => {
    while (i < urls.length) {
      const url = urls[i++];
      try {
        if (await cache.match(url)) continue;
        const res = await fetch(url, { mode: 'cors' });
        if (res.ok) await cache.put(url, res);
      } catch { /* offline during precache — runtime cache will fill later */ }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
}

async function trim(cacheName, limit) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - limit; i++) await cache.delete(keys[i]);
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await Promise.allSettled(PRECACHE.map((u) => cache.add(u)));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = new Set([SHELL, STATIC, IMAGES, API, TILES]);
    for (const name of await caches.keys())
      if (!keep.has(name)) await caches.delete(name);
    await self.clients.claim();
    precacheTiles(); // background, don't block activation
  })());
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Map tiles — cache-first, runtime-filled for visited areas.
  if (url.hostname.endsWith('tile.openstreetmap.org')) {
    e.respondWith((async () => {
      const cache = await caches.open(TILES);
      const hit = await cache.match(request.url);
      if (hit) return hit;
      const res = await fetch(request);
      if (res.ok) { cache.put(request.url, res.clone()); trim(TILES, TILE_LIMIT); }
      return res;
    })());
    return;
  }

  if (url.origin !== self.location.origin) {
    // Cross-origin images (thumbnails etc.): stale-while-revalidate.
    if (request.destination === 'image') {
      e.respondWith((async () => {
        const cache = await caches.open(IMAGES);
        const hit = await cache.match(request);
        const net = fetch(request).then((res) => {
          if (res.ok || res.type === 'opaque') cache.put(request, res.clone());
          return res;
        }).catch(() => hit);
        return hit || net;
      })());
    }
    return;
  }

  // API — network-first, last-known fallback stamped with cache time.
  if (url.pathname.startsWith('/api/')) {
    e.respondWith((async () => {
      const cache = await caches.open(API);
      try {
        const res = await fetch(request);
        if (res.ok) {
          const stamped = new Response(res.clone().body, res);
          stamped.headers.set('x-surfhub-cached-at', new Date().toISOString());
          cache.put(request, stamped);
        }
        return res;
      } catch {
        const hit = await cache.match(request);
        if (hit) return hit;
        return new Response(JSON.stringify({ error: 'offline', offline: true }), {
          status: 503, headers: { 'Content-Type': 'application/json' },
        });
      }
    })());
    return;
  }

  // Immutable build assets — cache-first.
  if (url.pathname.startsWith('/_next/static/')) {
    e.respondWith((async () => {
      const cache = await caches.open(STATIC);
      const hit = await cache.match(request);
      if (hit) return hit;
      const res = await fetch(request);
      if (res.ok) cache.put(request, res.clone());
      return res;
    })());
    return;
  }

  // Navigations — network-first, cached page (or home shell) offline.
  if (request.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(SHELL);
      try {
        const res = await fetch(request);
        if (res.ok) cache.put(request, res.clone());
        return res;
      } catch {
        return (await cache.match(request)) || (await cache.match('/')) ||
          new Response('SurfHub is offline and this page was not cached yet.', { status: 503 });
      }
    })());
    return;
  }

  // Same-origin images/other GET — stale-while-revalidate.
  e.respondWith((async () => {
    const cache = await caches.open(IMAGES);
    const hit = await cache.match(request);
    const net = fetch(request).then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  })());
});
