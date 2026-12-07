# Web test

**Version:** v0.1 (first playable)
**Work order:** [WO-001](../../docs/work-orders/WO-001-web-test.md)
**Design it follows:** "Board and cards" in [docs/design-pillars.md](../../docs/design-pillars.md), and "Door states" in [docs/room-asset-list.md](../../docs/room-asset-list.md)

The first real playable.  One room, one door, one corridor, one hero, five Greys.  It exists to answer the work order's question: does a browser deliver the feel of the game, or is it jank.

## Play the latest build

https://thetexasjack.github.io/SpaceCowProtocol/

Every push to `main` that touches this folder or `art/source/` rebuilds and republishes that page through the [Web test workflow](../../.github/workflows/web-test.yml).

Add `?seed=7` (any whole number) to the link to replay the same dice.

## What is playable

* **Steps and turns.**  Gunnery Sgt. Ermess moves one cell per key press.  Every action the hero takes is a turn, and every enemy that has seen the hero then takes its own.  Walking into a wall costs nothing.
* **The board.**  Head icons only: the hero in a cyan ring, enemies in red rings, body points as pips under each head.  The board slides to keep the hero and nearby enemies in view.
* **The hand.**  The hero's card sits at the bottom left with the gear stack trailing off it: Power Fist, Ray Pistol, Health Canister.  No deck and no draw.
* **Using a card.**  Drag a card onto a target and let go.  Valid targets get a ring while the card is held.  The backup works too: click a card, then click the target.  Esc or a right click puts the card back.  A card dropped on nothing costs no turn.
* **Bump to fight.**  Walking into an enemy is a melee attack with the card marked BUMP.
* **Ranged.**  The Ray Pistol reaches six cells and needs a clear line.  Furniture with height blocks the line.
* **Healing.**  Drop the Health Canister on the hero's head or on the hero's card.  It is used up.
* **Loot.**  Walk into the cargo case in the corridor to open it.  The card inside flies into the hand.
* **The enemy row.**  The first sighting of a kind grows a card out of that enemy's head into the row along the top.  Each further sighting flies a small card in and bumps the count.  A kill ticks the count down, and the card leaves at zero.  Click a card in the row to read it.
* **The door.**  The bulkhead never changes its picture.  Two lamps beside it tell the state: red lit for closed, blue lit for open, and the lamp that is off shows white.  The door opens on the step that moves into it.
* **Fog.**  The corridor stays dark until the door opens.
* **Enemies.**  Three Grey Drones (melee) in the room.  Two Grey Troopers (ray rifles) in the corridor.  They stand still until they see the hero.
* **Dice.**  Each attack die hits on 4 or higher.  A hero defend die blocks on 5 or higher, a Grey's on a 6.  The side panel shows the last roll as dice, and the log keeps every line.
* **Sound.**  All of it is synthesized in code: a hum bed, a ting from the tube lights, the rat's skitter, the door hiss, steps, hits, misses, blocks, deaths, the ray, card sounds.  The hero is the listener, so a sound pans and fades by where it sits from the hero.  Corridor sounds are muffled while the door is closed.
* **Room life.**  Two tube lights flicker.  A rat runs along a wall now and then.  Nothing else on the board animates, and no creature or character does.
* **Win and lose.**  A banner when every enemy is down or the hero is.  R restarts.

## Controls

| Key or action | What it does |
| --- | --- |
| Arrows or WASD | Step, or bump an enemy to hit it |
| Space | Wait a turn |
| Drag a card onto a target | Use the card |
| Click a card, then click a target | The same, without dragging |
| Esc or right click | Put a held card back, or close a big card |
| Click an enemy card | Read it |
| Click the hero card | Read it |
| 8 | Switch between four-way and eight-way steps (Q E Z C step on the diagonals) |
| F | Switch the fog between "by room" and "by line of sight", on the same seed |
| M | Sound on or off |
| R | Restart |

## Provisional calls

None of these are approved.  Each one is a default picked so the build could be played, and each is marked `PROVISIONAL` or as a placeholder in the code.

