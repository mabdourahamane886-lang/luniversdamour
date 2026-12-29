// L'ancienne application /app/ n'existe plus : ce fichier retire son service worker et son cache.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.delete("luniversdamour-app-v1").then(() => self.registration.unregister())
  );
});
