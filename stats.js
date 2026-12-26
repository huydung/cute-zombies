// Anonymous visit counts with Umami. No cookies, no names, no player ids. What we tell players: /games-privacy/
// Games call: window.track?.("game_start", { mode: "one player" }). Event names are in README.md.
(() => {
  // ?track=off on any page stops the counting in this browser, ?track=on starts it again.
  const choice = new URLSearchParams(location.search).get("track");
  try {
    if (choice === "off") localStorage.setItem("umami.disabled", "1");
    if (choice === "on") localStorage.removeItem("umami.disabled");
  } catch { /* storage is blocked */ }
  if (["localhost", "127.0.0.1"].includes(location.hostname)) return window.track = (...event) => console.debug("track", ...event);

  const script = document.createElement("script");
  const loaded = new Promise(done => script.onload = done); // never when offline: those events are dropped
  window.track = (name, data) => { loaded.then(() => window.umami?.track(name, data)); };
  addEventListener("appinstalled", () => track("install"));
  Object.assign(script.dataset, {
    websiteId: "205b6c8f-52f3-4d1d-90c7-739b8a022368",
    excludeSearch: "true",
    excludeHash: "true",
    tag: navigator.standalone || matchMedia("(display-mode: standalone)").matches ? "installed app" : "browser",
  });
  script.src = "https://cloud.umami.is/script.js";
  document.head.append(script);
})();