| Call | What the build does | Where to change it |
| --- | --- | --- |
| Showing valid targets | A ring on each valid target while a card is held, brighter under the pointer | `src/view/board.ts`, `showTargets` |
| Which melee gear a bump uses | The melee card nearest the hero in the stack, tagged BUMP | `src/game/world.ts`, `readiedMelee` |
| An enemy card at zero | It tips and flies off the top | `src/view/enemyRow.ts`, `kill` |
| "Direct melee exchange" | The bump is one attack by the hero.  The enemy answers on its own turn, right after. | `src/game/world.ts`, `step` |
| Body points on the board | Pips under each head | `src/view/board.ts`, `setPips` |
| Fog | A whole room shows when the hero enters or its door opens.  F tries line of sight, where furniture hides what is behind it. | `src/game/world.ts`, `look` |
| Door width | Three cells, so the bulkhead strip keeps its shape | `src/data/levels.ts` |
| Door lamps | Nathan's two measured places on the wall strip left of the hatch.  The boss door and exit hatch are not in this test. | `src/view/board.ts`, `DOOR_ART` |
| Grey Trooper | 3 body, 3 attack dice, reach 5, 2 defend dice.  Numbers picked for this test. | `src/data/monsters.ts` |
| Gear numbers | Power Fist 3 dice, Ray Pistol 2 dice at reach 6, Health Canister heals 4 | `src/data/gear.ts` |
| The canister's reach | It works on the hero or on anything alive next to the hero, enemies included | `src/data/gear.ts` |
| Loot | One cargo case holding one Health Canister | `src/data/levels.ts` |
| Card frames and type | Frames are drawn in code.  The display face is Righteous (open license). | `src/view/cards.ts`, `src/view/theme.ts` |
| Gear pictures | The Power Fist is cut from Ermess's own sheet.  The pistol and canister are cut from the gear sheets. | `tools/slice-art.mjs` |
| Sounds | Synthesized.  The work order leaves real effects as an open choice. | `src/view/audio.ts` |

## Where the build goes past the work order

WO-001 was written before the card direction was set, and it lists cards as out of scope.  This build follows the later approved "Board and cards" pillar instead.  The differences:

* Cards are in: the hand, drag to use, the enemy row.
* Tokens and cards use the pack 2 art in place of the two old sheets.
* Five Greys in place of three, so there is a ranged enemy to test against.
* The room is 10 by 7 as ordered.  The corridor behind the door is 14 by 2.
* The background critter from the bonus list is in, using the rat run loop.  The lighting bonus is not: the tube lights cast a soft pool, and there is no darkness around the hero.

## Not in this build

The cow, a second hero, the Shop, saving, floor generation, a title screen, character select, the landing page, music.

## Known limits

* Tested in headless Chromium only.  Firefox, Windows and real speakers still need a person.
* The rat is drawn side-on and the board is top-down.  It reads fine at its size.
* Keyboard and mouse only.  No touch.

## How it is put together

```
tools/slice-art.mjs   Cuts the pieces the game needs out of art/source/ into src/generated/
src/data/             Plain tables: gear, heroes, monsters, levels.  Adding content is adding rows.
src/game/             The rules.  No Phaser in here.  Every action returns a list of events.
src/view/             Phaser.  Plays the events back as motion and sound.
```

* **Rules and show are apart.**  `World` in `src/game/world.ts` owns the truth and can be run with no screen, which is how the tests play 400 games in a second.  `GameScene` in `src/view/GameScene.ts` asks the rules what happened and animates the answer.
* **Art is cut at build time.**  `art/source/` stays the single home of every image.  `tools/slice-art.mjs` holds one line per piece: which file, which box, what size.  The cut pieces land in `src/generated/`, which stays out of git.  New art from Nathan means a new line in that file.
* **Dice are seeded.**  The seed shows in the side panel.  The same seed and the same key presses give the same game.
* **A handle for testing.**  The running scene is at `window.spacecow` in the browser console.

## Stack

| Piece | Version | Job |
| --- | --- | --- |
| Phaser | 4.2.1 | Game engine |
| TypeScript | 7.0.2 | Language and type checking |
| Vite | 8.4.1 | Dev server and bundler |
| Vitest | 5.1.2 | Tests for the rules |
| sharp | 0.35.6 | Cuts the art at build time |

Exact versions for every package are pinned in `package-lock.json`.

## Requirements

Node 20.19 or newer, or Node 22.12 or newer.  Check with `node --version`.

## Run it

From this folder:

```bash
npm ci            # install the exact versions from the lockfile
npm run dev       # cut the art, then play at http://localhost:5173 with live reload
```

## Test and build it

```bash
npm test          # run the rules tests
npm run build     # cut the art, type check, run the tests, then bundle into dist/
npm run preview   # serve dist/ at http://localhost:4173
```

`dist/` is the shareable build.  It needs a web server, and any static host will do.  GitHub Pages is the host for testing.  Opening `dist/index.html` straight from disk fails in Chrome, because browsers block script modules on `file://` pages.

## Versioning

The on-screen version reads from `version` in `package.json`.  Bump it there on every change.  `0.1.0` shows as v0.1.

## Notes for builders

* Browsers keep audio suspended until the first click, so the game starts behind a "Click to start" screen.  Keep that screen.
* This is Phaser 4.  Most Phaser 3 tutorials still apply, with a few renamed pieces (masks and FX became filters, `setTintFill` became a tint mode).  After `npm ci`, the migration guide and per-topic guides ship inside the package at `node_modules/phaser/skills/`.
* The room kit is cut from `room-6.png` on a 74 px cell.  The wall and corner boxes in `tools/slice-art.mjs` and the `FRAME` numbers in `src/view/board.ts` go together.  Change one, change the other.
* `node_modules/`, `dist/` and `src/generated/` stay out of git.
