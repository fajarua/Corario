// Corario funciona sin internet: guarda la app y el catálogo en el teléfono.
// Al publicar cambios, sube el número de VERSION para que los teléfonos descarguen lo nuevo.
const VERSION = "corario-1.11.0";
const ARCHIVOS = [
  "./", "index.html", "app.css", "app.js", "catalogo.json", "manifest.webmanifest",
  "apple-touch-icon.png", "icono-192.png", "icono-512.png", "icono-maskable-512.png",
];

self.addEventListener("install", e => {
  // cache: "reload" pide los archivos frescos a GitHub (si no, podría guardar copias viejas de hasta 10 minutos).
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero lo guardado (rápido y sin internet); si hay internet, se actualiza en segundo plano.
self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  // La base de la nube siempre se pide fresca a GitHub (no se guarda copia).
  if (url.pathname.endsWith("/corario-base.json")) return;
  // La página de descarga: siempre la última de GitHub (pregunta si cambió, sin usar copias viejas);
  // solo sin internet se usa la copia del navegador.
  if (url.pathname.endsWith("/descargar.html")) {
    e.respondWith(fetch(url.href, { cache: "no-cache" }).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async cache => {
    const guardado = await cache.match(req, { ignoreSearch: true });
    const red = fetch(req).then(r => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => guardado);
    return guardado || red;
  }));
});
