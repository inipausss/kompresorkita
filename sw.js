// Naikkan versi (kc-v1 -> kc-v2) kalau isi lib/*.txt berubah, supaya cache lama dibuang.
const C = 'kc-v1';

addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.json', 'icon-192.png'])).then(() => skipWaiting()));
});

addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim()));
});

addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // model/ sudah disimpan di IndexedDB oleh aplikasi; jangan digandakan di cache
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/model/')) return;
  const save = res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; };
  if (r.mode === 'navigate') {
    // halaman: coba internet dulu supaya update langsung terlihat, cache kalau offline
    e.respondWith(fetch(r).then(save).catch(() => caches.match(r).then(m => m || caches.match('./'))));
  } else {
    // lib/*.txt, ikon, dll: cache dulu, diunduh sekali saja
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(save)));
  }
});
