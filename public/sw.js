const CACHE_NAME = 'detective-files-v4';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/manifest.json',
  '/images/logo-emblem.svg',
  '/images/detective-office-bg.jpg',
  '/images/ashford-city-map.jpg',
  '/images/blackwood-mansion-ext.jpg',
  '/images/crime-scene-study.jpg',
  '/images/old-harbor-rain.jpg',
  '/images/medical-lab-noir.jpg',
  '/images/portrait-edward.jpg',
  '/images/portrait-eleanor.jpg',
  '/images/portrait-julian.jpg',
  '/images/portrait-crane.jpg',
  '/images/portrait-henry.jpg',
  '/images/portrait-clara.jpg',
  '/images/portrait-lucy.jpg',
  '/images/portrait-mercer.jpg',
  '/images/portrait-inspector-gray.jpg',
  '/images/portrait-hargraves.jpg',
  '/images/portrait-evelyn-ross.jpg',
  '/images/portrait-man-formal-dark.jpg',
  '/images/portrait-man-bearded-warm.jpg',
  '/images/portrait-man-glasses-scholar.jpg',
  '/images/portrait-man-conductor.jpg',
  '/images/portrait-man-prisoner.jpg',
  '/images/portrait-woman-secretary.jpg',
  '/images/portrait-woman-aristocrat.jpg',
  '/images/portrait-woman-archivist.jpg',
  '/images/portrait-woman-witness.jpg',
  '/images/railway-station-noir.jpg',
  '/images/royal-theatre-noir.jpg',
  '/images/archives-museum-noir.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
    )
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
  // Never intercept service worker script itself or Vite dev/HMR requests
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/@')) return;

  const isHtmlNav =
    event.request.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('.html');

  if (isHtmlNav) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = (await caches.match(event.request)) || (await caches.match('/index.html'));
          return cached || new Response('Offline', { status: 503, statusText: 'Offline' });
        })
    );
    return;
  }

  // Cache-first with safe background refresh (never resolves to undefined)
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        fetch(event.request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
          })
          .catch(() => undefined);
        return cached;
      }

      return fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => new Response('', { status: 504, statusText: 'Network Unavailable' }));
    })
  );
});
