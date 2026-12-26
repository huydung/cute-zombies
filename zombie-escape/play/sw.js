const PREFIX = "zombie-escape@", CACHE = PREFIX + "69c9e137132e";
const FILES = ["./", "game-554294eaf7.audio.position.worklet.js", "game-554294eaf7.audio.worklet.js", "game-554294eaf7.js", "game-554294eaf7.pck", "game-554294eaf7.wasm", "logo.webp"];
// One file at a time, so an interrupted download carries on at the next visit.
addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  for (const f of FILES)
    if (!await cache.match(f)) await cache.add(new Request(f, { cache: "no-cache" }));
})()));
addEventListener("activate", e => e.waitUntil(caches.keys().then(keys => Promise.all(
  keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))));
addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }))
    .then(hit => hit || fetch(e.request)));
});
