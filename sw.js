// Simple service worker for Two‑Phase Workout Timer
const CACHE = "timer-pwa-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => (k===CACHE? null : caches.delete(k))))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  // Network-first for HTML, cache-first for others
  if (req.mode === "navigate" || (req.headers.get("accept")||"").includes("text/html")) {
    event.respondWith(fetch(req).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(cache => cache.put(req, copy));
      return r;
    }).catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
  } else {
    event.respondWith(
      caches.match(req).then(r => r || fetch(req).then(net => {
        const copy = net.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy));
        return net;
      }))
    );
  }
});
