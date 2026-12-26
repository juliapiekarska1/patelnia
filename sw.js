/* Patelnia: opcjonalny start bez internetu. Wrzuć ten plik obok index.html. */
const CACHE = 'patelnia-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request('./', { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  // Najpierw sieć (świeża wersja), a bez zasięgu lub po 3 s kopia z telefonu
  const net = fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put('./', copy))); }
    return r;
  });
  const cached = () => caches.match('./');
  const slow = new Promise(res => setTimeout(async () => { const c = await cached(); if (c) res(c); }, 3000));
  e.respondWith(Promise.race([net, slow]).catch(async () => (await cached()) || Response.error()));
});
