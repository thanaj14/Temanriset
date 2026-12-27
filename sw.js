// Supaya temanriset tetap bisa dibuka tanpa internet. Versi terbaru selalu didahulukan.
const KOTAK = 'temanriset-1';
const FILE = ['./', 'config.js', 'pptx.js', 'pdf.js', 'pdf-worker.js', 'manifest.webmanifest', 'ikon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KOTAK).then(c => Promise.all(FILE.map(f => c.add(f).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KOTAK).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(KOTAK), lama = () => c.match(e.request, { ignoreSearch: true });
    const jaringan = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    jaringan.catch(() => {});
    const tunggu = new Promise(ya => setTimeout(ya, 4000)).then(lama);
    try { return await Promise.race([jaringan, tunggu.then(x => x || jaringan)]); } catch (g) { return (await lama()) || Response.error(); }
  })());
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./'))); });
