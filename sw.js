// Corario funciona sin internet: guarda la app y el catálogo en el teléfono.
// Al publicar cambios, sube el número de VERSION para que los teléfonos descarguen lo nuevo.
const VERSION = "corario-1.0.0";
const ARCHIVOS = [
  "./", "index.html", "app.css", "app.js", "catalogo.json", "manifest.webmanifest",
  "iconos/apple-touch-icon.png", "iconos/icono-192.png", "iconos/icono-512.png", "iconos/icono-maskable-512.png",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero lo guardado (rápido y sin internet); si hay internet, se actualiza en segundo plano.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const guardado = await cache.match(req, { ignoreSearch: true });
    const red = fetch(req).then(r => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => guardado);
    return guardado || red;
  }));
});
