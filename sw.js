// Simulador CNAI – funcionamento sem internet (v2.38)
// Página: rede primeiro, sem usar a cópia do navegador (sempre confere a versão nova no servidor) e, sem internet, a cópia guardada. Demais arquivos do site: cópia guardada primeiro.
const CACHE = 'simcnai-v2.38';
const ARQ = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html')) {
    e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => { const c = res.clone(); caches.open(CACHE).then(ca => ca.put('index.html', c)); return res; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
