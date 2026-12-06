/*
 * Service worker simples: sempre busca a versão nova na internet
 * e só usa a cópia guardada quando o aparelho está sem conexão.
 */
var CACHE = "rota10-v1";

self.addEventListener("install", function () { self.skipWaiting(); });

self.addEventListener("activate", function (ev) {
  ev.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(nomes.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (ev) {
  var req = ev.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  ev.respondWith(
    fetch(req).then(function (resp) {
      if (resp.ok) {
        var copia = resp.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copia); });
      }
      return resp;
    }).catch(function () {
      return caches.match(req).then(function (r) { return r || caches.match("/"); });
    })
  );
});
