/* Service worker: utamakan versi terbaru saat online, tetap jalan offline. */
var CACHE = 'website-rt-v3';
var BERKAS = [
  './',
  './index.html',
  './tema.css',
  './tema.js',
  './style.css',
  './data.js',
  './app.js',
  './manifest.webmanifest',
  './ikon.svg',
  './img/logo.svg',
  './img/hero-lingkungan.svg',
  './img/pengurus-1.svg',
  './img/pengurus-2.svg',
  './img/pengurus-3.svg',
  './img/pengurus-4.svg',
  './img/galeri-1.svg',
  './img/galeri-2.svg',
  './img/galeri-3.svg',
  './img/galeri-4.svg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(BERKAS).catch(function () {
        return Promise.all(BERKAS.map(function (u) {
          return fetch(u).then(function (res) {
            if (res.ok) return c.put(u, res);
          }).catch(function () {});
        }));
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(
        ks.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res && res.ok) {
        var salin = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, salin); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (r) {
        return r || caches.match('./index.html');
      });
    })
  );
});

self.addEventListener('push', function (e) {
  var data = { title: 'Pengumuman RT 03 / RW 02', body: 'Ada kabar terbaru untuk warga.', url: './#pengumuman' };
  if (e.data) {
    try {
      var parsed = e.data.json();
      data = Object.assign(data, parsed);
    } catch (err) {
      data.body = e.data.text() || data.body;
    }
  }
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: './ikon.svg',
      badge: './ikon.svg',
      data: { url: data.url || './#pengumuman' }
    })
  );
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var targetUrl = (e.notification.data && e.notification.data.url) || './#pengumuman';
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) {
          list[i].navigate(targetUrl);
          return list[i].focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
