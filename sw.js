var CACHE = 'ad-screen-v1';
var FILES = ['./', 'index.html', 'style.css', 'app.js', 'ads.json', 'images/morning.jpg', 'images/pancakes.jpg', 'images/shakshuka.jpg', 'images/lunch.jpg', 'images/burger.jpg', 'images/pasta.jpg', 'images/evening.jpg', 'images/dessert.jpg', 'images/pizza.jpg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  e.respondWith(fetch(e.request).then(function (r) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r; }).catch(function () { return caches.match(e.request); }));
});
