# WO-001: Web Test, One Room

**Work order version:** v0.3
**Status:** DRAFT for Nathan's review
**Build:** v0.1.12 is playable at https://thetexasjack.github.io/SpaceCowProtocol/.  The report is in [prototype/web-test/README.md](../../prototype/web-test/README.md).
**Decides:** the engine.  If the result feels good, the project stays on web.  If it is still jank, the project targets another engine.

---

## Read first

1. [docs/design-pillars.md](../design-pillars.md): approved decisions.  Anything below the "suggestion from Claudia" line in that doc is unapproved and out of scope here.
2. [docs/roster.md](../roster.md): the Heavy is the hero for this test.
3. [art/README.md](../../art/README.md): what each source image is.

## Goal

Prove a browser can deliver the feel of the game in a single room: step-based movement, ambient sound, and basic combat.

---

## Build constraints

* TypeScript.  Use Phaser if packages can be installed in the build environment.  If they cannot, use plain canvas and the Web Audio API with no libraries, and say which path was taken in the report.
* Lives in `prototype/web-test/`.  Opens from a single page with no network calls at runtime.
* The version number (v0.1) is visible on screen and bumps on every change.
* Placeholder numbers and placeholder art are fine.  Label them as placeholders in code.

## Assets

| File | Use | Notes |
| --- | --- | --- |
| `art/source/room-6.png` | Room floor and walls | Slice into a kit.  Measured cuts: corners and edges outside x=139, y=116, x=1396, y=922.  Interior cells are about 74 by 73 px.  Rebuild the room at the test size from corners, edge strips, and floor. |
| `art/source/door-bulkhead.png` | The door | Placed in one wall.  Opens on the step that moves into it. |
| `art/source/heroes-eight-sheet.png` | Heavy headshot token | Crop box x=845, y=548 to x=985, y=688, shown in a circle with a cyan ring. |
| `art/source/monsters-pixel-sheet-4.png` | Grey placeholder token | Crop box x=12, y=8 to x=100, y=96, shown in a circle with a red ring. |

Final tokens get generated later.  These crops are stand-ins.

---

## Must have

1. **Room:** one rectangular room, about 10 by 7 cells, built from the room-6 kit.  One door leads to a short corridor that stays hidden under fog until the door opens.
2. **Hero:** the Heavy, moved one cell per keypress on the arrow keys and WASD.  Four-way movement by default, with an eight-way toggle for testing.
3. **Turns:** the hero takes a step, then every enemy takes a step.  Space waits a turn.
4. **Enemies:** three Greys.  They sleep until the hero can see them, then path toward the hero and attack when adjacent.
5. **Combat:** moving into an enemy attacks it.  Attack dice against defend dice, with placeholder values: the Heavy rolls 3 attack dice and 2 defend dice and has 8 body points, and a Grey rolls 2 attack dice and 1 defend die and has 2 body points.  Each attack die hits on 4 or higher.  A hero defend die blocks on 5 or higher, and a Grey defend die blocks on a 6.
6. **Message log:** every roll, hit, block, death, and door opening gets a short line.
7. **Ambient sound:**
   * A low hum bed for the room
   * A fluorescent light ting on a random interval, coming from a light fixture's position
   * A rodent skitter from a random spot near a wall
   * A door hiss when the door opens
   * Hit, miss, and death sounds
   * Sounds pan by position.  Sounds from the corridor are muffled while the door is closed.
8. **Win and lose:** a simple message when all Greys are down or the Heavy dies, plus a restart key.

## Bonus, if time allows

* Lighting: darkness outside a light radius around the hero, with the light fixture adding its own pool of light.
* A small background critter that skitters along a wall now and then, with its sound following it.

## Out of scope

Floor generation, multiple rooms, the cow, cards, the Shop, saving, other heroes, final stats, final art.

---

## Test checklist (Nathan)

* Runs in Chrome and Firefox on Linux and Windows from one link
* Movement, waiting, combat, and the door all work
* Sound plays, pans, and muffles through the closed door
* No errors in the browser console
* **The call:** does it feel good, or is it jank

## Report back

* What was built, and which path was taken (Phaser or no libraries)
* How to run it, and the playable link
* Screenshots
* Known issues
* Anything in this work order that turned out to be wrong or unclear

---

## Open choices (Nathan decides before the build)

* **Sounds:** synthesized in code for free, or about six real effects from ElevenLabs (a small credit spend)
* **Model for the thread:** a one-room test is ordinary work.  Opus or Sonnet is plenty, and the top tier can be saved for hard problems.

---

## Build notes for v0.1 (Claudia)

The order above is unchanged.  These notes record where the v0.1 build differs from it, and why.

* **Cards are in.**  The order lists cards as out of scope.  The "Board and cards" pillar was approved after this order was written, and the build follows the pillar: the hand, drag to use, and the enemy row.
* **Art.**  Tokens and cards are cut from the pack 2 art.  The two old sheets in the Assets table are no longer used.
* **The door.**  It follows "Door states" in the room asset list: no open-door picture, two lamps, red for closed and blue for open.
* **Enemies.**  Five Greys in place of three: three Drones in the room and two Troopers with ray rifles in the corridor, so ranged fire can be tested from both sides.
* **The hum bed.**  Must-have 7 lists a low hum for the room.  Nathan cut it after his first play-test (2026-12-06): long 70s background tones take its place later.  The light's ting became a crackle at the same time.
* **Wall pieces.**  Set by Nathan after the play-test (2026-12-06): anything on a wall needs top-down art.  The face-on tube light, porthole, vent and cracked panel are out of v0.1.1 until top-down versions exist.  The lights show as pools on the floor in the meantime.
* **Diagonals.**  Must-have 2 asks for four-way steps with an eight-way toggle.  Nathan set diagonals after play-testing (2026-12-06): one move each, on by default, and enemies use them too.  The toggle stays as a test switch, and steps can be put on other keys.
* **Sound.**  The hero is the listener.  A sound pans and fades by where it sits from the hero.  This is Claudia's reading of Nathan's play-test note that the toolchain check panned by the room.  The sounds are synthesized, since the open choice above was not decided.
* **"Opens from a single page."**  The build opens from one link and makes no network calls once loaded.  It is one page plus its script, font and art files.
* **Fog.**  Must-have 1 hides the corridor under fog until the door opens.  Nathan set the sight rule after play-testing (2026-12-06): the fog lifts by line of sight, and cells seen before and out of view now sit under a shade.  The corridor is still dark until the door opens.
* **Card fronts.**  The cards sit on Nathan's blank card front, with stats as numbers and his shield for Defend dice (v0.1.9).  A right click opens a card: the dossier for the hero, on his wide panel, and a large card for gear and enemies, on his tall frame.
* **Cover.**  Set by Nathan after play-testing (2026-12-06): tall pieces, like the lockers, block shots, and small crates do not.  Each kind of piece has a height in `src/data/props.ts` (v0.1.10).  Holding X shows which pieces block, with a glowing outline (v0.1.12).
* **Bonus items.**  The wall critter is in, using the rat run loop.  The darkness and light radius are not.

Everything picked without an approval is listed under "Provisional calls" in the web test README.
