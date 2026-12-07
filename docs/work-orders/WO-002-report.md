# WO-002: The Rules Spine, report

**Report version:** v0.3
**Date:** 2026-12-07
**Order:** [WO-002-rules-spine.md](WO-002-rules-spine.md)
**Build:** web test v0.1.13 through v0.1.19, in `prototype/web-test/`
**Play it:** https://thetexasjack.github.io/SpaceCowProtocol/

All six steps are built, tested, and live.  Step 4 went first, at Nathan's ask.  No new art was made: every new picture is cut from files already in `art/source/`.  Nothing was retuned.  Every number Nathan did not set is a placeholder, and all of them are listed below.

---

## What was built

| Step | Version | What it is |
| --- | --- | --- |
| 4 | v0.1.13 | A clock ticks once a second outside a fight and moves everything but the hero.  The two corridor Troopers walk a patrol, in the fog and the shade too.  An enemy that sees the hero shows "?" and the hero has one turn to get out of sight.  Staying in view, or having no shade within reach, makes it "!" and a fight.  A fight goes step by step, with an ENGAGED tag over the hero card.  When a fight breaks off the enemies search for a moment and walk back. |
| 1 | v0.1.14 | Cards have a kind (gear or trigger) and a charge (none, uses, or recharge).  A recharge counts the hero's own steps, in a fight and out of one, never the clock.  A recharging card wears a veil with the steps to go.  A card can need a Mind or Body level. |
| 2 | v0.1.15 | Effects sit on the hero or an enemy for a number of the player's steps and show as small cards over the hero card.  Three exist: Personal Shield, Zeta Waves (sleep), and Burning.  An effect that hurts goes off once per step taken, never on the clock.  Putting the last enemy in a fight to sleep ends the fight. |
| 3 | v0.1.16 | R is the interact key.  It opens and closes doors, and running into a door still opens it.  Monsters have Mind: Drone 0, Trooper 2.  Once it has spotted the hero, an enemy with Mind 2 or more opens doors, and a Drone never does.  A locked door wants a Door Key and R.  Restart moved to Backspace.  The map gained a locked storeroom. |
| 5 | v0.1.17 | Containers open on R, and running into one does nothing.  With two things in reach, R and then a direction picks.  Three traps: damage, alert, and teleport.  The Tool Kit disarms them.  Things on the floor are picked up by stepping on them.  The stack holds 8 and the rest stays on the floor.  Kills and some containers pay credits. |
| 6 | v0.1.18 | A death is no longer the end.  A hostile Skeleton Spacer gets up where the hero fell, the gear is a pile under it, and a clone with credits and base gear steps out of the tube.  Each death leaves its own pile.  A death while carrying a recovered pile leaves one pile with all of it.  With a full stack, R on the pile switches things out. |
| End | v0.1.19 | Clean up pass, and a frame rate readout on P for the optimization pass. |

The rules have 61 automated tests, and a bot plays 400 games under each fog rule on every build.  Each version was also driven in a headless browser at 1920 by 1080 and at 1768 by 893.

## Screenshots

In the project files, under `web-test/`: `v0.1.13/` through `v0.1.18/`.  The last two sets show the alarm in the storeroom, R asking which case, the skeleton on the pile, and the switch-out line.

## Nathan's test checklist, from the order

* Close a door on the Drones and they stay out.  The Troopers open it.
* Step into view and back out in one turn, and nobody comes.  Stay in view, and it is a fight.
* Watch the Troopers walk their route from the shade without being engaged.
* A recharge card comes back after the same number of steps in a fight and out of one.
* Open a trapped locker with R and take the trap.  Run into it and nothing happens.
* Die, come back, and take the pile back from the skeleton.
* **The call:** does the switch between the tick and the turns feel crisp.

## Every placeholder and pick

None of these is Nathan's rule.  Each is the build's pick, waiting on him or on the balance pass.  The last column says where to change it.

### Step 4: noticed, engaged, and the tick (v0.1.13)

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| Sight ranges | Ermess 9, Trooper 6, Drone 4, measured as a circle | `sight` in `src/data/heroes.ts` and `monsters.ts` |
| Patrol speed | One step a tick | `PATROL_TICKS_PER_STEP` in `world.ts` |
| The patrol route | The corridor, end to end, 18 ticks a lap | `patrol` in `src/data/levels.ts` |
| A noticed hero who takes no move | Engaged after 3 ticks | `NOTICE_TICKS` in `world.ts` |
| "2 squares from any shade" | Read as: is there a cell one step away that none of the watching enemies can see.  Stepping out of an enemy's range counts. | `canSlipAway` in `world.ts` |
| Who joins a fight | An enemy that sees another go to "!", or sees one drop, goes to "!" too | `alert` and `strike` in `world.ts` |
| The first move of a fight | Going to "!" is the enemy's move for that step.  An enemy that is attacked answers on the same step. | `fresh` in `world.ts` |
| An attack from out of sight | It starts the fight with the target | `strike` in `world.ts` |
| Enemies not in the fight, during a fight | Each of the hero's moves is one tick for them.  A patrol walks on. | `hordeTurn` in `world.ts` |
| Enemies out of view | Not drawn, unless engaged | `syncTokens` in `board.ts` |
| The search | 2 ticks, the default | `SEARCH_TICKS` in `world.ts` |
| The break-off key | `B`, a test switch until teleporters and Sleep exist | `GameScene.onKey` |

