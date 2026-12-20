const CACHE = 'poketku-v4';
const OCR = 'poketku-ocr';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'i18n.js', 'receipt.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

/* Terima jawapan hanya jika benar-benar fail app. Halaman kata laluan, 404 atau
   halaman ralat hos tidak boleh masuk cache dan menggantikan app yang betul. */
async function looksRight(isHtml, res) {
  if (!res.ok || res.redirected) return false;
  const type = res.headers.get('content-type') || '';
  if (!isHtml) return !type.includes('text/html');
  return type.includes('text/html') && (await res.clone().text()).includes('id="view"');
}
const wantsHtml = req => req.mode === 'navigate' || req.destination === 'document';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const file of FILES) {
      const req = new Request(file, { cache: 'reload' });
      const res = await fetch(req);
      if (!(await looksRight(file === './' || file.endsWith('.html'), res))) throw new Error('Fail tidak sah: ' + file);
      await cache.put(req, res);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('poketku-') && k !== CACHE && k !== OCR).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  /* Pembaca resit: fail ada nombor versi, jadi cache dahulu */
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open(OCR).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) c.put(e.request, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  /* App: buka terus dari cache (laju, dan jalan tanpa internet), kemas kini di belakang tabir */
  e.respondWith((async () => {
    const hit = await caches.match(e.request, { ignoreSearch: true });
    const html = wantsHtml(e.request);
    const refresh = fetch(e.request).then(async res => {
      if (await looksRight(html, res.clone())) (await caches.open(CACHE)).put(e.request, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(refresh); return hit; }
    return (await refresh) || caches.match('index.html');
  })());
});
