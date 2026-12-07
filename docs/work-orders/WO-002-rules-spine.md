# WO-002: The Rules Spine

**Work order version:** v0.3
**Status:** Built.  Signed off by Nathan on 2026-12-07: "placeholders are fine."  All six steps are in the web test, v0.1.13 through v0.1.19.  The report is [WO-002-report.md](WO-002-report.md).  Waiting on Nathan's play-test.
**Builds on:** the web test at v0.1.12, in `prototype/web-test/`
**Engine:** the web, Phaser 4 and TypeScript.  Set by Nathan on 2026-12-07.

---

## Read first

1. [docs/design-pillars.md](../design-pillars.md), above all "The book, translated," "Turns," "Sight and fog," and "Death and cloning."  Every rule below comes from there.  Where this order and the pillars differ, the pillars win.
2. [docs/structure-plan.md](../structure-plan.md): this order is Stage 1.
3. [docs/difficulty-pass.md](../difficulty-pass.md): balance is logged there and left alone.

## Goal

Put the rules decided on 2026-12-07 into the room that already exists, with the art that already exists, so they can be played before floors, the base, and new content are built on them.

## Ground rules for the build

* No new art is needed.  Chevrons and the marks are drawn in code.
* Every number not set by Nathan is a placeholder, labeled as one in the code and listed in the report.
* Every duration and every damage over time defaults to 2 until the balance pass.
* A change that shifts the balance gets a line in `docs/difficulty-pass.md`.  Nothing is retuned.
* The version number on screen bumps with every change.

---

## The six steps, in order

Each step ends in a playable build.

### Step 1: card kinds and charges

* Gear is permanent.  It takes effect while the hero has it.
* Everything else runs on a charge, by use or by recharge.  The Health Canister is already a use.
* A recharge counts the player's steps, in a fight and out of one.
* A card can need a Mind level or a Body level.  The data holds the level.  No card in the test room has to use it yet.
* A right click still opens any card.

### Step 2: active effects

* Active effects are cards that stack near the hero.
* Some carry a timer and expire.  Some are environmental.
* An effect counts the player's steps.  A hero in a cloud is hit once for each step in the cloud.
* To prove it in the room: one timed effect on the hero and one on a monster.  Which two are placeholders, picked from Nathan's ability list.

### Step 3: the interact key, doors, and Mind

* R is the interact key.
* R next to a door opens it and closes it.  Running into a door still opens it.
* Doors can be locked and trapped, like containers.  A found key opens a locked one.
* Monsters have a Mind number.  Grey Drone 0.  Grey Trooper 2.  (Corrected by Nathan after the order was built: the Grey Drone is a minion, not a robot, and has Mind 2.  The Toaster Drone has Mind 0.  Web test v0.1.40.)
* Once the hero has been spotted, an enemy with a Mind of 2 or more can open a door.  A Drone cannot.
* The restart moves off R.  The new key is a placeholder until Nathan names one.

### Step 4: noticed, engaged, and the tick

* Outside a fight, a universal tick of about once a second drives every movement.  Patrols move on it.
* Patrols move on their own in the fog and in the shade.  A patrol stops once it sees the player.
* Line of sight does not mean engaged.  A hero who steps into view is noticed, and the enemies show a "?".
* The hero has one turn to get back out of view.  After that the enemies show a "!" and the hero is engaged.
* If the hero is 2 squares or more from any shade, it is a "!" at once.
* Engaged means an enemy is actively seeking and attacking.  There is no timer.  Once engaged, the game is step by step, as it is today.
* A small "engaged" mark sits near the hero's card.
* What ends it: sleeping the only enemy and running resets it.  Running in circles never does.  A teleporter breaks it.
* When it ends, the enemies show a "?" while they search, hang for a moment, and return to their spots.
* Each hero and each monster has a sight range.  The numbers are placeholders.
* To prove it in the room: one patrol route for the corridor Troopers.  The route is a placeholder.

This is the largest change in the order.  It should get the most play before Step 5 starts.

### Step 5: containers, traps, and credits

* Containers open with R only.  Running into one does nothing.
* With more than one next to the hero, R and a direction picks.
* A locked container does not open without a key.  A trapped one opens and the trap goes off.
* Three trap kinds: damage, alert (nearby enemies head that way, and if there are none, some spawn in the fog), and teleport (a random spot on the map).
* Anyone can search for a trap, and only the right gear will work.  The mini game is not part of this order.  Until it exists, having the gear is the whole check.
* The hero gets credits for each monster killed.  Nothing is picked up.  The amount is a placeholder.
* The dossier shows the credits.
* Quick items lie on the floor and are picked up by stepping on them.

### Step 6: death

* A hostile skeleton spawns where the hero died.
* The skeleton holds none of the gear.  The pile is on the ground, so the hero can lead the skeleton away and then step on the pile.
* The hero's gear is left as a pile, except the base gear.
* The clone keeps credits, ranks, and base gear.
* Stepping over a pile picks it up.  With a full inventory, what does not fit stays on the floor, and R on the pile switches things out.
* Each death leaves its own pile.  A hero who dies while carrying a recovered pile leaves one new pile holding all of it.
* The test room has no base yet.  The clone starts at the tube station in the room.

---

## Out of scope

Floors and the floor builder, teleporters and the panel, the cow, the base and its sellers, ranks for sale, powers and movement skills, hero pairs, hazards as events, schedules by room type, far vision, stealth, the trap mini game, quests, monsters that carry gear, and any new art.

## Placeholders this order allows

| Placeholder | Why |
| --- | --- |
| Recharge lengths, credit amounts, sight ranges, patrol speed | The balance pass |
| Which effects, traps, and containers sit in the test room | Enough to prove each rule |
| The restart key | R is now the interact key |
| The "R to open" hint, a click to pick, Esc to cancel | Offers Nathan has not confirmed.  The build may include them, labeled. |

## At the end

Asked for by Nathan on 2026-12-07.

* A clean up pass over the code written for this order.
* An optimization pass, measured on his main machine and on the Beelink mini PC he calls Cheese Block.
* Optional: a code check by another AI.

## Test checklist (Nathan)

* Close a door on the Drones and they stay out.  The Troopers open it.
* Step into view and back out in one turn, and nobody comes.  Stay in view, and it is a fight.
* Watch the Troopers walk their route from the shade without being engaged.
* A recharge card comes back after the same number of steps in a fight and out of one.
* Open a trapped locker with R and take the trap.  Run into it and nothing happens.
* Die, come back, and take the pile back from the skeleton.
* **The call:** does the switch between the tick and the turns feel crisp.

## Report back

What was built in each step, the playable link, screenshots, every placeholder used, known issues, and anything in this order that turned out to be wrong or unclear.
