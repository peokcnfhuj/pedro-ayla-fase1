/* Pedro & Ayla — Nossa História · service worker do jogo (PWA)
   Cache offline do jogo inteiro (pixel.html é HTML único com as imagens
   embutidas): rede primeiro na página (versão nova entra na hora),
   cache como reserva sem internet; ícones/manifest cache primeiro. */
const CACHE = 'pedro-ayla-jogo-v1';
const ARQUIVOS = [
  './pixel.html',
  './jogo-manifest.json',
  './jogo-icon-192.png',
  './jogo-icon-512.png',
  './jogo-icon-maskable-512.png',
  './jogo-icon-180.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const ehPagina = e.request.mode === 'navigate' || url.pathname.endsWith('pixel.html');
  if (ehPagina) {
    e.respondWith(fetch(e.request)
      .then(r => { const copia = r.clone();
        caches.open(CACHE).then(c => c.put('./pixel.html', copia)); return r; })
      .catch(() => caches.match('./pixel.html')));
  } else if (/jogo-(manifest\.json|icon-.*\.png)$/.test(url.pathname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(resp => {
      const copia = resp.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia)); return resp;
    })));
  }
});
