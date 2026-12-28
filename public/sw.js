const CACHE = "sabai-shell-v11";
const PHOTO_CACHE = "sabai-photos-v1";
// Cap the photo cache so offline support cannot eat the phone's storage.
// Oldest entries are trimmed first; place cards use small thumbnails, so
// 150 entries cover a lot of browsing.
const PHOTO_CACHE_MAX = 150;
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
  "/favicon.svg",
  "/icon.svg",
  "/icon-maskable.svg",
  "/logo-mark.svg",
  "/og.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE && key !== PHOTO_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimPhotoCache(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - PHOTO_CACHE_MAX; i += 1) {
    await cache.delete(keys[i]);
  }
}

// Cache-first for things that never change at the same URL: hashed JS/CSS
// assets and place photos (local files and Wikimedia Commons). A photo
// seen once keeps working with no signal, e.g. on a ferry.
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  // Wikimedia photos arrive as opaque (no-cors) responses: status 0 and
  // ok === false, but they are still cacheable and display fine offline.
  if (response && (response.ok || response.type === "opaque")) {
    await cache.put(request, response.clone());
    if (cacheName === PHOTO_CACHE) await trimPhotoCache(cache);
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Credited place photos load from Wikimedia Commons.
  if (url.hostname === "commons.wikimedia.org" || url.hostname === "upload.wikimedia.org") {
    event.respondWith(cacheFirst(request, PHOTO_CACHE));
    return;
  }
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

  // Hashed build assets are immutable; local place photos change rarely
  // and a stale one is better than a blank box offline.
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(request, CACHE));
    return;
  }
  // Map data JSON changes between releases (region shapes, pins): always
  // try the network first so a stale cached copy can never pin the app to
  // old shapes; fall back to the cache offline.
  if (url.pathname.startsWith("/maps/") && url.pathname.endsWith(".json")) {
    event.respondWith(
      fetch(request, { cache: "no-cache" })
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true })),
    );
    return;
  }
  if (url.pathname.startsWith("/photos/")) {
    event.respondWith(cacheFirst(request, PHOTO_CACHE));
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
