# Notes for the Difficulty Pass

**Document version:** v0.2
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
| v0.1.10 | Small crates stop no shot.  Nathan's call: tall pieces, like the lockers, block shots, and small crates do not. | The crate stack in the corridor is low now, so the corridor has no cover.  The hero can shoot the Troopers from behind the crates, and the Troopers can shoot the hero there. | The bot is unchanged: 92 in 100 by line of sight and 80 in 100 with whole-room fog.  It never fought from behind the crates, so it says nothing about how the hall feels without them. |
| v0.1.13 | Noticed, engaged, and the tick (WO-002, step 4).  Enemies no longer wake when seen.  They engage when the hero stays in their sight (Trooper 6 cells, Drone 4), and one going to "!" brings in any other that sees it.  The Troopers patrol the corridor. | The hero can pick the moment a fight starts and can shoot first from outside a Drone's sight.  Once one enemy is engaged its neighbors join at once, so the three Drones come as a group, and so do the two Troopers.  The "!" costs an enemy its move on that step. | The bot wins 53 in 100 under either fog rule, against 92 by line of sight before.  The bot walks straight in and does not use the "?" or the sight ranges, so this measures the group joining in, and says little about a careful player. |
| v0.1.14 | Ermess starts with a recharge card, Electrical Discharge: 4 attack dice, reach 4, back after 6 steps (WO-002, step 1). | One strong extra shot at the start of each fight. | The bot is unchanged at 53 in 100.  It does not use the card. |
| v0.1.15 | Ermess starts with two effect cards: Personal Shield (2 more Defend dice for 2 steps) and Zeta Waves (one enemy sleeps for 2 steps), each back after 8 steps (WO-002, step 2). | The hero can take one enemy out of a fight for two steps, and sleeping the last one ends the fight. | The bot is unchanged at 53 in 100.  It uses neither card. |
| v0.1.16 | Doors close with R.  Drones (Mind 0) cannot open a door.  Troopers (Mind 2) can, once they have spotted the hero, and it costs them a move (WO-002, step 3). | The hero can shut the Drones in or out for good, and gets one free step each time a Trooper has to open a door. | The bot is unchanged at 53 in 100.  It never closes a door. |
| v0.1.17 | Containers, traps and credits (WO-002, step 5).  The lockers carry a damage trap (2), the supply case an alert trap that can spawn two more Drones, the strongbox a teleport trap.  A second Health Canister is in the strongbox. | A hero who opens things without the Tool Kit pays for it.  The Tool Kit sits behind the locked door. | The bot went from 53 to 38 in 100.  It opens the lockers on its way and takes the 2. |
| v0.1.18 | Death is a clone, a hostile skeleton and a gear pile (WO-002, step 6).  The game no longer ends on a death. | Every game can be finished.  A death costs the walk back and one more enemy (3 body, 2 attack dice, melee). | The bot wins with no death 38 in 100, the same as its old win rate, and dies 0.78 times a game. |
| v0.1.20 | An engaged enemy with no line of sight to the hero for 10 ticks in a row gives up (Nathan's call). | A hero can end a fight by breaking the line and holding it: a shut door on the Drones, or a corner nobody follows around. | The bot is unchanged at 38 in 100 with no death.  It never hides. |
| v0.1.21 | A hero fresh out of the tube is unseen until the first move.  Waiting keeps it (Nathan's call, after a death loop at the tube). | A clone can wait out whatever killed it.  The start of a game is quieter too, since the first look around costs nothing. | The bot is about the same: 38 in 100 with no death, 0.77 deaths a game from 0.78. |
| v0.1.22 | Toughness tags (Fresh, Green, no tag, Seasoned, Hardened, Ancient) that shift any monster's body, attack dice, defend dice, sight and credits.  The hero's skeleton on this floor is Fresh: 1 body, 1 attack die, 1 defend die, down from 3, 2 and 1 (the defend die came back in v0.1.23, with Nathan's rule that no tag takes a number to 0).  At most 2 player skeletons walk at once (Nathan's default). | A death costs far less.  The tier numbers and the cap of 2 are both for this pass. | The bot is the same: 38 in 100 with no death.  Deaths a game went from 0.77 to 0.81, which is noise from the dice falling differently. |
| v0.1.24 | A Toaster Drone stands in the hall: 2 body, 2 attack dice at reach 4, Mind 0 (Nathan's art and ask). | One more ranged enemy in the corridor, where nothing gives cover. | The bot went from 38 to 32 in 100 with no death, and from 0.81 to 0.89 deaths a game.  Two cells from the door it was 11 in 100, so it stands mid-hall. |
| v0.1.27 | The pillar in the first room is a healing fountain: 1 body a step to anyone in the eight cells around it, enemies included, with no limit (Nathan's ask; the amount, who, and no limit are picks). | The hero can heal to full for free between fights.  Enemies that fight beside it heal too. | The bot went from 32 to 28 in 100 with no death.  It never goes to the fountain, and the Drones that chase it past the pillar heal. |
| v0.1.40 | Grey Drones are Mind 2, up from 0 (Nathan's correction: they are minions, not robots).  Zeta Waves does nothing to Mind 0, which is now only the Toaster Drone (v0.1.39). | Grey Drones that have spotted the hero open doors, so a shut door no longer holds them out or ends their fight.  Only the Toaster Drone can be shut out. | The bot is unchanged at 28 in 100 with no death.  It never closes a door and uses no Zeta Waves. |

## Levers noted along the way

These are ideas for the pass.  None is built.

* Wake a whole room when its door opens, and keep its enemies hidden until they are seen.  This would give the corridor fight back the pressure it had with whole-room fog.
* Cover in the corridor.  Since v0.1.10 nothing there stops a shot.  One tall piece in the corridor would give the hall its cover back.
* Sight ranges (hero 9, Trooper 6, Drone 4), patrol speed (one step a tick), the 3 ticks a noticed hero has when taking no move, and the 2 tick search.  All placeholders from v0.1.13.
* Grey Trooper numbers: 3 body, 3 attack dice, reach 5, 2 defend dice.  They were picked for the web test.
* Rank costs.  Nathan, 2026-12-07: "We can put rank costs in balancing."  Durations and damage over time default to 2 until the pass.
* Quest rewards.  Nathan, 2026-12-07: "We'll put in the balancing run."
* How long before a floor repopulates.  Nathan, 2026-12-07: "Floors can repopulate after a set time.  We'll mark that for balancing."  Credits come from kills and are kept through death, so this time also sets how fast credits can be earned.
* Toughness tags: every number in `prototype/web-test/src/data/tiers.ts`, and which tag each floor gives its monsters and its skeletons.  Nathan, 2026-12-07: "We'll assume the older they are the tougher they are."
* The cap on player skeletons.  Nathan, 2026-12-07: "default 2 player skeletons but we'll add this to the balance pass later."  `MAX_PLAYER_SKELETONS` in `world.ts`.
* Healing fountains: how much a step, whether enemies heal, and a limit (a number of heals, a cooldown, or none in a fight).  Nathan, 2026-12-07: "I'm aware of the exploit and yes, we'll use something like this rarely in later levels, carefully placing them when we get to them."
