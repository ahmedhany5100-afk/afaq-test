const V = 'afaq-v2';
const CORE = ['./', './index.html', './manifest.json', './icon.png', './adhan.mp3', './adhan-fajr.mp3', './salawat.mp3'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => Promise.allSettled(CORE.map(u => c.add(u)))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.pathname.endsWith('.mp3')) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r && (r.ok || r.type === 'opaque')) {
        const cp = r.clone();
        caches.open('afaq-audio').then(c => c.put(e.request, cp));
      }
      return r;
    }).catch(() => caches.match(e.request))));
    return;
  }
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => {
      const cp = r.clone();
      caches.open(V).then(c => c.put(e.request, cp));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  }
});
