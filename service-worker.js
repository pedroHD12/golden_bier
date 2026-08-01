const CACHE_VERSION = "golden-bier-v9-2026-07-22";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./menu-dia.html",
  "./menu-noite.html",
  "./menu-categoria.html",
  "./especiais.html",
  "./reservas.html",
  "./styles.css",
  "./menu-data.js",
  "./app.js",
  "./assets/logo-golden-bier.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith("golden-bier-") && key !== CACHE_VERSION).map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const request = event.request;
  const url = new URL(request.url);

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  const cacheable = ["style", "script", "image", "font"].includes(request.destination) ||
    url.hostname === "images.unsplash.com" || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";

  if (cacheable) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const refresh = fetch(request)
          .then((response) => {
            if (response.ok || response.type === "opaque") {
              const copy = response.clone();
              caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || refresh;
      })
    );
  }
});
