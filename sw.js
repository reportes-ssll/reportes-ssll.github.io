// Guarda la app (no los datos) para que abra rápido y sin señal. Sube VERSION al publicar cambios.
const VERSION = 'reportes-ssll-v1';
const ARCHIVOS = ['./', 'index.html', 'config.js', 'msal-browser.min.js', 'manifest.webmanifest', 'logo-arauco.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Graph y login van directo a la red
  // Primero la red (para recibir cambios); si no hay señal, la copia guardada
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok && !u.search) { const c = r.clone(); caches.open(VERSION).then((ca) => ca.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});