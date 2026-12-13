// Simulador CNAI – funcionamento sem internet e carregamento rápido (v2.69)
// Página: rede primeiro, sem a cópia do navegador (sempre confere a versão nova) e, sem internet, a cópia guardada.
// Banco e código (dados-X.json e app-X.js, com a versão no nome): cópia guardada primeiro; versões antigas são apagadas.
const VER = '2.69';
const CACHE = 'simcnai-v' + VER;
const ARQ = ['./', 'index.html', 'dados-' + VER + '.json', 'app-' + VER + '.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html')) {
    e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => { const c = res.clone(); caches.open(CACHE).then(ca => ca.put('index.html', c)); return res; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(m => m || fetch(r).then(res => { if (res.ok && /\/(dados|app)-[\d.]+\.(json|js)$/.test(u.pathname)) { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(r, c)); } return res; })));
});
