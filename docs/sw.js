// İnternetsiz açılma. Önce ağ denenir ki yeni sürüm hemen gelsin; ağ yoksa ya da 4 saniyede yanıt vermezse saklanan kopya açılır.
const AD = 'tutam-tutam-10', ILK = ['./', './manifest.webmanifest', './simge.svg', './simge-192.png', './simge-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(ILK)).then(() => self.skipWaiting())));
// Aynı adresteki öteki projelerin önbelleğine dokunma: yalnız bu oyunun eski sürümleri silinir
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(a => a.startsWith('tutam-tutam-') && a !== AD).map(a => caches.delete(a)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(AD), eski = await c.match(e.request, { ignoreSearch: true });
    const ag = fetch(e.request).then(y => { if (y.ok) c.put(e.request, y.clone()); return y; });
    if (!eski) return ag;
    return Promise.race([ag.catch(() => eski), new Promise(r => setTimeout(r, 4000, eski))]).then(y => y.ok ? y : eski);
  })());
});
