/* ============================================================
   Mochi Pomo — Offline PWA Service Worker
   ============================================================ */

const CACHE_NAME = 'mochi-pomo-v16';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './lofi.js',
  './app.js',
  './games.js',
  './games-extra.js',
  './planner.js',
  './easter-eggs.js',
  './world-clock.js',
  './site-meta.js',
  './manifest.webmanifest',
  './og-banner.png',
  './assets/mochi-base.png',
  './assets/mochi-holiday-villain.png',
  './assets/mochi-golden-crown.png',
  './assets/mochi-purple-speedster.png',
  './assets/mochi-coquette-bow.png',
  './assets/mochi-sailor-collar.png',
  './assets/mochi-stargazer-helmet.png',
  './assets/mochi-reindeer-antlers.png',
  './assets/mochi-cozy-scarf.png',
  './assets/mochi-holly-bow.png',
  './assets/mochi-winter-earmuffs.png',
  './assets/cat-tuna-tin.png',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    // Let external fonts pass through network-first with cache fallback
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Explicit network-first strategy for HTML navigation requests so smartphones
  // and installed PWAs always pick up fresh releases cleanly when online.
  if (event.request.mode === 'navigate' || (event.request.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Network-first for same-origin app assets so updates arrive immediately,
  // with instant offline cache fallback when offline.
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
