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
const VERSION = 'surfhub-v2';
const SHELL = `${VERSION}-shell`;
const STATIC = `${VERSION}-static`;
const IMAGES = `${VERSION}-images`;
const API = `${VERSION}-api`;
const TILES = 'surfhub-tiles-v1'; // keep tiles across shell updates
const TILE_LIMIT = 2800;

const PRECACHE = [
  '/', '/surf-map', '/guide', '/directory', '/forum', '/swell-forecaster',
  '/marketplace', '/manifest.webmanifest', '/icon.svg', '/icon',
];
// API snapshots grabbed by the explicit whole-site download (Luis,
// 2026-12-31): feed tabs, forum threads, surf reports incl. the
// four-spot extended forecast. Last-known offline, date-stamped.
const API_SNAPSHOT = [
  '/api/feed?feed=local', '/api/feed?feed=global', '/api/feed?feed=feelgood',
  '/api/forum', '/api/surf-reports', '/api/surf-reports?extended=1',
];

// Core Guadeloupe tiles: lon -61.95..-60.95, lat 15.75..16.6, z10–12.
function coreTiles(maxZoom = 12) {
  const urls = [];
  const lon2x = (lon, z) => Math.floor(((lon + 180) / 360) * 2 ** z);
  const lat2y = (lat, z) => {
    const r = (lat * Math.PI) / 180;
    return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z);
  };
  for (let z = 10; z <= maxZoom; z++) {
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
  // Cache key ignores cache-busters (_t) so the offline snapshot the
  // download saved is the one the feed finds with no signal.
  if (url.pathname.startsWith('/api/')) {
    e.respondWith((async () => {
      const cache = await caches.open(API);
      const key = apiCacheKey(url);
      try {
        const res = await fetch(request);
        if (res.ok) {
          const stamped = new Response(res.clone().body, res);
          stamped.headers.set('x-surfhub-cached-at', new Date().toISOString());
          cache.put(key, stamped);
        }
        return res;
      } catch {
        const hit = await cache.match(key);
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


// --- Explicit whole-site offline download (Luis, 2026-12-31) --------
// Page posts {type:'download-offline'} with a MessageChannel port;
// we stream progress {type:'offline-progress',done,total,bytes,failed}
// and finish {type:'offline-done',...}. Payload: every page + its
// static assets, hero images, feed/forum/report API snapshots, feed
// thumbnails found in the snapshot, Guadeloupe tiles z10-13.
function apiCacheKey(url) {
  const u = new URL(url.href);
  u.searchParams.delete('_t');
  return u.href;
}

function cacheFor(url) {
  const u = new URL(url, self.location.origin);
  if (u.hostname.endsWith('tile.openstreetmap.org')) return TILES;
  if (u.origin !== self.location.origin) return IMAGES;
  if (u.pathname.startsWith('/api/')) return API;
  if (u.pathname.startsWith('/_next/static/')) return STATIC;
  if (/\.(webp|png|jpe?g|svg|ico)$/.test(u.pathname)) return IMAGES;
  return SHELL;
}

async function downloadOffline(port) {
  const jobs = new Map(); // url -> cacheName
  const add = (url) => { if (!jobs.has(url)) jobs.set(url, cacheFor(url)); };
  PRECACHE.forEach(add);
  API_SNAPSHOT.forEach(add);
  for (let i = 0; i < 60; i++) add(`/hero/hero-${String(i).padStart(2, '0')}.webp`);
  coreTiles(13).forEach(add);

  let done = 0, bytes = 0, failed = 0;
  const report = () => port && port.postMessage({
    type: 'offline-progress', done, total: jobs.size, bytes, failed,
  });

  // Discovery pass: page HTML reveals hashed static assets; feed
  // snapshots reveal thumbnail URLs. Fetched now, cached as we go.
  const discovered = [];
  const discover = async (url) => {
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const text = await res.clone().text();
      const cache = await caches.open(cacheFor(url));
      const toStore = url.startsWith('/api/')
        ? (() => { const st = new Response(res.clone().body, res);
            st.headers.set('x-surfhub-cached-at', new Date().toISOString()); return st; })()
        : res.clone();
      await cache.put(url.startsWith('/api/') ? apiCacheKey(new URL(url, self.location.origin)) : url, toStore);
      bytes += new Blob([text]).size;
      if (url.startsWith('/api/feed')) {
        for (const m of text.matchAll(/https:\/\/(?:i\.ytimg\.com|images\.unsplash\.com)[^"\\ ]+/g))
          discovered.push(m[0]);
      } else {
        for (const m of text.matchAll(/\/_next\/static\/[^"\\ ]+/g))
          discovered.push(m[0]);
      }
      done++;
    } catch { failed++; done++; }
    report();
  };
  const discoveryUrls = [...PRECACHE, ...API_SNAPSHOT];
  discoveryUrls.forEach((u) => jobs.delete(u));
  for (const u of discoveryUrls) await discover(u);
  discovered.forEach(add);
  report();

  const queue = [...jobs.entries()];
  let i = 0;
  const worker = async () => {
    while (i < queue.length) {
      const [url, cacheName] = queue[i++];
      try {
        const cache = await caches.open(cacheName);
        const key = url.startsWith('/api/')
          ? apiCacheKey(new URL(url, self.location.origin)) : url;
        const hit = await cache.match(key);
        if (hit) { const n = (await hit.clone().blob()).size; bytes += n; }
        else {
          const res = await fetch(url, { mode: 'cors' });
          if (!res.ok) throw new Error(String(res.status));
          const n = (await res.clone().blob()).size; bytes += n;
          await cache.put(key, res);
        }
      } catch { failed++; }
      done++;
      if (done % 8 === 0 || done >= discoveryUrls.length + queue.length) report();
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  report();
  port && port.postMessage({
    type: 'offline-done', done, total: discoveryUrls.length + queue.length,
    bytes, failed,
  });
}

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'download-offline') {
    e.waitUntil(downloadOffline(e.ports && e.ports[0]));
  }
});
