// This app moved to gamimato.com. Once its last window is closed, remove the offline copy, so the next start forwards there. Saved progress is left alone.
addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith("zombie-escape@")).map(k => caches.delete(k))))
  .then(() => registration.unregister())));
