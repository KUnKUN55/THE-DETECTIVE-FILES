/* THE DETECTIVE FILES — offline Service Worker.
 *
 * This is a template: `pwa/serviceWorkerPlugin.ts` fills in the two
 * placeholders at build time and emits the result as /sw.js. The precache
 * list therefore always holds every file of the current build (hashed JS/CSS
 * chunks of all 12 cases, self-hosted fonts, images), so the whole game works
 * offline after the first visit, not only the screens already opened.
 */
const CACHE_NAME = '__CACHE_NAME__';
const PRECACHE_URLS = __PRECACHE_URLS__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('detective-files-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
  );
  self.clients.claim();
});

function putInCache(request, response) {
  if (response && response.ok) {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/@')) return;

  // Page navigations: network first so new deploys show up, cached shell offline.
  if (event.request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => putInCache(event.request, response))
        .catch(async () => {
          const cached = (await caches.match(event.request)) || (await caches.match('/index.html'));
          return cached || new Response('Offline', { status: 503, statusText: 'Offline' });
        })
    );
    return;
  }

  // Hashed build output never changes: cache first, no refresh needed.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request)
            .then((response) => putInCache(event.request, response))
            .catch(() => new Response('', { status: 504, statusText: 'Network Unavailable' }))
      )
    );
    return;
  }

  // Everything else (images, manifest): serve cache, refresh in the background.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => putInCache(event.request, response))
        .catch(() => undefined);
      if (cached) return cached;
      return network.then(
        (response) => response || new Response('', { status: 504, statusText: 'Network Unavailable' })
      );
    })
  );
});