### Step 1: card kinds and charges (v0.1.14)

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| The recharge test card | "Electrical Discharge", from his Direct Damage line.  4 dice, reach 4, 6 steps.  Its picture is the lightning orb from `g_various_2.png`. | `src/data/gear.ts`, `tools/slice-art.mjs` |
| What counts as a step | Every turn the hero takes: a step, a wait, a bump, a card.  The use that starts a recharge does not count toward it. | `countStep` in `world.ts` |
| The Body level | Read as the hero's full body points | `meetsNeeds` in `world.ts` |
| The look of a recharging card | A dark veil with the steps to go.  A card with more than one use left shows a count. | `setCharge` in `src/view/hand.ts` |

### Step 2: active effects (v0.1.15)

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| The two effects | Personal Shield (2 Defend dice) and Zeta Waves (sleep), both from his ability list, both 2 steps, both back after 8 steps | `src/data/effects.ts`, `src/data/gear.ts` |
| Their pictures | The hex shield and the emitter from `g_various_2.png` | `tools/slice-art.mjs` |
| When a timer starts | The step an effect lands on does not count toward it | `stepEffects` in `world.ts` |
| A hit on a sleeper | Wakes it, and it is in the fight | `strike` in `world.ts` |
| The same effect twice | Does not stack.  The longer count stands. | `applyEffect` in `world.ts` |
| The "z" over a sleeper | A mark drawn in code, like "?" and "!" | `setMark` in `board.ts` |
| Where the effect cards sit | Small cards on the top edge of the hand strip, over the hero's card.  An enemy's effects show as its mark and in the log, with no card yet. | `src/view/effects.ts` |
| The hand with seven cards | The stack tightens to leave the hint line clear | `HINT_ROOM` in `hand.ts` |

### Step 3: the interact key, doors, and Mind (v0.1.16)

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| The restart key | Backspace | `GameScene.onKey` |
| "Once spotted" | Read as: the enemy has been in a fight with the hero at some point | `spotted` and `opensDoors` in `world.ts` |
| The key | A card with one use, "Door Key", with the keypad remote from `g_various_2.png` as its picture.  Any key opens any lock. | `src/data/gear.ts` |
| Running into a locked door | Does nothing, key or no key.  The lock wants R. | `step` in `world.ts` |
| The storeroom | Four cells by two past a side door.  Empty but for the generator, until step 5. | `src/data/levels.ts` |
| The side door | The same bulkhead art turned a quarter turn and cut short | `buildDoors` in `board.ts` |
| The padlock | Drawn in code over a locked door | `buildDoors` in `board.ts` |

### Step 5: containers, traps, and credits (v0.1.17)

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| Trap damage | 2 | `TRAP_DAMAGE` in `world.ts` |
| How far an alarm carries | 8 cells | `ALERT_RANGE` in `world.ts` |
| What an alarm spawns | 2 Grey Drones, on floor never seen, or out of sight when none is left | `alertSpawn` in `src/data/levels.ts` |
| Who answers an alarm | Enemies that are not in a fight and not asleep.  They walk to the spot, look around, and go back. | `raiseAlarm` in `world.ts` |
| The teleport trap | Any open floor cell on the map.  It breaks a fight off, the way a teleporter does. | `teleport` in `world.ts` |
| Disarming | Carrying the Tool Kit is the whole check.  No roll, and the kit is not used up. | `hasTrapGear` in `world.ts` |
| The stack limit | 8 cards, base gear included | `HAND_MAX` in `world.ts` |
| Credits | Drone 5, Trooper 10, lockers 10, supply case 25 | `src/data/monsters.ts`, `src/data/levels.ts` |
| What is in each container, and which trap | Lockers: Door Key, 10 credits, damage.  Cargo case: Door Key.  Supply case: 25 credits, alert.  Strongbox: Health Canister, locked, teleport. | `src/data/levels.ts` |
| Reaching a container | Any of the eight cells around it, corners included | `interactTargets` in `world.ts` |
| An opened container | Tinted dull grey, until there is open-lid art | `popProp` in `board.ts` |
| Things on the floor | The fallen gear picture from the first archive | `setPile` in `board.ts` |
| The Tool Kit card | The picture is cut from `g_various_2.png` | `tools/slice-art.mjs` |

