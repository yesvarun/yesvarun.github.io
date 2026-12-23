const CACHE = "osho-music-v1";
const SHELL = ["./", "./manifest.json", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
// Only this app's own old caches: other apps share this web address.
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("osho-music-") && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;   // music streams go straight to archive.org
  e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(CACHE).then(c => c.put(r, y)); } return x; })
    .catch(() => caches.open(CACHE).then(c => c.match(r).then(m => m || c.match("./")))));
});
