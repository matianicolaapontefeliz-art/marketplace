// GROW Marketplace. Este archivo es de esta app sola: no toca nada de GROW, que tiene el suyo en /nova/.
// Al publicar, subir VERSION aquí y en app.js. La versión nueva espera a que la persona toque «Actualizar».
//   - La página (código, letras, dibujos) sale de lo guardado, siempre completa y de una misma versión.
//   - Las fotos públicas de los negocios se guardan: su dirección cambia cuando cambia la foto.
//   - Precios, pedidos, citas y cuentas no pasan por aquí: van directo al servidor.
const VERSION = '1.0.0', CACHE = 'grow-marketplace-' + VERSION, FOTOS = 'grow-marketplace-fotos', DATOS = 'grow-marketplace-datos', MAX_FOTOS = 150;
const SERVIDOR = location.host === '127.0.0.1:8766' ? 'http://127.0.0.1:8799' : 'https://empanadas-whatsapp.whatsapp-servidor.workers.dev';
const INICIO = self.registration.scope;
const BASE = ['./', 'estilo.css', 'app.js', 'temporada.js', 'referencia.js', 'bienvenida.js', 'manifest.json', 'fuentes/nunito-latin.woff2', 'img/negocio.svg', 'iconos/icono.svg', 'iconos/marketplace-192.png',
  ...['comida', 'colmado', 'ferreteria', 'barberia', 'salon', 'spa', 'salud', 'tienda', 'tecnologia', 'taller', 'hogar', 'otro', 'bebidas', 'mascotas'].map(c => `ilus/${c}.svg`),
  ...['comida', 'mercados', 'bebidas', 'farmacias', 'tiendas', 'ferreterias', 'salones', 'mascotas'].map(c => `img/${c}.webp`)];

/* Si un solo archivo falla, la versión nueva no se instala y sigue la que había: nunca queda a medias.
   El ?v= evita que una copia intermedia entregue un archivo de la versión anterior */
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASE.map(async a => {
  const r = await fetch(new Request(a + '?v=' + VERSION, { cache: 'reload' })); if (!r.ok) throw new Error(a + ' ' + r.status); await c.put(a, r);
})))));
self.addEventListener('message', e => { if (e.data === 'actualizar') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('grow-marketplace-') && ![CACHE, FOTOS, DATOS].includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  if (u.origin === SERVIDOR) { if (u.pathname === '/market/foto') e.respondWith(foto(e, q)); return; }
  if (!q.url.startsWith(INICIO)) return;
  if (q.mode === 'navigate') { if (/^(index\.html)?$/.test(u.pathname.slice(new URL(INICIO).pathname.length))) e.respondWith(guardado('./').then(r => r || fetch(q))); return; }
  e.respondWith((async () => {
    const r = await guardado(q); if (r) return r; const n = await fetch(q);
    if (n.ok && n.type === 'basic') { const c = n.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(q, c))); } return n;
  })());
});
const guardado = q => caches.open(CACHE).then(c => c.match(q, { ignoreSearch: true }));
/* Solo /market/foto, que es público. La foto de un encargo es privada, va por otra dirección y nunca se guarda */
async function foto(e, q) {
  const c = await caches.open(FOTOS), ya = await c.match(q.url); if (ya) return ya;
  const r = await fetch(q.url, { mode: 'cors', credentials: 'omit' });
  if (r.ok) { const x = r.clone(); e.waitUntil((async () => { await c.put(q.url, x); const k = await c.keys(); for (const v of k.slice(0, Math.max(0, k.length - MAX_FOTOS))) await c.delete(v); })()); }
  return r;
}

/* Avisos de pedidos y citas: llegan aunque la app esté cerrada */
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil((async () => {
    (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(c => c.url.startsWith(INICIO)).forEach(c => c.postMessage({ tipo: 'cambio' }));
    await self.registration.showNotification(m.title || 'Tu pedido cambió', { body: m.body || '', tag: m.tag || 'mk', renotify: true, lang: 'es', icon: 'iconos/marketplace-192.png', badge: 'iconos/insignia-96.png', data: { url: m.url || './#/pedidos' } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); let u; try { u = new URL((e.notification.data || {}).url || './', INICIO); } catch (x) {} if (!u || !u.href.startsWith(INICIO)) u = new URL(INICIO);
  e.waitUntil((async () => { const c = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(x => x.url.startsWith(INICIO)); if (c) { await c.focus(); c.postMessage({ tipo: 'abrir', hash: u.hash }); } else await self.clients.openWindow(u.href); })());
});
