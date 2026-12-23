const CACHE = "sabai-shell-v3";
const PRECACHE = [
  "/",
  "/index.html",
  "/manifest.json",
  "/manifest.webmanifest",
  "/maps/thailand-relief.jpg",
  "/maps/meta.json",
  "/maps/places.json",
  "/maps/regions.json",
  "/fonts/fraunces-500.ttf",
  "/fonts/fraunces-700.ttf",
  "/fonts/frank-500.ttf",
  "/fonts/frank-700.ttf",
  "/fonts/heebo-400.ttf",
  "/fonts/heebo-600.ttf",
  "/fonts/heebo-700.ttf",
  "/fonts/literata-500.ttf",
  "/fonts/literata-700.ttf",
  "/fonts/source-sans-400.ttf",
  "/fonts/source-sans-600.ttf",
  "/fonts/source-sans-700.ttf",
  "/icon-192.png",
  "/icon-512.png",
  "/favicon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put("/index.html", copy));
          return response;
        })
        .catch(() => caches.match("/index.html").then((cached) => cached || caches.match("/"))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetched = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetched;
    }),
  );
});
