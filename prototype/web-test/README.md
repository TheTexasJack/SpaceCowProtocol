# Web test

**Version:** v0.0.1 (toolchain check)
**Work order:** [WO-001](../../docs/work-orders/WO-001-web-test.md)

The home of the one-room web test.  Right now it holds a toolchain check only: Phaser boots, the room and hero art load from `art/source/`, a token steps around the grid, and a beep pans left to right.  WO-001 replaces the stand-in scene in `src/main.ts` with the real test.

## Play the latest build

https://thetexasjack.github.io/SpaceCowProtocol/

Every merge to `main` that touches this folder or `art/source/` rebuilds and republishes that page through the [Web test workflow](../../.github/workflows/web-test.yml).  Pull requests get the same type check and build as a pass or fail check, without publishing.

One-time setup: in the repository's Settings, open Pages, and under "Build and deployment" set Source to "GitHub Actions".

## Stack

| Piece | Version | Job |
| --- | --- | --- |
| Phaser | 4.2.1 | Game engine |
| TypeScript | 7.0.2 | Language and type checking |
| Vite | 8.4.1 | Dev server and bundler |

Exact versions for every package are pinned in `package-lock.json`.

## Requirements

Node 20.19 or newer, or Node 22.12 or newer.  Check with `node --version`.

## Run it

From this folder:

```bash
npm ci            # install the exact versions from the lockfile
npm run dev       # play at http://localhost:5173 with live reload
```

## Build it

```bash
npm run build     # type check, then bundle into dist/
npm run preview   # serve dist/ at http://localhost:4173
```

`dist/` is the shareable build: one page, one script, and the art it uses.  It needs a web server, and any static host will do.  GitHub Pages is the host for testing.  Opening `dist/index.html` straight from disk fails in Chrome, because browsers block script modules on `file://` pages.

## Versioning

The on-screen version reads from `version` in `package.json`.  Bump it there on every change.

## Notes for builders

* Art is imported from the repository's `art/source/` folder, so there is a single copy of every image.  Vite copies what the code imports into `dist/assets/`.
* Browsers keep audio suspended until the first click, so the game starts behind a "Click to start" screen.  Keep that screen.
* This is Phaser 4.  Most Phaser 3 tutorials still apply, with a few renamed pieces (masks and FX became filters, `setTintFill` became a tint mode).  After `npm ci`, the migration guide and per-topic guides ship inside the package at `node_modules/phaser/skills/`.
* `node_modules/` and `dist/` stay out of git.
