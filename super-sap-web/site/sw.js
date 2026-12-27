// The site no longer works without a network. Whoever visited it before has the old copy: this removes it.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((n) => n.startsWith('supersap-')).map((n) => caches.delete(n)))).then(() => self.registration.unregister())));
