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
- **Everything local.** No fonts, engines or scripts from another server, or the game will not start offline.
- **Size.** 100 MB per file is GitHub's limit. Every build stays in git history, so publish releases, not every test build.
- **No ads and no purchases.**

## Add a game

Copy a game folder without `play/`, then change `index.html`, the manifest and the icons. The home page picks it up by its `layout: game`.

## Move to its own domain

Set the domain in this repo's Settings, Pages. No file here needs to change. Installed apps and saved progress belong to the web address, so they do not move with it: move first, then invite people to install.

GitHub does not promise to forward the old `huydung.com/cute-zombies/` addresses after the move. The app stores link to the two privacy pages there, so add forwarding pages for them in the `huydung.github.io` repo at the same time.
