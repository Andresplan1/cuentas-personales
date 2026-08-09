/**
 * Service worker mínimo.
 * Chrome exige uno con manejador de fetch para ofrecer "Instalar app".
 * No cachea la app en sí (vive en Apps Script y siempre debe ir a la red):
 * solo el cascarón y los íconos.
 */
const CACHE = 'mis-cuentas-v1';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest',
                  './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Todo lo que no sea de este origen (o sea, la app de Apps Script) va directo a la red
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
