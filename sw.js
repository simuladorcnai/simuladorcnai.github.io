// Simulador CNAI – funcionamento sem internet e carregamento rápido (v2.92)
// Página: rede primeiro, sem a cópia do navegador (sempre confere a versão nova) e, sem internet, a cópia guardada.
// Código (app-X.js, com a versão no nome): cópia guardada primeiro; versões antigas são apagadas.
// Desde a v2.70, banco (dados-HASH.json, com um resumo do conteúdo no nome): guardado à parte e mantido entre versões;
// só é baixado de novo quando as questões mudam. O build.py escreve o nome atual em DADOS.
const VER = '2.92';
const CACHE = 'simcnai-v' + VER, CACHE_D = 'simcnai-dados';
const DADOS = 'dados-666840f19fc8.json';
const ARQ = ['./', 'index.html', 'app-' + VER + '.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(Promise.all([
  caches.open(CACHE).then(c => c.addAll(ARQ.map(u => new Request(u, {cache: 'reload'})))),  // (v2.92) sem o cache HTTP de 10 min: senão a página guardada podia ser de outra versão
  caches.open(CACHE_D).then(c => c.match(DADOS).then(m => m || c.add(new Request(DADOS, {cache: 'reload'}))))
]).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(Promise.all([
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CACHE_D).map(k => caches.delete(k)))),
  caches.open(CACHE_D).then(c => c.keys().then(rs => Promise.all(rs.filter(r => !r.url.endsWith('/' + DADOS)).map(r => c.delete(r)))))
]).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html')) {
    // (v2.92) só guarda a página se for desta versão (a página nova chega antes do sw novo; guardá-la quebraria o uso sem internet)
    e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => { const c = res.clone(); if (res.ok) c.text().then(t => { if (t.includes("V='" + VER + "'")) caches.open(CACHE).then(ca => ca.put('index.html', new Response(t, {headers: {'Content-Type': 'text/html; charset=utf-8'}}))); }); return res; }).catch(() => caches.match('index.html').then(m => m || caches.match('./'))));
    return;
  }
  const dados = /\/dados-[\w.]+\.json$/.test(u.pathname);
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(m => m || fetch(r).then(res => {
    if (res.ok && (dados || /\/app-[\d.]+\.js$/.test(u.pathname))) { const c = res.clone(); caches.open(dados ? CACHE_D : CACHE).then(ca => ca.put(r, c)); }
    return res; })));
});
