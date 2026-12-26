# Cute Zombies games

The Cute Zombies website. It hosts several games. Each one plays in the browser and installs as its own app.
GitHub Pages builds it from `master`, so merging a pull request publishes it.

## Where things are

| Address | What it is | Who changes it |
|---|---|---|
| `/` | Home page with every game | site |
| `/<game>/` | The game's page, with Play and Install | site, text in `<game>/index.html` |
| `/<game>/manifest.webmanifest`, `/<game>/icons/` | The installed app's name, colours and icons | the game |
| `/<game>/play/` | The game itself. Written by `tools/publish.py`, never by hand | the game |
| `/games-privacy/` | Privacy policy for the site and the web games. Update it before anything new is counted | site |
| `/zombie-escape/privacy/`, `/privacy/` | Policies linked from the app stores. Keep these addresses | site |

Games: `zombie-escape`, `random-chess`, `o-an-quan`. A game's Play button appears once its `play/` folder is in the site.

## Publish a build

1. Make a static web build with an `index.html` and relative paths.
2. In your own clone of this repo, on a new branch: `python tools/publish.py <game> <build folder>` (on DAVEHD, `python` is `C:\Dev\Python314\python.exe`)
3. Commit only the `<game>/` folder and open a pull request.

The script replaces `play/`, adds the manifest link and app icon to the page, and writes the service worker.

## Rules that keep the games separate

- **Identity.** Each manifest has its own `id` (the folder name), `scope` `./` and `start_url` `./play/`. Never change an `id`. The home page has no manifest, because an app covering `/` would swallow the games.
- **Service worker.** Only the generated `play/sw.js`, which covers `play/`. Turn the engine's own one off. A new version starts after the old one is fully closed.
- **Saved data.** All games share one web address, so they share its storage. Start every key or database name with the folder name. Never call `localStorage.clear()` or delete caches you did not make.
- **Paths.** Relative only. The site must work at `/cute-zombies/` and at the root of its own domain.
- **No special headers.** GitHub Pages cannot send COOP or COEP, so no `SharedArrayBuffer`: export Godot without thread support.
- **Everything local.** No fonts, engines or scripts from another server except Umami, or the game will not start offline.
- **Size.** 100 MB per file is GitHub's limit. Every build stays in git history, so publish releases, not every test build.
- **No ads and no purchases.**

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

## Add a game

Copy a game folder without `play/`, then change `index.html`, the manifest and the icons. The home page picks it up by its `layout: game`.

## Move to its own domain

Set the domain in this repo's Settings, Pages. No file here needs to change. Installed apps and saved progress belong to the web address, so they do not move with it: move first, then invite people to install.

GitHub does not promise to forward the old `huydung.com/cute-zombies/` addresses after the move. The app stores link to the two privacy pages there, so add forwarding pages for them in the `huydung.github.io` repo at the same time.
