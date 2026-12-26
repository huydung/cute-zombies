const PREFIX = "o-an-quan@", CACHE = PREFIX + "6187c806d2dd";
const FILES = ["./", "art.js", "fonts/be-vietnam-pro-400-latin-ext.woff2", "fonts/be-vietnam-pro-400-latin.woff2", "fonts/be-vietnam-pro-400-vietnamese.woff2", "fonts/be-vietnam-pro-600-latin-ext.woff2", "fonts/be-vietnam-pro-600-latin.woff2", "fonts/be-vietnam-pro-600-vietnamese.woff2", "fonts/be-vietnam-pro-700-latin-ext.woff2", "fonts/be-vietnam-pro-700-latin.woff2", "fonts/be-vietnam-pro-700-vietnamese.woff2", "fonts/fonts.css", "fonts/merriweather-700-latin-ext.woff2", "fonts/merriweather-700-latin.woff2", "fonts/merriweather-700-vietnamese.woff2", "fonts/OFL-BeVietnamPro.txt", "fonts/OFL-Merriweather.txt", "game.js", "icon.svg", "music.mp3", "rules.js", "style.css", "text.js"];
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
