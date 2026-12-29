const CACHE = 'poketku-v20';
const OCR = 'poketku-ocr';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'i18n.js', 'receipt.js', 'banks.js', 'budget.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

const LOGOS = ['aeonbank', 'aeonwallet', 'affin', 'agrobank', 'alliance', 'alrajhi', 'ambank', 'bankislam', 'bankrakyat', 'bigpay', 'boost', 'boostbank', 'bsn', 'cimb', 'grabpay', 'gxbank', 'hlb', 'hsbc', 'kaf', 'kfh', 'mae', 'maybank', 'mbsb', 'muamalat', 'ocbc', 'publicbank', 'rhb', 'ryt', 'setel', 'shopeepay', 'stanchart', 'tng', 'uob', 'aham', 'asnb', 'bursa', 'hata', 'kdi', 'kinetic', 'kwsp', 'luno', 'moomoo', 'mplus', 'mxglobal', 'mytheo', 'principal', 'publicgold', 'publicmutual', 'rakuten', 'sinegy', 'sspn', 'stashaway', 'th', 'versa', 'wahed', 'webull'];

/* Terima jawapan hanya jika benar-benar fail app. Halaman kata laluan, 404 atau
   halaman ralat hos tidak boleh masuk cache dan menggantikan app yang betul. */
async function looksRight(isHtml, res) {
  if (!res.ok || res.redirected) return false;
  const type = res.headers.get('content-type') || '';
  if (!isHtml) return !type.includes('text/html');
  return type.includes('text/html') && (await res.clone().text()).includes('id="view"');
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const file of FILES) {
      const req = new Request(file, { cache: 'reload' });
      const res = await fetch(req);
      if (!(await looksRight(file === './' || file.endsWith('.html'), res))) throw new Error('Fail tidak sah: ' + file);
      await cache.put(req, res);
    }
    /* Logo bank: simpan untuk guna tanpa internet. Gagal satu logo tidak menggagalkan pemasangan. */
    await Promise.all(LOGOS.map(id => cache.add(new Request(`logos/${id}.jpg`, { cache: 'reload' })).catch(() => {})));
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
  if (url.hostname === 'cdn.jsdelivr.net' && !url.pathname.includes('currency-api')) {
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

  /* App: satu set fail bagi setiap versi, terus dari cache (laju dan jalan tanpa internet).
     Kemas kini sampai bila sw.js berubah dan CACHE dinaikkan; fail tidak dikemas kini satu-satu
     supaya versi lama dan baru tidak bercampur. */
  e.respondWith((async () => {
    const hit = await caches.match(e.request, { ignoreSearch: true, cacheName: CACHE });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch (err) { return (await caches.match('index.html', { cacheName: CACHE })) || Response.error(); }
  })());
});
