/* เปลี่ยนเลขเวอร์ชันนี้ทุกครั้งที่อัปไฟล์ใหม่ เพื่อให้เครื่องผู้ใช้รู้ว่ามีอัปเดต */
var VERSION = "1.6.3";
var CACHE = "homework-" + VERSION;
var FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "extras.js", "extras-push.js", "extras2.js", "extras3.js", "extras4.js", "timetable.js", "extras5.js", "extras6.js", "extras7.js"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (e) {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

/* ออนไลน์: ดึงจากเน็ตก่อนเพื่อให้ได้ไฟล์ล่าสุด / ออฟไลน์: ใช้ของที่แคชไว้ */
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (r) { return r || caches.match("index.html"); });
    })
  );
});