### Step 6: death (v0.1.18)

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| Base gear | Power Fist and Ray Pistol.  Everything else drops, the three power cards included. | `baseGear` in `src/data/heroes.ts` |
| The Skeleton Spacer | 3 body, Bony Grip with 2 attack dice at reach 1, 1 defend die, Mind 1, sight 5, 5 credits.  Its picture is the standing figure from `m_skeleton.png`. | `src/data/monsters.ts`, `tools/slice-art.mjs` |
| Where the clone appears | The cell in front of the tube station, or the open cell nearest to it | `cloneSpot` in `world.ts` |
| The clone | Full body, and its recharge cards ready | `fall` in `world.ts` |
| Enemies after a death | Those in the fight go to "?", look around for 2 ticks and walk back | `fall` in `world.ts` |
| A switch | Costs a turn.  One card for one card. | `switchOut` in `world.ts` |
| How a switch is picked | R on the pile, then a click on the card to leave | `pressInteract` and `pickForSwitch` in `GameScene.ts` |
| Dying on the same cell twice | The two piles become one | `dropCards` in `world.ts` |

### Test switches and keys

| Key | What it is |
| --- | --- |
| Backspace | Restart.  A placeholder until Nathan names a key. |
| B | Breaks a fight off, the way a teleporter will. |
| P | Shows the frame rate and the longest frame. |
| F and 8 | The older test switches: fog by room, and diagonals on or off. |

## Things the rules showed once they were playable

These are not bugs.  They are what the rules as set do, and each is Nathan's to keep or change.

1. **Shutting the Drones out leaves the hero engaged for good.**  A Drone cannot open a door, and nothing but Sleep or a teleporter ends a fight.  The game stays step by step until the hero deals with them.  **Answered by Nathan the same day and built in v0.1.20:** ten ticks out of line of sight ends an enemy's engagement.
2. **A hero who falls within sight of the tube meets the skeleton at once.**  The clone steps out in its view.  **Answered by Nathan after his play-test and built in v0.1.21:** a hero fresh out of the tube is unseen until the first move, and waiting keeps it.
3. **The game can no longer be lost.**  The old win rate is now read as "won with no death."
4. **The alert trap with nobody near** spawns its enemies on floor never seen.  Once the whole map has been seen, they appear out of the hero's sight instead.

## Where the order was unclear

1. **Base gear is not listed anywhere per hero.**  The build keeps the Power Fist and the Ray Pistol.  The three power cards drop with the rest.  The pillars say powers are picked at character select, so they may belong with what a clone keeps.
2. **"Ranks" have nothing behind them yet**, so the clone keeps credits and base gear only.
3. **"R on the pile switches things out"** does not say how the card to leave is picked.  The build offers one thing from the pile at a time and takes a click on the card to leave.
4. **"Nearby" for the alert trap** has no distance.  The build uses 8 cells.
5. **"The right gear" for a trap** is read as carrying the Tool Kit.  No roll, and no mini game, which the order rules out.
6. **The skeleton** needed a head token and a card.  Both are cut from `m_skeleton.png`, which was already in the repo, so the "no new art" line holds.

## Clean up pass

Done in v0.1.19.  The "is down" ending was removed from the rules, the screen, and the types, since nothing can reach it.  Stale notes in the code and in the web test README were brought up to date.  The compiler reports no unused code.

## Optimization pass

**Measured from the build thread**, in a headless browser with no graphics card, so only the rules side means anything:

| What | Cost |
| --- | --- |
| One tick of the clock | 0.07 ms |
| One hero step with the enemies' answer | 0.04 ms |
| The board's and the hand's work each frame | 0.01 ms |
| Script memory | 22 MB |
| The script | 1.5 MB, 437 KB sent.  Nearly all of it is the engine. |
| All files | 3.7 MB |

Nothing in the rules needed speeding up, so nothing was changed.

**Not measured:** the drawing, on Nathan's main machine and on Cheese Block.  That cannot be done from a build thread.  Press P, walk the room, start a fight, open a card, and read the two numbers.  Sixty frames a second and a longest frame under about 20 ms is a clean bill.

## Code check by another AI

Optional in the order.  Not done.

## Known issues

* Tested in headless Chromium only.  Sound, Firefox, and Windows still need a person.
* An enemy's effects show as a mark and a log line.  Only the hero's show as cards.
* An opened container is tinted dull grey.  There is no open-lid art.
* A pile is hidden while someone stands on it.
* The side door reuses the bulkhead art turned a quarter turn.

## Balance

Logged in [docs/difficulty-pass.md](../difficulty-pass.md), one row per version, and left alone.  The bot's figure went from 92 in 100 before the order to 38 in 100 with no death at the end of it.
