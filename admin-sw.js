/* R•CODE CMS — service worker (hanya untuk /admin.html)
   - Network-first: perubahan admin selalu terambil jika online, cache hanya cadangan.
   - Hanya permintaan same-origin. API (workers.dev) dan Google Fonts TIDAK disentuh/di-cache. */
const VERSION = 'rcode-admin-v1';
const SHELL = [
  'admin.html',
  'admin.webmanifest',
  'favicon.svg',
  'assets/rcode-tokens.css',
  'assets/admin-cms.css?v=3',
  'assets/admin-neu.css?v=1',
  'assets/admin-neu.js?v=1',
  'assets/admin-cms.js?v=4',
  'assets/admin-pwa.js?v=1',
  'assets/admin-icons/admin-192.png',
  'assets/admin-icons/admin-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('rcode-admin-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: req.mode === 'navigate' });
        if (hit) return hit;
        if (req.mode === 'navigate') {
          const shell = await caches.match('admin.html');
          if (shell) return shell;
        }
        return Response.error();
      })
  );
});
