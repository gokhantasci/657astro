const CACHE_NAME = '657-pwa-v3';

function coreUrlsForHost(host) {
  if (host.startsWith('onparmak.')) {
    return ['/', '/sinav/', '/hiz-testi/', '/dersler/', '/onparmak-manifest.webmanifest'];
  }
  if (host.startsWith('gys.')) {
    return ['/', '/sinavlar/', '/konular/', '/mulakat/', '/gys-manifest.webmanifest'];
  }
  return ['/', '/manifest.webmanifest'];
}

self.addEventListener('install', (event) => {
  const urls = coreUrlsForHost(self.location.hostname || '');
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(urls).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('657-pwa-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Belge işleyen beta araç: servis çalışanı isteklerine dokunmaz, önbelleğe almaz.
  if (url.pathname.startsWith('/adli-sicil-tekerrur/')) return;
  if (url.pathname.startsWith('/_657-servis/') || url.pathname.startsWith('/api/') || url.pathname.startsWith('/modeller/')) {
    return;
  }
  if (url.pathname === '/veri/gys-etkin-surum.json') {
    event.respondWith(fetch(req, { cache: 'no-store' }).catch(() => new Response(null, { status: 503 })));
    return;
  }

  // 1) Değişmez derleme dosyaları (/_astro/ CSS, JS, WOFF2 fontlar): Cache-First (en hızlı tekrar açılış)
  if (url.pathname.startsWith('/_astro/')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // GYS içeriğini çevrimiçiyken doğrula. Çevrimdışı yedek, yalnız aynı sürümün URL'sine aittir.
  if (url.pathname.startsWith('/veri/gys-') || url.pathname.startsWith('/dosyalar/gys-')) {
    event.respondWith(fetch(req, { cache: 'no-cache' }).then(async (res) => {
      const cache = await caches.open(CACHE_NAME);
      if (res.ok && url.searchParams.has('v')) await cache.put(req, res.clone()).catch(() => {});
      if (res.status === 404 || res.status === 410) await cache.delete(req);
      return res;
    }).catch(async () => (await caches.match(req)) ?? new Response(null, { status: 503 })));
    return;
  }

  // 2) Diğer veri dosyaları: önce önbellek, ardından arka planda güncelleme.
  if (url.pathname.startsWith('/veri/')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const ag = fetch(req)
          .then((res) => {
            if (res.ok) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || ag;
      })
    );
    return;
  }

  // 3) HTML sayfaları ve diğer istekler: Network-First + çevrimdışı önbellek yedeği
  const gysAna = req.mode === 'navigate' && (
    (self.location.hostname.startsWith('gys.') && url.pathname === '/') || url.pathname === '/gys-app/'
  );
  const gysSoru = req.mode === 'navigate' && (
    (self.location.hostname.startsWith('gys.') && url.pathname.startsWith('/soru/')) ||
    url.pathname.startsWith('/gys-app/soru/')
  );
  event.respondWith(
    fetch(req, gysSoru || gysAna ? { cache: 'no-cache' } : undefined).then(async (res) => {
      if (gysSoru && (res.status === 404 || res.status === 410)) {
        await caches.open(CACHE_NAME)
          .then((cache) => cache.delete(req, { ignoreSearch: true }))
          .catch(() => {});
      }
      if (res.ok && req.mode === 'navigate') {
        const clone = res.clone();
        const kaydet = caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        if (gysSoru || gysAna) {
          await kaydet;
        }
      }
      return res;
    }, () => caches.match(req).then((cached) => cached
      // Ana sayfa yalnız sayfa açılışının yedeğidir. Engellenen bir betiğe HTML
      // verilince tarayıcı onu çalıştırmaya kalkıp "Unexpected token '<'" veriyordu.
      || (req.mode === 'navigate'
        ? caches.match(req, { ignoreSearch: true }).then((sayfa) => sayfa || caches.match('/'))
        : Response.error())))
  );
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { title: '657.com.tr Duyuru', body: event.data ? event.data.text() : '' };
  }
  const title = String(payload.title || '657.com.tr Duyuru').slice(0, 100);
  const url = String(payload.url || 'https://657.com.tr/#kurum-duyurulari');
  const options = {
    body: String(payload.body || 'Yeni bir kamu duyurusu yayımlandı.').slice(0, 220),
    icon: payload.icon || '/favicon.svg',
    badge: payload.badge || '/favicon.svg',
    tag: payload.tag || '657-duyuru',
    renotify: false,
    data: { url },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/#kurum-duyurulari';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      for (const client of clientsArr) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client) {
            return client.navigate(targetUrl).then((c) => (c || client).focus()).catch(() => client.focus());
          }
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});
