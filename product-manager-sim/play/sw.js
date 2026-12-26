const PREFIX = "product-manager-sim@", CACHE = PREFIX + "d0391a53c263";
const FILES = ["./"];
addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c =>
  c.addAll(FILES.map(f => new Request(f, { cache: "no-cache" }))))));
addEventListener("activate", e => e.waitUntil(caches.keys().then(keys => Promise.all(
  keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))));
addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }))
    .then(hit => hit || fetch(e.request)));
});
