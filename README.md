# Gamimato

The Gamimato website: one place for interactive things to learn from. An item can be a game, a simulator or an app. Each one runs in the browser and installs as its own app.

Three values hold for everything here: **No Ads, No Payment, Educational.**

GitHub Pages builds it from `master`, so merging a pull request publishes it.

## Where things are

| Address | What it is | Who changes it |
|---|---|---|
| `/` | Home page with every item | site |
| `/<game>/` | The item's page, with Play and Install. `<game>` is the folder of any item, also of a simulator or an app | site, text in `<game>/index.html` |
| `/<game>/manifest.webmanifest`, `/<game>/icons/` | The installed app's name, colours and icons | the game |
| `/<game>/play/` | The game itself. Written by `tools/publish.py`, never by hand | the game |
| `/privacy/` | The one privacy policy, for the site and every item. The app stores link here. Update it before anything new is counted | site |
| `/games-privacy/`, `/zombie-escape/privacy/` | Older policy addresses, linked from games and app stores. They forward to `/privacy/`. Keep them | site |

Items: `zombie-escape`, `random-chess`, `o-an-quan` (games) and `product-manager-sim` (simulator). An item's Play button appears once its `play/` folder is in the site.

## Publish a build

1. Make a static web build with an `index.html` and relative paths.
2. In your own clone of this repo, on a new branch: `python tools/publish.py <game> <build folder>`
3. Commit only the `<game>/` folder and open a pull request.

The script replaces `play/`, adds the manifest link and app icon to the page, and writes the service worker.

## Rules that keep the games separate

- **Identity.** Each manifest has its own `id` (the folder name), `scope` `./` and `start_url` `./play/`. Never change an `id`. The home page has no manifest, because an app covering `/` would swallow the games.
- **Service worker.** Only the generated `play/sw.js`, which covers `play/`. Turn the engine's own one off. A new version starts after the old one is fully closed.
- **Saved data.** All games share one web address, so they share its storage. Start every key or database name with the folder name. Never call `localStorage.clear()` or delete caches you did not make.
- **Paths.** Relative only. The site must work in a folder and at the root of a domain.
- **No special headers.** GitHub Pages cannot send COOP or COEP, so no `SharedArrayBuffer`: export Godot without thread support.
- **Everything local.** No fonts, engines or scripts from another server except Umami, or the game will not start offline.
- **Size.** 100 MB per file is GitHub's limit. Every build stays in git history, so publish releases, not every test build.
- **Credit.** Each item shows "A Gamimato game" (or "simulator", or "app") on its menu or credits screen, linked to `../../` in a new window.
- **No Ads, No Payment, Educational.**
- **Two languages.** Every page holds both: put English in class `en` and Vietnamese in class `vi`, or use `{% include t.html en="…" vi="…" %}`.

## Statistics

`stats.js` counts visits with Umami and is added to every page, also to `play/` by the publish script. A game only reports plays, through one function that is safe to call offline:

    window.track?.("game_start", { mode: "one player" })

| Event | When | Data |
|---|---|---|
| `game_start` | A new game or level begins | `mode`, or `level` as a number |
| `level_complete` | A level is won | `level` |
| `game_finish` | A match ends, or the last level is won | `mode` and `result` where they apply |
| `install` | Sent by `stats.js`. Games do not send it | |

The page address tells which game it is, so leave that out. Never send names, typed text or ids. Umami counts each piece of data as one more event, so keep to these. On localhost nothing is sent and the events show in the console. Open any page with `?track=off` to stop counting your own visits in that browser.

Product Manager Simulator has its own events and its own copy of Umami, so the publish script leaves `stats.js` out there.

## Contact address

Change `email` in `_config.yml`. Every page takes it from there.

## Add an item

Copy an item's folder without `play/`, then change `index.html`, the manifest and the icons. The home page picks it up by its `layout: item`. Its `kind` is `game`, `simulator` or `app`. For another kind, add a line to `_data/kinds.yml`.
