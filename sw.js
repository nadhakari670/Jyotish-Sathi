// Network first, cached copy when offline.
const CACHE = 'jyotish-v3';
const FILES = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/astro.js', 'js/vedic.js', 'js/bs.js', 'js/places.js', 'js/content.js', 'js/i18n.js', 'js/interpret.js', 'js/lifeareas.js', 'vendor/astronomy.js', 'vendor/bs-data.js', 'manifest.webmanifest', 'icons/icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
