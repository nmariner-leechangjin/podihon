/* 포디의 영어 퀘스트 · 서비스 워커 (오프라인에서도 열리게) */
var CACHE = 'podi-quest-v1';
var ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './weeks/index.js',
  './weeks/week1.js',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/stage1.jpg',
  './assets/stage2.jpg',
  './assets/stage3.jpg',
  './assets/stage4.jpg',
  './assets/stage5.jpg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () { });
        return res;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
