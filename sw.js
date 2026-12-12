/* قشرة التطبيق بس: الصفحة والأيقونات. الملف المشفر data.enc مش بيتخزن هنا خالص. */
const CACHE = "certs-shell-v1";
const SHELL = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  const req = e.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* البيانات المشفرة دايمًا من الشبكة — ممنوع تتخزن في الكاش */
  if (url.pathname.endsWith("data.enc")) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(function () { return caches.match("./index.html"); }));
    return;
  }
  const hit = SHELL.some(function (p) { return p !== "./" && url.pathname.endsWith(p.replace("./", "")); });
  if (hit) {
    e.respondWith(caches.match(req).then(function (r) { return r || fetch(req); }));
  }
});
