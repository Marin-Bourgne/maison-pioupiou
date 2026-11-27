// Maison Pioupiou : garde une copie des fichiers de l'app pour pouvoir l'ouvrir sans réseau.
// Toujours la version en ligne d'abord : une mise à jour déposée sur GitHub arrive dès qu'il y a du réseau.
// Les données (Google Sheet) ne passent jamais par ici.
const CACHE = 'budget-foyer-app';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const page = await caches.match(new URL('./', self.registration.scope).href);
        if (page) return page;
      }
      throw err;
    }
  })());
});
