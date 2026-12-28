// Network first, cache as fallback: updates arrive at once, offline still works.
const CACHE = 'v1';
const FILES = ['./', 'app.js', 'geo.js', 'motion.js', 'drunk.js', 'skins.js', 'bars.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'skins/beer.webp', 'skins/finger.webp'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
        }
        return r;
      })
      .catch(() => caches.match(e.request).then((r) => r ?? Response.error())),
  );
});
