// The site opens without a network. supersap.js is not kept: it is of use only with SAP.
const NAME = 'supersap-0.40.0-9cfd9ea3';
const FILES = ['./', 'site.css', 'site.js', 'manifest.webmanifest', 'icons/192.png', ...['hebrew', 'latin'].flatMap((s) => ['400', '600'].map((w) => `fonts/Plex-${s}-${w}.woff2`))];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((n) => n.startsWith('supersap-') && n !== NAME).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope) || e.request.url.includes('supersap.js')) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
