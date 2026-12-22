// Both placeholders are filled by the offlineAndSitemap integration in astro.config.mjs at build time.
const CACHE_NAME = 'ccna-v2-hub-' + '__BUILD_ID__';
const PRECACHE_URLS = [/* __PRECACHE__ */];

function getScopeBase() {
  try {
    return new URL(self.registration.scope).pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

async function matchWithSlashFallback(request) {
  const exact = await caches.match(request, { ignoreSearch: true });
  if (exact) return exact;

  const url = new URL(request.url);
  if (!url.pathname.endsWith('.json') && !url.pathname.endsWith('.html')) {
    const altPath = url.pathname.endsWith('/')
      ? url.pathname.slice(0, -1) || '/'
      : `${url.pathname}/`;
    const altUrl = `${url.origin}${altPath}`;
    const altMatch = await caches.match(altUrl, { ignoreSearch: true });
    if (altMatch) return altMatch;
  }

  const base = getScopeBase();
  const homeCached = await caches.match(`${base}/`, { ignoreSearch: true });
  if (homeCached && request.mode === 'navigate') return homeCached;

  return new Response(
    '<!doctype html><html lang="vi"><meta charset="utf-8"><title>Đang ngoại tuyến</title><body style="font-family:system-ui,sans-serif;max-width:520px;margin:4rem auto;padding:0 1rem"><h1>Trang này chưa được lưu offline</h1><p>Bạn hãy kết nối lại mạng và mở trang này một lần để trình duyệt lưu vào bộ nhớ đệm.</p></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

// Hashed files under /_astro/ never change, so reuse them from the previous version's cache.
async function precache(cache, url) {
  const reused = url.includes('/_astro/') && (await caches.match(url));
  const response = reused || (await fetch(url, { cache: 'no-cache' }));
  if (!response.ok) throw new Error(`Precache ${url}: ${response.status}`);
  await cache.put(url, response);
}

// If any file fails, the install fails and the previous version (with its full cache) stays in charge.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.all(PRECACHE_URLS.map((url) => precache(cache, url))))
      .then(() => self.skipWaiting())
  );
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
        .catch(() => matchWithSlashFallback(event.request))
    );
    return;
  }

  // Astro retries a failed module as `file.js?astro-retry=…`; the hashed name alone identifies the file.
  const ignoreSearch = url.pathname.includes('/_astro/');
  event.respondWith(
    caches.match(event.request, { ignoreSearch }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => new Response('', { status: 503, statusText: 'Offline' }));
    })
  );
});
