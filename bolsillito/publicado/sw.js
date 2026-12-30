const C = 'bolsillito-v130';
const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
const CORE = ['/', '/offline.js?v=130', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/fonts/fuentes.css?v=1', CDN].concat([0, 1, 2, 3, 4, 5].map(i => '/p' + i + '.bin?v=130'), ['nunito', 'quicksand', 'fredoka', 'comfortaa', 'baloo2', 'pixelify', 'caveat', 'dmmono400', 'dmmono500', 'gaegu400', 'gaegu700', 'patrickhand', 'itim'].map(n => '/fonts/' + n + '.woff'));
const CORE_EXT = ['/fonts/fuentes.css?v=1', CDN].concat(['nunito', 'quicksand', 'fredoka', 'comfortaa', 'baloo2', 'pixelify', 'caveat', 'dmmono400', 'dmmono500', 'gaegu400', 'gaegu700', 'patrickhand', 'itim'].map(n => '/fonts/' + n + '.woff'));
const CORE_MAIN = CORE.filter(u => !CORE_EXT.includes(u));
// lo esencial se guarda todo junto; lo demás (letras, supabase) se guarda por separado y, si falla, no tumba la actualización
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE_MAIN).then(() => Promise.allSettled(CORE_EXT.map(u => c.add(u))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== 'bolsi-compartido').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  // Compartir a Bolsillito: guarda lo compartido (texto o captura) y abre la app para anotarlo
  if (e.request.method === 'POST' && new URL(e.request.url).pathname === '/compartir') {
    e.respondWith((async () => {
      try {
        const f = await e.request.formData(); const c = await caches.open('bolsi-compartido');
        await c.put('/__compartido.json', new Response(JSON.stringify({ title: f.get('title') || '', text: f.get('text') || '', url: f.get('url') || '' }), { headers: { 'content-type': 'application/json' } }));
        const img = f.get('img'); if (img && img.size) await c.put('/__compartido.img', new Response(img, { headers: { 'content-type': img.type || 'image/png' } })); else await c.delete('/__compartido.img');
      } catch (er) {}
      return Response.redirect('/?compartido=1', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (/^(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)) {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })));
    return;
  }
  if (u.origin !== location.origin) return;
  if (/^\/(descargar|\.well-known\/)/.test(u.pathname)) return;
  // El código (p*.bin) sale del celular al instante y se actualiza por detrás: la app abre rápido.
  if (/\/p\d\.bin$/.test(u.pathname)) { e.respondWith((async () => { const cache = await caches.open(C); const hit = await cache.match(e.request); const net = fetch(e.request).then(r => { if (r.ok) { if (hit && (hit.headers.get('etag') !== r.headers.get('etag') || hit.headers.get('content-length') !== r.headers.get('content-length'))) self.clients.matchAll({ type: 'window' }).then(ws => ws.forEach(w => w.postMessage({ nueva: 1 }))); cache.put(e.request, r.clone()); } return r; }); if (hit) { net.catch(() => {}); return hit; } return net; })()); return; }
  // Internet primero, pero si tarda más de 3 s (o no hay) se abre lo guardado en el celular.
  const key = e.request.mode === 'navigate' ? '/' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(C);
    const cached = await cache.match(key);
    const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); cache.put(key, cp); } return r; });
    if (!cached) return net.catch(() => caches.match('/'));
    net.catch(() => {});
    const r = await Promise.race([net.catch(() => null), new Promise(res => setTimeout(() => res(null), 1200))]);
    return r || cached;
  })());
});
// Avisos: el diario para anotar y los recordatorios (pago de tarjeta, suscripciones, cositas…)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (er) { d = { body: e.data ? e.data.text() : '' }; }
  const rem = d.rem || null;
  const opts = rem
    ? { body: d.body || '', icon: '/icon-192.png', badge: '/badge.png', tag: d.tag || ('rem-' + rem.id), renotify: true, requireInteraction: true, vibrate: [400, 200, 400, 200, 600], data: { url: d.url || '/', rem } }
    : { body: d.body || '¿Anotamos lo de hoy?', icon: '/icon-192.png', badge: '/badge.png', tag: d.tag || 'bolsillito-recordatorio', renotify: !!d.tag, vibrate: d.tag ? [200, 100, 200] : undefined, data: { url: d.url || '/' } };
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'Bolsillito', opts);
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {}; const url = data.url || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => 'focus' in c);
    if (w) {
      if (data.rem && 'navigate' in w) return w.navigate(url).then(c => c && c.focus()).catch(() => w.focus());
      if (url !== '/') w.postMessage({ abrir: url }); // avisos de amigas: la app abierta va directo a la cajita o a Visitas
      return w.focus();
    }
    return self.clients.openWindow(url);
  }));
});
