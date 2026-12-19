const APP_CACHE_NAME = 'zero-thumb-pwa-v6';
const COVERS_CACHE_NAME = 'zero-thumb-covers-v1';
const VALID_CACHES = [APP_CACHE_NAME, COVERS_CACHE_NAME];

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './js/config.js',
  './js/i18n.js',
  './js/app.js',
  './js/editor.js',
  './js/library.js',
  './js/preferences.js',
  './js/drafts.js',
  './js/youtube-kit.js',
  './assets/ui/logo-sidebar.jpg',
];

const OPTIONAL_PRECACHE_ASSETS = [
  './capas/capas.json',
  './assets/ui/logo-rodape.png',
  './assets/ui/icon-discord.png',
  './assets/ui/icon-youtube.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(APP_CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(PRECACHE_ASSETS);
        await Promise.allSettled(
          OPTIONAL_PRECACHE_ASSETS.map((asset) => cache.add(asset))
        );
      })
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
            .filter((key) => !VALID_CACHES.includes(key))
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

/**
 * Identifica imagens dentro de "./capas/" (compatível com subdiretórios no GitHub Pages)
 */
function isCoverImageRequest(request, url) {
  if (url.origin !== self.location.origin) return false;

  const capasPrefix = new URL('./capas/', self.registration.scope).pathname.toLowerCase();
  const pathname = url.pathname.toLowerCase();

  if (!pathname.startsWith(capasPrefix)) return false;
  if (pathname.endsWith('.json')) return false;

  const dest = request.destination || '';
  return (
    dest === 'image' ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.jpg') ||
    pathname.endsWith('.jpeg') ||
    pathname.endsWith('.webp')
  );
}

/**
 * Identifica assets opcionais de UI em "./assets/ui/" (logos e ícones manuais)
 */
function isOptionalUiAssetRequest(url) {
  if (url.origin !== self.location.origin) return false;
  const uiPrefix = new URL('./assets/ui/', self.registration.scope).pathname.toLowerCase();
  return url.pathname.toLowerCase().startsWith(uiPrefix);
}

/**
 * Identifica HTML, JS, CSS, Manifest e JSON para estratégia Network-First
 */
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

async function networkFirst(request, url) {
  const cache = await caches.open(APP_CACHE_NAME);
  try {
    const fetchInput =
      url.origin === self.location.origin && request.mode !== 'no-cors'
        ? new Request(request, { cache: 'no-cache' })
        : request;

    const freshResponse = await fetch(fetchInput);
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

/**
 * Stale-While-Revalidate em cache dedicado (COVERS_CACHE_NAME) para as imagens de ./capas/
 */
async function staleWhileRevalidateCovers(request, event) {
  const cache = await caches.open(COVERS_CACHE_NAME);
  const cachedResponse = await cache.match(request);

  const networkUpdate = fetch(request)
    .then((freshResponse) => {
      if (
        freshResponse &&
        (freshResponse.status === 200 || freshResponse.type === 'opaque')
      ) {
        return cache.put(request, freshResponse.clone()).then(() => freshResponse);
      }
      return freshResponse;
    })
    .catch(() => null);

  if (cachedResponse) {
    event.waitUntil(networkUpdate);
    return cachedResponse;
  }

  const fresh = await networkUpdate;
  if (fresh) return fresh;

  throw new Error('Offline cover image unavailable');
}

async function cacheFallback(request, url) {
  const cache = await caches.open(APP_CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response && (response.status === 200 || response.type === 'opaque')) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (_) {
    const cached = await cache.match(request);
    if (cached) return cached;

    if (isOptionalUiAssetRequest(url)) {
      return new Response('', { status: 404, statusText: 'Not Found' });
    }

    throw new Error('Offline asset unavailable');
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (isCoverImageRequest(request, url)) {
    event.respondWith(staleWhileRevalidateCovers(request, event));
    return;
  }

  if (isNetworkFirstTarget(request, url)) {
    event.respondWith(networkFirst(request, url));
    return;
  }

  event.respondWith(cacheFallback(request, url));
});
