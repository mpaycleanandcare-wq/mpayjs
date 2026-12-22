// SELMA RESTO & CAFE — Service Worker v38
// Strategi: network-first untuk navigasi dan aset same-origin; cache hanya
// cadangan offline. Nama cache baru (selma-resto-v38) memaksa aktivasi ulang
// dan penghapusan cache lama saat file ini ter-deploy.
const CACHE_NAME = 'selma-resto-v38';
const APP_SHELL = './index.html';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.add(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('selma-resto-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigasi: selalu ambil dari jaringan; cache hanya cadangan saat offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(APP_SHELL, copy));
        }
        return response;
      }).catch(() => caches.match(request).catch(() => caches.match(APP_SHELL)))
    );
    return;
  }

  event.respondWith(
    fetch(request).then(response => {
      if (response && response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request))
  );
});
