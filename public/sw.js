const CACHE_PREFIX = "minahtech-pwa";
const BUILD_ID = "mxlxartc-cb477dd1";
const APP_CACHE = `${CACHE_PREFIX}-app-${BUILD_ID}`;
const STATIC_CACHE = `${CACHE_PREFIX}-static-${BUILD_ID}`;
const PRECACHE = [
  "/",
  "/offline.html",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/apple-touch-icon.png",
  "/images/minahtech logo without name.png",
];

const isSensitiveRequest = (url) =>
  url.hostname.endsWith("firebase.googleapis.com") ||
  url.hostname.endsWith("firebaseio.com") ||
  url.hostname.endsWith("googleapis.com") ||
  url.hostname.includes("identitytoolkit") ||
  url.pathname.startsWith("/api/") ||
  url.searchParams.has("token") ||
  url.searchParams.has("auth");

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) =>
      cache.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload" }))),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && !key.endsWith(BUILD_ID))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    if (isSensitiveRequest(url)) return;
    return;
  }

  if (isSensitiveRequest(url)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(APP_CACHE).then((cache) => cache.put("/", copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return (
            cached ||
            (await caches.match("/")) ||
            (await caches.match("/offline.html"))
          );
        }),
    );
    return;
  }

  if (/\.(?:js|css|woff2?|ttf|png|jpg|jpeg|webp|svg|ico|mp4)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      }),
    );
  }
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});
