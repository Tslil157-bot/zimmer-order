// Minimal service worker to enable PWA install (beforeinstallprompt) on Chrome/Android.
// No offline caching — network-only fetch handler is enough for installability criteria.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => { /* pass-through */ });