const CACHE_NAME = 'detective-files-v1';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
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
  '/images/portrait-lucy.svg',
  '/images/portrait-mercer.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => undefined))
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

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
