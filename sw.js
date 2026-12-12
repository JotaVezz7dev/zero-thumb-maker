const CACHE_NAME = 'zero-thumb-pwa-v1';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './js/i18n.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isNetworkFirstTarget(request, url) {
  if (request.mode === 'navigate') return true;

  const dest = request.destination || '';
  if (
    dest === 'document' ||
    dest === 'script' ||
    dest === 'style' ||
    dest === 'manifest'
  ) {
    return true;
  }

  const pathname = url.pathname.toLowerCase();
  return (
    pathname.endsWith('.html') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.json') ||
    !/\.[a-z0-9]+$/i.test(pathname)
  );
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const freshResponse = await fetch(request);
    if (
      freshResponse &&
      (freshResponse.status === 200 || freshResponse.type === 'opaque')
    ) {
      cache.put(request, freshResponse.clone());
    }
    return freshResponse;
  } catch (_) {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;

    if (request.mode === 'navigate') {
      return (await cache.match('./index.html')) || (await cache.match('./'));
    }

    throw new Error('Offline resource unavailable');
  }
}

async function cacheFallback(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response && (response.status === 200 || response.type === 'opaque')) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (_) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw new Error('Offline asset unavailable');
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (isNetworkFirstTarget(request, url)) {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(cacheFallback(request));
  }
});
