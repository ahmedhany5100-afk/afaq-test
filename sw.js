const V = 'afaq-v7';
const DATA = 'afaq-data-v1';
const CORE = [
  './', './index.html', './manifest.json',
  './assets/app.css', './assets/app.js', './assets/quran-data.js', './assets/content.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then((c) => Promise.allSettled(CORE.map((u) => c.add(u)))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== V && k !== DATA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);

  // Audio and live streams always go to the network (no caching of large/streaming files).
  if (u.pathname.endsWith('.mp3') || u.hostname.includes('radiojar') || req.destination === 'audio') return;

  // Surah text/tafsir and fonts: cache-first so visited surahs work offline.
  if (u.hostname === 'api.alquran.cloud' || u.hostname.endsWith('fonts.googleapis.com') || u.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((r) => {
        if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(DATA).then((c) => c.put(req, cp)); }
        return r;
      }))
    );
    return;
  }

  // App shell: network-first, falling back to cache when offline.
  if (u.origin === location.origin) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then((r) => {
        if (r.ok) { const cp = r.clone(); caches.open(V).then((c) => c.put(req, cp)); }
        return r;
      }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
  }
});
