const CACHE_NAME = 'vera-o-fake-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './data.js',
  './audio.js',
  './app.js',
  './icon.svg',
  './manifest.webmanifest'
];
const AUDIO_ASSETS = [
  './audio/cafe-jazz.mp3',
  './audio/modigliani-local.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(CORE_ASSETS.map((url) => new Request(url, { cache: 'reload' })));
        await Promise.allSettled(
          AUDIO_ASSETS.map((url) => cache.add(new Request(url, { cache: 'reload' })))
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Gli MP3 con Range header non vanno cachati come risposte parziali (206)
  if (event.request.headers.has('range')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(url.pathname))
    );
    return;
  }

  const isAudio = url.pathname.endsWith('.mp3');
  if (isAudio) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
