/* Reel & Right service worker — light shell cache, live data stays fresh */
var CACHE = "rr-v1";
var SHELL = ["./", "./index.html", "./manifest.json"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k.indexOf("rr-") === 0 && k !== CACHE) return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = e.request.url;
  // Never cache TMDB API or its images — always go to network so releases stay current.
  if (url.indexOf("api.themoviedb.org") > -1 || url.indexOf("image.tmdb.org") > -1) return;
  // Fonts: cache-first.
  if (url.indexOf("fonts.googleapis.com") > -1 || url.indexOf("fonts.gstatic.com") > -1) {
    e.respondWith(caches.match(e.request).then(function (r) {
      return r || fetch(e.request).then(function (resp) {
        var copy = resp.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return resp;
      });
    }));
    return;
  }
  // App shell (same-origin): cache-first, fall back to network, then to cached index.
  if (e.request.method === "GET" && new URL(url).origin === self.location.origin) {
    e.respondWith(
      caches.match(e.request).then(function (r) {
        return r || fetch(e.request).catch(function () { return caches.match("./index.html"); });
      })
    );
  }
});
