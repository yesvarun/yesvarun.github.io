const CACHE = 'osho-meditations-v5';
const SHELL = ['./', './index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('osho-meditations-') && k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
// Skip audio + cross-origin so archive.org Range requests work natively
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  if (!request.url.startsWith('http')) return;
  if (request.destination === 'audio' || request.destination === 'video') return;
  if (new URL(request.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(request).then(cached =>
      cached || fetch(request).then(res => {
        if (res.ok) { const clone = res.clone(); caches.open(CACHE).then(c => c.put(request, clone)); }
        return res;
      }).catch(() => caches.match('./index.html'))
    )
  );
});