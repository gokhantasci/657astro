// v2 (02.12.2026): GYS V6 için veri dosyaları da çevrimdışı kopyalanır. Eski önbellek etkinleşmede silinir.
const CACHE_NAME = '657-pwa-v2';
const CORE_URLS = ['/', '/on-parmak/', '/on-parmak/dersler/', '/manifest.webmanifest'];
// Ağ öncelikli: çevrim içiyken her zaman güncel sürüm alınır; kopya yalnız bağlantı yokken kullanılır.
// Uygulama çevrimdışıyken mevzuatın güncel olmayabileceğini ayrıca bildirir (gys.ts → data-gys-cevrimdisi).
const KOPYALANAN = (yol) => yol.startsWith('/_astro/') || yol.startsWith('/veri/gys-') || yol.startsWith('/dosyalar/gys-') || /\/(gys-ikon-\d+\.png|favicon\.svg|gys-manifest\.webmanifest)$/.test(yol);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && !k.startsWith('webllm/')).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/_657-servis/') || url.pathname.startsWith('/api/') || url.pathname.startsWith('/modeller/')) {
    return;
  }
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && (req.mode === 'navigate' || KOPYALANAN(url.pathname))) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('/')))
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/kesinlesme/#hatirlatmalar';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      for (const client of clientsArr) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});
