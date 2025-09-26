const CACHE_NAME = 'notepad-static-v2';
const OFFLINE_URL = '/offline.html';
const PRECACHE = [
  '/',
  '/index.html',
  '/offline.html',
  '/src/styles/styles.css',
  '/src/js/app-core.js',
  '/src/js/app-ui.js',
  '/src/components/modal.html'
];

//Install
self.addEventListener('install', event => {
  console.log('[SW] install');
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const failures = [];
    for (const url of PRECACHE) {
      try {
        const r = await fetch(url, { cache: 'no-store' });
        if (r && r.ok) await cache.put(url, r.clone());
        else failures.push({ url, status: r ? r.status : 'no-response' });
      } catch (e) {
        failures.push({ url, error: e.message || String(e) });
      }
    }
    if (failures.length) console.warn('[SW] precache failed for:', failures);
    else console.log('[SW] precache complete');
    await self.skipWaiting();
  })());
});

//activate
self.addEventListener('activate', event => {
  console.log('[SW] activate');
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

//Fetch
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const req = event.request;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const net = await fetch(req);
        if (net && net.status === 200) {
          try {
            const copy = net.clone();
            const cache = await caches.open(CACHE_NAME);
            await cache.put('/index.html', copy);
          } catch (e) { console.warn('[SW] cache index failed', e); }
        }
        return net;
      } catch (e) {
        const cached = await caches.match('/index.html');
        return cached || caches.match(OFFLINE_URL);
      }
    })());
    return;
  }

  //assets
  event.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached) return cached;
    try {
      const net = await fetch(req);
      if (net && net.status === 200) {
        try {
          const copy = net.clone();
          const cache = await caches.open(CACHE_NAME);
          await cache.put(req, copy);
        } catch (e) { console.warn('[SW] cache.put failed for', req.url, e); }
      }
      return net;
    } catch (e) {
      return caches.match(OFFLINE_URL);
    }
  })());
});
