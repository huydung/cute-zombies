const PREFIX = "random-chess@", CACHE = PREFIX + "f65b87a2a982";
const FILES = ["./", "assets/AssetManifest.bin", "assets/AssetManifest.bin.json", "assets/assets/chess_license.txt", "assets/assets/fonts/BeVietnamPro-OFL.txt", "assets/assets/fonts/BeVietnamPro-Regular.ttf", "assets/assets/fonts/BeVietnamPro-SemiBold.ttf", "assets/assets/fonts/Merriweather-Bold.ttf", "assets/assets/fonts/Merriweather-OFL.txt", "assets/FontManifest.json", "assets/fonts/fallback/Roboto-Regular.ttf", "assets/fonts/MaterialIcons-Regular.otf", "assets/NOTICES", "assets/packages/material_ui/shaders/ink_sparkle.frag", "assets/shaders/ink_sparkle.frag", "assets/shaders/stretch_effect.frag", "canvaskit/canvaskit.js", "canvaskit/canvaskit.wasm", "favicon.png", "flutter.js", "flutter_bootstrap.js", "icons/Icon-192.png", "icons/Icon-512.png", "icons/Icon-maskable-192.png", "icons/Icon-maskable-512.png", "main.dart.js", "version.json"];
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
