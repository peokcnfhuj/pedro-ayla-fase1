// Pedro & Ayla (Kimi v6) — service worker seguro:
// HTML sempre da rede primeiro (jogo atualizado), cache so como
// reserva offline; icones/manifest em cache. Nunca quebra o jogo.
const CACHE = 'pedro-ayla-kimi-v6-1';
const CORE = ['kimi-manifest.json', 'kimi-icon-192.png',
              'kimi-icon-512.png', 'kimi-icon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(CORE).catch(() => {}))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE)
      .map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    // rede primeiro no HTML; cache so se estiver offline
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req)
      .then(r => r || caches.match('kimi.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
    return res;
  })));
});
