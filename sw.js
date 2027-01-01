// Bump VERSION on each release so old caches are dropped on activate.
const VERSION = 'vivid-room-v16';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './cozy-room.js',
  './room-graphics.js',
  './room-interact.js',
  './cats.js',
  './cats/cat-data-1.js',
  './cats/cat-data-2.js',
  './action-bar.js',
  './outfits.js',
  './locomotion-data.js',
  './vivid-model-1.js',
  './vivid-model-2.js',
  './vivid-model-3.js',
  './outfits/darkness-shibu.glb',
  './outfits/hair-sample-dress.glb',
  './outfits/sendagaya-shibu.glb',
  './outfits/sendagaya-shino.glb',
  './outfits/victoria-rubin.glb',
  './outfits/vita.glb',
  './outfits/police-data-1.js',
  './outfits/police-data-2.js',
  './outfits/santa-data-1.js',
  './outfits/santa-data-2.js',
  './outfits/sheep-data-1.js',
  './outfits/sheep-data-2.js',
  './outfits/vivi.glb',
  './outfits/swimsuit-ocean-bikini.glb',
  './outfits/swimsuit-coral-frill.glb',
  './outfits/swimsuit-school-navy.glb',
  './outfits/swimsuit-tropical.glb',
  './outfits/swimsuit-sporty.glb',
  './outfits/vroid-base-body.glb'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isCdn = url.hostname === 'cdn.jsdelivr.net';
  if (!sameOrigin && !isCdn) return;
  // Weather and other live APIs must never be served from cache.
  if (url.hostname === 'api.open-meteo.com') return;

  event.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: sameOrigin });
      const network = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      }).catch(() => null);
      if (cached) {
        // Cache-first for instant repeat loads, refresh in the background.
        event.waitUntil(network.catch(() => {}));
        return cached;
      }
      const fresh = await network;
      if (fresh) return fresh;
      if (req.mode === 'navigate') {
        const fallback = await cache.match('./index.html');
        if (fallback) return fallback;
      }
      return new Response('Offline', { status: 503, statusText: 'Offline' });
    })
  );
});
