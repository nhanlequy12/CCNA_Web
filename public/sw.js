const CACHE_NAME = 'ccna-v2-hub-v4';
const ROUTE_PATHS = [
  '/',
  '/lessons',
  '/blueprint',
  '/labs',
  '/setup',
  '/subnetting',
  '/flashcards',
  '/exam',
  '/glossary',
  '/search-index.json',
];

function getScopeBase() {
  try {
    return new URL(self.registration.scope).pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

self.addEventListener('install', (event) => {
  const base = getScopeBase();
  const coreUrls = ROUTE_PATHS.map((p) => (p === '/' ? `${base}/` : `${base}${p}`));
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(coreUrls)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML & JSON so rebuilds load fresh chunks; cache-first for hashed static assets
  const isHtmlOrJson =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('.json') ||
    url.pathname.endsWith('.html');

  if (isHtmlOrJson) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
