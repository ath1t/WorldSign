const CACHE = "worldsign-v1.3.0";
const PRECACHE = [
  "/",
  "/manifest.json",
  "/assets/css/style.css",
  "/assets/icon.svg",
  "/assets/js/theme.js",
  "/assets/js/safe-url.js",
  "/assets/js/i18n.js",
  "/assets/js/shell.js",
  "/assets/js/app.js",
  "/learn/learn.js",
  "/learn/flashcards.js",
  "/contribute/form.js"
];
const MAX_CACHE_BYTES = 500000;

function isDictionary(url) {
  return url.pathname.startsWith("/data/signs/");
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then((response) => {
    const cacheable = response.ok && !response.redirected && !isDictionary(url) && !url.pathname.endsWith("/sw.js");
    if (cacheable) {
      const copy = response.clone();
      copy.blob().then((body) => {
        if (body.size > MAX_CACHE_BYTES) return;
        const headers = new Headers();
        const type = response.headers.get("content-type");
        if (type) headers.set("content-type", type);
        return caches.open(CACHE).then((cache) => cache.put(event.request, new Response(body, {
          status: response.status,
          statusText: response.statusText,
          headers: headers
        })));
      }).catch(() => {});
    }
    return response;
  }).catch(() => caches.match(event.request).then((hit) => hit || Response.error())));
});
