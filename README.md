# The SpaceCow Protocol

A solo, step-based roguelike dungeon crawl set aboard derelict stations and alien ships.  The cow is missing.  Rooms stay hidden under fog of war until a hero steps through the door, and the only way home is out, with the cow.

Status: design phase.  A single-room web test (movement, ambient sound, basic combat) decides the engine.

## Design docs

* [Design pillars](docs/design-pillars.md): every approved decision, open items, and fenced-off suggestions
* [Roster](docs/roster.md): heroes, monsters, and bosses
* [Lore spine](docs/lore-spine.md): theme, story, the heroes' group, and the main enemy
* [Monster asset list](docs/monster-asset-list.md): the monsters that need new art, in the order the art is needed
* [Room asset list](docs/room-asset-list.md): the architecture, furniture, markers, and room dressing that need art
* [Card art list](docs/card-art-list.md): the art each ability and hazard card has on hand, and what is still needed
* [Master art list](docs/master-art-list.md): one checked list of the art on hand and the art still needed
* [Structure plan](docs/structure-plan.md): a proposed order for the design, build, and art work
* [Work orders](docs/work-orders/): build tasks handed to Claude threads, one at a time
* [Release notes rule](docs/release-notes.md): every version that reaches testers gets a Discord release note, written with the version bump
* [Changelog](CHANGELOG.md): the release notes, newest first
* [Art](art/README.md): the source art, with a list of what each file shows

## Repository layout

| Path | Purpose |
| --- | --- |
| `docs/` | Design notes and the art asset inventory |
| `art/` | Source art.  `art/README.md` lists every file. |
| `prototype/web-test/` | The one-room web test (Phaser, TypeScript, Vite).  Merges to `main` publish it to https://thetexasjack.github.io/SpaceCowProtocol/ |
| `reference/` | Local only research material.  This folder is ignored by git and never published. |

## Ground rules

* This is an original game.  Its name, heroes, monsters, maps, card text, and art are our own.
* Third party material used for research lives in `reference/` on local machines and stays out of the repository.
