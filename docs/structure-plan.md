# The SpaceCow Protocol: Structure Plan

**Document version:** v0.2
**Status:** A proposal from Claudia for Nathan to reorder.  Nothing here is approved.
**Built from:** [design-pillars.md](design-pillars.md) v0.30 and its open list, and [master-art-list.md](master-art-list.md)

---

## Change log

| Version | Date | Change |
| --- | --- | --- |
| v0.2 | 2026-12-07 | Nathan's asks added: a clean up and optimization pass closes every stage, with a run on his low-end machine, and an outside code check is an option.  Stage 0 updated with his verdict on the web test. |
| v0.1 | 2026-12-07 | First proposal. |

---

## Where things stand

* The web test is at v0.1.12: one room and a corridor, one hero, two kinds of Grey, the hand of cards, fog by line of sight, and cover.
* The pillars hold the 2026-12-07 design: card kinds, charges, ranks, Mind and Body as levels, doors, patrols, being engaged, traps, the base, the cow tally, and quests.
* The engine is decided: the web, on Phaser 4 and TypeScript.

## The idea behind the order

Rules first, then places, then things to put in them.  Each stage can be played in the web test before the next one starts, and the early stages need no new art.

---

## Stage 0: the engine call

Decide whether the game stays on the web build.  Everything after this is built on the answer.

* Nathan, 2026-12-07: the web test "felt good," he has no desire for Steam, and itch.io is a maybe.
* Decided by Nathan, 2026-12-07: "We stick with web.  Phaser 4 and Typescript."  This stage is done.
* One check is left from his side: that the build with real sound does not bog down a simple machine.

## At the end of every stage

Asked for by Nathan on 2026-12-07: "We need to think about optimization passes and code clean up."

* A clean up pass over the code written in the stage.
* An optimization pass, measured on his low-end machine, the Beelink mini PC he calls Cheese Block, as well as on his main one.
* Optional: a code check by another AI.  "We can also use other AI if we need to.  Not just as sub agents but on code validation."

## Stage 1: the rules spine

Written up as a work order: [WO-002](work-orders/WO-002-rules-spine.md).  Every gap that held it up was answered by Nathan on 2026-12-07.

Built in the room that already exists, with the art that already exists.

| Order | Work | Why here |
| --- | --- | --- |
| 1 | Card kinds in the data: gear is permanent, everything else has a charge by use or by recharge.  Mind and Body as levels a card can need. | Every later card depends on this shape |
| 2 | Active effects cards near the hero, with timers | Stun, sleep, burn, and every hazard land here |
| 3 | Doors that close, and a Mind number on monsters | Small, and it changes how every fight plays |
| 4 | Being engaged, the mark near the hero's card, and patrols that move on their own outside a fight | The largest engine change.  It should be proven before floors and monsters are built on it. |
| 5 | Containers, the three trap kinds, and credits for kills | The loot loop |
| 6 | Death: the pile drops, the clone keeps credits, ranks, and base gear | Closes the loop |

## Stage 2: floors

| Order | Work | Why here |
| --- | --- | --- |
| 1 | The floor builder, with room types that own their routines | Patrols and schedules need rooms to belong to |
| 2 | Teleporters and the panel | The way between floors and back to the base |
| 3 | The cow card, floor to floor only with a cow, and the cow tally as the zone marker | The goal of a run |
| 4 | Rooms reset and floors repopulate | Needs more than one floor to mean anything |

## Stage 3: the base

The locker, the armory, the mentalist, the scout master, the Command desk for ranks, selling and buying back, and reading lore and cards.  It can start as a plain screen, since Nathan has said it does not have to be a room.  It comes after Stage 1 because it needs credits, ranks, and a gear list to sell.

## Stage 4: content

Heroes in their pairs, powers and movement skills, the 14 abilities, the 10 hazards, the wider monster set, monsters that carry gear, and quests.  This is the largest stage, and most of the new art lands here.

## Stage 5: the balance pass

Nathan's rule.  Rank costs, quest rewards, the repopulation time, and every default of 2 are settled here, once more of the enemies are in.

## Later

The trap mini game, the livelier schedules (inspections, the mess hall, wandering monstrosities), two players, endless mode, and the traitor.

---

## Decisions that hold up a stage

| Decision | Holds up |
| --- | --- |
| Which hero sits in which pair, and who has powers | Stage 4, and the character select |
| What each rank gives | The Command desk in Stage 3 |
| The Mind or Body level each thing needs | Stage 4 |
| How the base is displayed | Stage 3 art.  A plain screen can stand in. |
| The trap mini game | Nothing yet.  A trap can ask for the right gear and nothing more until the mini game exists. |
| Who gives quests | Stage 4 |

Not holding anything up: the hub's name, the currency's name, the locker's size, and the rude lines on the teleporter's panel.

## Art, in the order the stages need it

| Stage | Art needed |
| --- | --- |
| 1 | None.  Chevrons and the "engaged" mark are drawn in code. |
| 2 | Top-down wall pieces, the mitered corner, the two trap markers, a cow card |
| 3 | The base and its sellers, once the display is chosen |
| 4 | Mind power pictures, the four missing ability pieces, ten hazard scenes, the gas mask, and the monsters with no art |

The full list with what was opened is in [master-art-list.md](master-art-list.md).

---

## Where this order could be wrong

* Stage 3 could move ahead of Stage 2.  A base with a shop makes even one room feel like a loop, and it needs no floor builder.  It is after floors here because the teleporter is how the hero gets there.
* Stage 1 step 4 is the riskiest piece of code.  Doing it first would find trouble sooner.  It is fourth here because steps 1 to 3 are quick and make the room more fun to test it in.
