// Cache-first service worker (stable v3)
const CACHE = "timer-pwa-v3";
const CORE = ["./","./index.html","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys=>Promise.all(keys.map(k=>k===CACHE?null:caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(cached => {
    if (cached) return cached;
    return fetch(e.request).then(r => { const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request, copy)); return r; })
           .catch(()=>caches.match("./index.html"));
  }));
});
