/* Resumão ABDI: funciona sem internet. Troque VER a cada publicação para forçar atualização. */
const VER = 'abdi-v16';
const CORE = ['./', './index.html', './prova.html', './codigo.html', './motor.js', './aulas.js', './motor_sql.js', './aulas_bd.js', './aulas_rs.js', './aulas_es.js', './aulas_api.js', './aulas_rec.js', './aulas_java.js', './aulas_web.js', './sim.json', './flash.json', './prova.json', './mapas.js', './revisao.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-180.png'];
const PDF = 'abdi-pdf-v2';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER && k !== PDF).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data && e.data.tipo === 'pdfs') {
    const urls = e.data.urls;
    e.waitUntil(caches.open(PDF).then(async c => {
      let n = 0;
      for (const u of urls) {
        try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); } n++; } catch (err) {}
        const cl = await self.clients.matchAll(); cl.forEach(x => x.postMessage({ tipo: 'pdfs', n, total: urls.length }));
      }
    }));
  }
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // PDFs: do cache se houver; senão da rede e guarda
  if (url.pathname.endsWith('.pdf')) {
    e.respondWith(caches.open(PDF).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const r = await fetch(req); if (r.ok && !req.headers.get('range')) c.put(req, r.clone()); return r;
    }));
    return;
  }
  // Fontes do Google: cache primeiro
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(VER).then(async c => (await c.match(req)) || fetch(req).then(r => { c.put(req, r.clone()); return r; })));
    return;
  }
  if (url.origin !== location.origin) return;
  // Resto: rede primeiro (pega atualização), cai para o cache sem internet
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
