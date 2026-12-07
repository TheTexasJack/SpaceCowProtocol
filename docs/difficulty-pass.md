# Notes for the Difficulty Pass

**Document version:** v0.1
**Status:** A running list.  Nothing in it has been tuned.

Set by Nathan on 2026-12-06: "We'll give everything a difficulty pass once we get more of the enemies in.  unless I find something impassible, going forward, simply note changes like this for a future difficulty pass."

---

## How this list works

* When a change shifts how hard the game is, it gets a row here.  The numbers stay as they are.
* Something nobody can get past is the exception.  That goes to Nathan right away.
* The pass happens once more of the enemies are in.

## How the measure is taken

The web test has a test bot that plays 400 games in about a second (`npm test -- --reporter=verbose` in `prototype/web-test`).  It is a plain player: it heals when hurt, shoots what it can, punches what is close, and explores.  Its win rate shows which way a change pushed the game.  It says little about how the game feels to a person.

## Notes so far

| Build | Change | What it did to the fight | Measure |
| --- | --- | --- | --- |
| v0.1 | The first hall fight | Nathan, on his first play: "I died three times in the hall before I could tackle those two dudes there.  which is just right." | None taken.  Whole-room fog, straight steps only. |
| v0.1.2 | Tall furniture stops shots both ways | The crate stack, the lockers and the column are cover for the hero and for the Greys | None taken |
| v0.1.3 | Diagonal steps, one move each, enemies too | The Greys close in along the diagonal and arrive sooner | The bot wins 80 games in 100 with diagonals and 85 without, both with whole-room fog |
| v0.1.4 | The fog lifts by line of sight | A Grey wakes when the hero sees it.  The corridor Troopers come into view one after the other, so the hero often shoots first. | The bot wins 92 in 100, against 80 with whole-room fog.  It loses 34 games in 400 in the corridor, against 82. |
| v0.1.5 | Face-down cards for unseen enemies in the room | The player knows how many enemies are in the room before seeing them.  No rule of the fight changed. | The bot is unchanged.  It does not read the row. |

## Levers noted along the way

These are ideas for the pass.  None is built.

* Wake a whole room when its door opens, and keep its enemies hidden until they are seen.  This would give the corridor fight back the pressure it had with whole-room fog.
* Whether tall furniture blocks shots.  If only walls and doors block, the Troopers shoot past the crates too.
* Grey Trooper numbers: 3 body, 3 attack dice, reach 5, 2 defend dice.  They were picked for the web test.
