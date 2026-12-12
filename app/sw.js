const CACHE = "luniversdamour-app-v2";
const files = [
  "/app/",
  "/app/manifest.webmanifest",
  "/app/ui.js",
  "/js/frontend/theme.js",
  "/js/frontend/amour-ai.js",
  "/assets/heart.svg",
  "/assets/icons.svg",
  "/css/site.css",
  "/css/chat.css",
  "/css/app.css",
  "/assets/fonts/dm-sans.woff2",
  "/assets/fonts/newsreader-normal.woff2",
  "/assets/fonts/newsreader-italic.woff2",
];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(files))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.delete("luniversdamour-app-v1").then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !files.includes(url.pathname))
    return;
  event.respondWith(fetch(event.request).catch(() => caches.match(url.pathname)));
});
