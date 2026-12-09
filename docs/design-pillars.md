# The SpaceCow Protocol: Design Pillars

**Document version:** v0.51
**Status:** Approved decisions from the 2026-12-05 design session, plus Nathan's calls since
**Companion docs:** [roster.md](roster.md), [lore-spine.md](lore-spine.md)

---

## Change log

| Version | Date | Change |
| --- | --- | --- |
| v0.51 | 2026-12-09 | Nathan's call on who makes the Z-Artifacts, in "Future expansions": Alex is the Z-Artifact creator. |
| v0.50 | 2026-12-09 | Nathan's revision to Z-Artifacts in "Future expansions": a hero scans the Z-Artifact and takes the scan back, the floor keeps its effect, and no bubble until the hero buys the gear that comes from it.  This replaces picking it up, the drop beside the corpse, and the two square bubble while carried. |
| v0.49 | 2026-12-09 | Nathan's idea, filed under "Future expansions" as a future addition and not for building yet: Z-Artifacts, a handful of weird devices that change the rules of a whole floor.  Claudia's offers on them are below the line. |
| v0.48 | 2026-12-07 | Nathan's name for the Grey minion, to end the mix-up with robot drones: the Grey Drone is now the Grey Punk ("lets do punk.  when we do their voices we'll lean into it.").  Renamed through this document, outside his quoted words. |
| v0.47 | 2026-12-07 | Nathan's correction on Mind for monsters, added to "Doors": "drone" crossed two meanings, robot and minion.  Grey Drones are minions with Mind 2, and the Toaster Drone, a robot, is Mind 0. |
| v0.46 | 2026-12-07 | Nathan's call on healing fountains, added to "Death and cloning": something that radiates healing each round to the squares immediately around it, a way to heal outside of gear, to be used rarely and placed carefully in later levels. |
| v0.45 | 2026-12-07 | Nathan's note, added to "Enemies" as a future idea and not for building: the floor is for monster tags only, and cursed gear can take a stat to 0 and kill. |
| v0.44 | 2026-12-07 | Nathan's rule on toughness tags, added to "Enemies": no tag can lower a monster to 0. |
| v0.43 | 2026-12-07 | Nathan's call on toughness tags, added to "Enemies" and "Death and cloning": a series of tags from weakened to extremely tough that go on any monster, a fresh and very weak skeleton on a first floor, one new skeleton per death, and a default cap of 2 player skeletons for the balance pass. |
| v0.42 | 2026-12-07 | Nathan's call after a death loop at the tube in the web test, added to "Death and cloning": a hero is invisible as soon as they spawn, the first step breaks it, and waiting does not. |
| v0.41 | 2026-12-07 | Nathan's call on losing engagement, added to "Patrols and being engaged": enemies shut behind a door that cannot reach the hero lose engagement, and 10 ticks out of line of sight resets it. |
| v0.40 | 2026-12-07 | Nathan's call: the skeleton that spawns in a dead hero's place is hostile.  The rules spine is written up as WO-002. |
| v0.39 | 2026-12-07 | Nathan's call on death, added to "Death and cloning": a skeleton spawns in the hero's place, the gear is a pile that is picked up by stepping over it, each death leaves its own pile, and quick items can be picked up the same way.  The second death open item is answered. |
| v0.38 | 2026-12-07 | Nathan's call on Mind for monsters, added to "Doors": drones have no mind, troopers and most non-psions are 2, and beasts are 1 unless they are psion based. |
| v0.37 | 2026-12-07 | Nathan's call on opening containers, added to "Containers and loot": containers open with R only, and R with a direction picks between neighbors. |
| v0.36 | 2026-12-07 | Nathan's call on doors, added to "Doors": an interact key, R, for chests and doors, R next to a door opens and closes it, running into a door opens it, and doors can be locked and trapped like chests. |
| v0.35 | 2026-12-07 | Nathan's call on being noticed, added to "Patrols and being engaged": stepping into view makes the enemies go "?", the hero gets one turn to back out of view, and after that it is "!" and engaged.  Each hero gets a sight range. |
| v0.34 | 2026-12-07 | Nathan's call on the clock outside a fight, added to "Patrols and being engaged": a universal tick, about once a second, drives everything outside combat, recharges and effects count the player's steps, and patrols stop once they see the player.  It replaces the earlier clock that moved when the hero acted.  His lean on stealth, vision distance over directional, is recorded as a lean. |
| v0.33 | 2026-12-07 | Nathan's idea for far vision, added to "The book, translated": some way to look into a room, by terminals and cameras, by mind powers, or by both. |
| v0.32 | 2026-12-07 | Nathan's call on the engine: the game stays on the web, on Phaser 4 and TypeScript.  The end goal is friends and family. |
| v0.31 | 2026-12-07 | Nathan's words on the engine, added to "Engine": the web test felt good, no desire for Steam and itch.io maybe, a low-end test machine, ElevenLabs for voices, sounds, and music, and optimization and clean up passes.  The engine for the real build is recommended and not yet confirmed. |
| v0.30 | 2026-12-07 | Nathan's answers, added to "The book, translated": the cow tally is the zone marker and rescuing all the cows is the goal, what engaged means and what breaks it, rooms reset and floors repopulate, vendor stock and buying back, and what treasure cards are.  Quest rewards and the repopulation time go to the balance pass.  Six open items are answered. |
| v0.29 | 2026-12-07 | Nathan's idea for quests, added to "The book, translated": objectives to do while rescuing a cow, which also help tell the story. |
| v0.28 | 2026-12-07 | Nathan's calls on the base, added to "The base": a Command desk for ranks, all of it needs art, the locker is set in size with no larger storage to buy, the inventory is not physically carried, and gear can be sold at the respective vendors. |
| v0.27 | 2026-12-07 | Nathan's call on the hub, added to "The book, translated" as "The base": the hero teleports back to it, it can be a screen, and it holds lore, cards, found gear, a locker, the armory, a seller of psion powers, and the scout master.  Rank costs go to the balance pass. |
| v0.26 | 2026-12-07 | Nathan's call, added to "Ranks": a rank survives death. |
| v0.25 | 2026-12-07 | Nathan's call on Mind points, added to "The book, translated" as "Mind and Body as levels": powers are not paid for with Mind, and some things need a high enough Mind or Body, reached through ranks or gear that raises stats. |
| v0.24 | 2026-12-07 | Nathan's calls on what limits an ability and on hero pairs, added to "The book, translated": gear is permanent and everything else runs on a charge, by recharge or by use, gear that disarms is for a scout or an engineer, and there are two heroes for each set of action.  His loose ideas on other ways into mind powers are marked as brainstorm. |
| v0.23 | 2026-12-07 | Nathan went through all the cards.  His translated abilities and hazards are added to "The book, translated" as "Abilities, translated" and "Hazards, translated," with a default of 2 until the balance pass.  The art each card needs is in the new card-art-list.md. |
| v0.22 | 2026-12-07 | Nathan agreed to the offers on patrol schedules, now in "Patrols and being engaged": room types own their routines, the map builds its schedule from the rooms it rolls, events interrupt the routine, and the clock outside a fight moves when the hero acts or after a few idle seconds. |
| v0.21 | 2026-12-07 | Nathan's call on patrols, added to "The book, translated" as "Patrols and being engaged": patrols move on their own until engaged with the hero, then the step-based default takes over, and a small "engaged" mark sits near the hero's card.  Schedules are in discussion and listed as open. |
| v0.20 | 2026-12-07 | Nathan's call on card art, added to "The book, translated": every card needs some type of art, rank cards might just need chevrons drawn in code, hazards might be small scenes, and cards are not animated. |
| v0.19 | 2026-12-07 | Nathan's call on the cow and the teleporter, added to "The book, translated": with a cow the hero teleports floor to floor only, never all the way back to base, and the panel says something rude about it. |
| v0.18 | 2026-12-07 | Nathan's call on leveling up, added to "The book, translated" as "Ranks": the hero buys ranks back at base, a rank is a card added to the stack, and it peeks out from under the hero's card. |
| v0.17 | 2026-12-07 | Nathan's answers, added to "The book, translated": more than one hero can handle traps, each in a different way, and a monster with gear shows as a card stack with the gear's name on a top edge.  How a hero with a cow moves between floors is now an open item. |
| v0.16 | 2026-12-07 | Nathan's first pass at translating the book into the roguelite, added as "The book, translated": card kinds, what the book's actions become, containers and loot, credits, powers, doors, movement, teleporters and the hub, monsters, hazards and active effects, traps, and stealth.  One open item is answered (credits do not drop on death), and new open items follow. |
| v0.15 | 2026-12-06 | Nathan's call on showing cover, added to "Sight and fog": holding X puts a glowing outline on every item that blocks shots. |
| v0.14 | 2026-12-06 | Nathan's call on cover, added to "Sight and fog": tall pieces, like the lockers, block shots, and small crates do not. |
| v0.13 | 2026-12-06 | Nathan's calls after playing v0.1.7, in "Board and cards": stats show as numbers and Body is no longer spread across boxes, the shield holds Defend dice, the cards use the blank card with the shield cut out and laid on, and a right click opens a card, gear cards included. |
| v0.12 | 2026-12-06 | Nathan's calls on the hero's card, added to "Board and cards": the hero card is also a place to store other info, Mind points stay, the card in the hand stays lean, and clicking it opens a dossier whose frame Nathan is drawing.  Three new open items follow from it. |
| v0.11 | 2026-12-06 | Nathan's calls on the enemy row and on difficulty.  "Board and cards": the row shows who is in the room, and an enemy that is not visible gets an unknown card, a card turned over, that changes to the correct card when revealed.  New "Difficulty": one pass once more of the enemies are in. |
| v0.10 | 2026-12-06 | Nathan's call on sight, added as "Sight and fog": the fog lifts by line of sight, and an area that has been revealed and is out of line of sight shows shaded. |
| v0.9 | 2026-12-06 | Nathan's call on diagonal steps, added to "Turns": a diagonal step costs one move, enemies use diagonals too, and a bump attack around a corner is a melee tactic.  Steps sit on keys the player can change. |
| v0.8 | 2026-12-06 | Nathan approved two card-motion offers, now in "Board and cards": a kill ticks the count down and the card leaves at zero, and a repeat sighting flies a small card into the card already in the row. |
| v0.7 | 2026-12-06 | Nathan's call on card motion, added to "Board and cards": card movement and control sell the style, an enemy's card spawns from its head and joins the enemy hand, and the card leaves when the enemy dies. |
| v0.6 | 2026-12-06 | Nathan is fine with a backup for dragging being worked out early.  Drag stays the main way to play a card. |
| v0.5 | 2026-12-06 | Nathan answered three open items in "Board and cards": keyboard movement and mouse drag for cards are the base for now, using a card is a turn and the enemies move too, and the enemy row shows one card per kind with a count. |
| v0.4 | 2026-12-06 | Nathan's calls on combat and the inventory limit, added to "Board and cards": drag gear to the target for ranged and for melee, bumping heads is a direct melee exchange, and inventory has no limit beyond what the screen art keeps readable. |
| v0.3 | 2026-12-06 | Added "Board and cards," set by Nathan: a basic field of head icons, the hero as the player's hand with a stack of cards trailing off it, no deck, drag a card to use it, and discovered enemies along the top.  New open items and offers follow from it. |
| v0.2 | 2026-12-05 | There are many cows, and the text now says so.  Open items updated for the lore spine: hero names are set, and Dr. Zenthraxa is the story boss and is never faced. |
| v0.1 | 2026-12-05 | First write-up of every decision locked in the kickoff session. |

---

## Approved

### Premise

A silly space alien and cow game.  Cows go missing, and rescuing them is the point of the game.  There are many cows.  It started from HeroQuest-style mechanics and has become a roguelike: HeroQuest's combat dice math, search actions, rooms revealed through fog of war, card feel, and the shop between adventures carry over.  How the search actions carry over was set on 2026-12-07: see "The book, translated."

### Core loop

Go in, collect loot, find a cow, get out.  Return to the Shop, buy gear, level up, then dive deeper to find the next cow.  Repeat until the big boss on the final floor is beaten.  The final floor depth is still to be decided.

### Players

* Solo.  The player chooses one hero.  The prototype offers four heroes to choose from.
* The build supports two players from the start: a list of players, a turn scheduler over every actor, per-player controls, and a camera that follows the active player.  No networking code yet.
* Two players come later, by hotseat or web connection.  They share one clock: every step by either player moves the world forward, so a player standing still can get ganked while the other runs around.
* Four players stay possible after two players work.

### Turns

* Step-based, in the style of Sword of Fargoal and Caves of Qud.  The player moves, then the enemies move.  Since 2026-12-07 patrols move on their own while the hero is not engaged: see "The book, translated."
* A wait key lets the player pass a turn on purpose.  Space is the likely key, pending testing.
* Diagonal steps are in.  A diagonal step costs one move, the same as a straight step.  Set by Nathan, 2026-12-06: "we'll do 1 move, but note enemies can use it too.  that means bump attacking around corners is a decent melee tactic."
* Enemies step and attack on the diagonal too.
* A bump attack on the diagonal around a corner is allowed, for the hero and for enemies.
* The diagonal steps sit on Q, E, Z, and C, and the player gets a way to map them to other keys.

### Sight and fog

Set by Nathan on 2026-12-06: "We'll want a LOS that had a FOG reveal, but then a shaded area for areas that are revealed but no LOS."

* The fog lifts by line of sight.
* Every part of the map is in one of three states.
  * Unexplored: under the fog.
  * In line of sight: fully lit.
  * Explored and out of line of sight: shown under a shade.
* His example is a shot from a classic roguelike: black where the map is unexplored, dim where it has been explored, and lit around the player.

Set by Nathan on 2026-12-06, on cover: "I think we should establish what items are tall, like the lockers, that block shots, and what are just small crates that shouldn't."

* Tall furniture blocks shots.  Low furniture does not.
* The lockers are tall.  Small crates are low.
* A proposed height for every other piece is in [room-asset-list.md](room-asset-list.md) under "Tall and low."  It is a proposal for Nathan to adjust.
* Holding X highlights what blocks shots.  "Lets add a command where holding down x highlights what can be hidden behind/blocks shots.  When holding x, items on the field have a glowing outline if they block shots."

### Difficulty

Set by Nathan on 2026-12-06: "We'll give everything a difficulty pass once we get more of the enemies in.  unless I find something impassible, going forward, simply note changes like this for a future difficulty pass."

* Difficulty gets one pass, once more of the enemies are in.
* Until then, a change that shifts the balance is noted in [difficulty-pass.md](difficulty-pass.md) and left alone.
* Something nobody can get past is the exception.

### Enemies

No game master.  The PC runs every enemy through enemy AI.

* Toughness tags, set by Nathan on 2026-12-07: "Lets create a series of tags that add weaken to extremely tough stats to any monster."  "Come up with a tier of toughness for each mob."
* The floor, set by Nathan on 2026-12-07: "We should note that no tag can lower a monster to 0.  If something has a body of 1 and it's fresh, it should still be 1."  A number that starts above 0 never drops below 1.  A number that starts at 0, like a Toaster Drone's Mind, is left as it is.
* The floor is for tags, not for gear.  A future idea, not built: "Now, gear with a -10 Body absolutely can kill you.  Not that we have that.  But that can be a future expansion... cursed gear."
* Age is toughness: "We'll assume the older they are the tougher they are."
* The ladder on offer, not yet reviewed by Nathan.  Names and numbers are placeholders for the balance pass, and live in `prototype/web-test/src/data/tiers.ts`.  Reach, Mind, and the block number do not change.

| Tag | Body | Attack dice | Defend dice | Sight | Credits |
| --- | --- | --- | --- | --- | --- |
| Fresh | -2 | -1 | -1 | -1 | half |
| Green | -1 | 0 | -1 | 0 | three quarters |
| (no tag) | 0 | 0 | 0 | 0 | as written |
| Seasoned | +1 | 0 | +1 | 0 | one and a half |
| Hardened | +2 | +1 | +1 | +1 | double |
| Ancient | +4 | +2 | +2 | +2 | triple |

### Death and cloning

* On death, the hero's gear stays on the floor where they died.  Something spawns with the corpse to guard it.
* The hero is cloned and goes again.  The cloner lives at the Shop, so every death routes back through the store to re-gear.
* Tube stations unlock before boss doors and at milestone floors.  Each dive starts from the deepest unlocked station.  Since 2026-12-07 a teleporter opens a panel to pick where to go: see "The book, translated."
* Set by Nathan on 2026-12-07: "A skeleton spawns in your place, unless we have some disintegration effect which we haven't added as a thing yet.  Basically, if a body, skeleton."
* "What happens to stuff.  It leaves a gear pile.  Stepping over it picks it up."
* A second death: "Dies nearby, another gear pile."
* A death while carrying a recovered pile: "Step on a gear pile and die, a gear pile is picked up, and now a new gear pile is made with all your new gear and your old gear."
* The same pick-up serves loose loot.  "This means we could throw some items which are auto pickups throughout the dungeon too.  Quick items that don't need opening a chest."
* With a full inventory, what does not fit stays on the floor.  "Yup.  Stays on the floor.  If a full inventory, you can press R to switch stuff out."
* "The skeleton is hostile.  It's an enemy."
* "The skeleton doesn't hold any of your gear, it'll be on the ground.  So you can lead it away and then step on your gear to get it."
* Fresh out of the tube, set on 2026-12-07 after Nathan's play-test: "I found myself in a deathloop at the teleporter.  Lets make a person invisible as soon as they spawn, and taking their first step breaks it.  Pressing space is fine.  That should help monsters path back to their respective areas."
* The skeleton's toughness, set on 2026-12-07: "The skeleton is a bit tough on a new start, but I think that's open.  Since it's a first floor in this test, it could be a fresh skeleton, so very weak."
* "Each death should spawn a new skeleton (so 2 deaths means 2 of them).  We'll set a max right now default 2 player skeletons but we'll add this to the balance pass later."
* Healing fountains, set by Nathan on 2026-12-07: "Something that radiates healing each round.  We could use the pillar in the first room, just put a green plus on it and a 9 square aura around it (immediately around it)."
* Why, and how often: "I'm aware of the exploit and yes, we'll use something like this rarely in later levels, carefully placing them when we get to them.  For the test, if things go bad, you have no way to recover so forces a reset.  This gives us a mechanic we were missing, which is a way to heal outside of gear."
* Provisional in the web test, not his calls: it heals 1 Body per step the player takes, it heals enemies standing next to it too, and it never runs dry.
* Credits do not drop when the hero dies.  The base gear stays with the hero too.  Set on 2026-12-07: see "The book, translated."
* The tube does not carry livestock.  Once the hero has a cow, they walk it out.
* Basic starter gear is free and has no resale value, so a hero is never stuck without equipment.
* Saving at any time is supported.  A death still respawns the hero without their gear.

### Maps

* Floors are built by logical randomizers, with a few hand-built set pieces dropped in.
* Teleporters replace stairs.  A classic teleporter-maze floor is a possible special level.
* Map size is free of board-game limits.
* A cow shows up roughly every three floors, with the exact cadence set in testing.
* Rooms come from sliced room kits (corners, edges, a mitered inner corner, and floor) and can be rebuilt at any size or shape.  A visible grid overlay is optional.

### Art

* House style is semi-serious sci-fi.  Card art carries the feel.
* Board pieces are headshot tokens derived from the card art, in the spirit of HeroQuest's monster chart icons.
* All enemies get recreated with new art.  The existing sprite sheets serve as concept material.
* AI-generated art is fine.  The art policy is whatever Nathan approves.
* Mara handles cheap volume.  Other models and the connected plugins (ElevenLabs, Creative Claw) are available for canon pieces, music, and sound.

### Board and cards

Set by Nathan on 2026-12-06.

* The field is basic: head icons for heroes, and fields of head icons for monsters.
* Full models are on monster cards that show up.
* The game plays like a variation of a card game, "which Heroquest was basically."
* "Your hand is basically your hero."  Trailing off the hero is a stack of gear, add-ons, and other things.
* A cow is a card.  "It's an easy way to show you have the cow too, you have the cow card in your inventory!"
* There is no deck.
* "Heroquest had spells, treasure cards and later, we can add other things as we see fit."
* To use a card, drag it to where you want to use it.  A potion goes on your own hero to heal, or on something else to heal that.
* This makes combat easy.  For anything ranged, drag the gear to the target.  The same goes for melee.
* "Bump heads and it's a direct melee exchange."
* Inventory has no limit.  A player should not end up with too much.  If one does, the cap is what the screen art demands to stay readable.
* Movement is by keyboard.  Cards are a mouse drag.  "For now, that'll be the base."
* A backup for dragging can be worked out early, and Nathan is fine with that.  Drag stays the main way: "I'll always be playing keyboard to move and mouse to target cards."
* Using a card is a turn, and it forces the enemies to move too.
* Party size is one at the start.
* To oppose the hand, all discovered enemies could sit at the top, like an enemy deck.  Click an enemy's card to learn about that enemy.
* Each kind of enemy gets one card, with a little number next to it for the count.  Five skeletons show the card and a 5.
* Card movement and control are needed for selling the style.
* As enemies appear, a small card could spawn from their heads, expand, and fill out the enemy hand.
* As they die, the card flies off, vanishes, or shrinks.
* A kill lowers the number on the card.  The card leaves only when the count reaches zero.
* When another enemy of a known kind appears, a small card flies from its head into the card already in the row, and the count goes up.
* The enemy row shows who is in the room.  "Lets set it so it's who is in the room."
* An enemy in the room that is not visible gets an unknown card.  The unknown card changes to the correct card when the enemy is revealed.
* The unknown card is a card turned over.  "This would be a good use of those card backs.  We could have cards turned over for the unknown."
* The hero's card holds more than the fight.  "The main hero card should also be a place we can store other info."
* HeroQuest's character sheet is the starting point for it.  When more room is needed, new card art can be asked of Nathan: "you can just ask me to create that."
* Stats show as numbers on a card.  Body spread across the template's twelve boxes was tried in v0.1.7, and Nathan set it back: "The body points were better as a number.  I'd rather see the stats and their number level."
* The shield holds Defend dice.  "The shield is good for defend dice.  I like that."
* The cards use the blank card with the shield cut out of the template and laid on.  "Maybe we use the blank card but cut out that shield and use it."
* Agreed by Nathan: the card in the hand stays lean.  It carries the picture, the name, the Defend shield, and the stats as numbers.
* Agreed by Nathan: the hero's card opens a dossier, a full-size personnel file with gear slots, currency, cows rescued, and a status line for things like poisoned or stunned.  "The expanded dossier is very good."
* A right click opens a card.  "Lets set right click to open the cards, this will allow us to then open up gear cards too."
* Gear cards can carry more flavor text later, for lore.
* Mind points stay.  "Keep the mind point.  We need it."  Mind shows as a number with the other stats.
* Nathan drew panel frames that match the card, for menus and expanded cards.  The dossier and the opened cards sit on them.
* Slay the Spire is a good guide for how this handles.  It is a reference for feel only, and everything in the game stays original.

### The book, translated

Set by Nathan on 2026-12-07.  He called it a ramble that gives direction, and he is going through the book to translate the rest.  Ideas he called a draft are marked as drafts.  Nothing in this section has been added to or filled in.

"The main focus is roguelite and we'll step away from the weird roll to move stuff."

What the book has, to carry across:

* A quest map, quest notes, an entrance, and an exit.
* Cards: treasure, gear, monster, abilities, and evil abilities.
* Abilities are powers and spells.  "Only certain heroes have access to these.  Those that don't get bonuses in other ways to offset."
* Evil abilities are random events that happen.
* "Everything has a card."
* Every card needs art.  "Since we have everything needing a card, we'll need some type of art for every single one.  Rank up might just need chevrons, which you can draw, but hazards might be small scenes to show on the card."
* Cards are not animated.  "I thought a moment on animated cards, but no, we'll leave them just cards."

What the book's actions become:

* Attack is already done.  "There is no ranged melee, just ranged."
* Casting a spell becomes ranged attacks and powers.
* Searching for treasure becomes unlocking things.  "There is no 'just search' ability."
* Searching for secret doors becomes secrets: "the ole' secret wall button or illusionary walls."
* Searching for traps: anyone can search, and only the right gear will work.  Some heroes get an advantage: "scouts get to bypass the mini game we come up with."
* Disarming a trap needs a tool kit and an unlock mechanic.  "I prefer skill over dice rolls, we'll think of an appropriate method."
* "We get to remove a lot of these and replace them with roguelite abilities."

Containers and loot:

* Lockers, chests, and the like become containers.
* Containers can be trapped, and that happens more and more as the hero goes down.
* Containers open with R only.  Nathan raised that opening on a bump "would be exploited as a trapped chest," and asked how a hero standing between two trapped chests would pick one.  His answer to the offer made: "I'm fine with making them exclusive to R.  R and Direction works."
* So running into a container does not open it.  R opens the one next to the hero.  With more than one next to the hero, R and a direction picks.
* Offers that came with it, not confirmed by him: a bump shows "R to open," a click can pick too, and Esc cancels.
* The Scout can disarm, and there might be a disarm trap spell.
* Roxie and the Scout can both handle traps.  "They just do it differently.  We don't have to limit to just one hero since we have 8."  Off the top of his head: one might be natural skill, and one might spawn with special gear.
* Rarely, a monster has gear.  The monster gets to use that item.
* The player can see that a monster has it.  "Maybe the card is under their card in a stack that the player can click to say 'oooh, he has a nice laser!'"
* How it looks, set the same day: "I see it like a card stack, with the monster and just enough of the gear with a small top edge showing the gear name.  Right click it and the card opens up."
* Loot can hold teleport location unlocks.
* Treasure cards "will just be gear, credits, serums, etc."

Credits:

* The hero gets credits for each monster killed.  "They don't pick it up, they just get it."
* Credits do not drop when the hero dies.
* The rest of the hero's gear drops on death, except the base gear.

Ranks:

* Leveling up is buying ranks.  "I'm thinking we mix it with the purpose they are given.  They head back to base, and they buy 'ranks' and that's the level up."
* "Ranks are cards like everything else.  You level up, you get a rank card, it's added to your stack."
* A rank card can peek out from under the hero's card, the way the gear does under a geared monster.
* A rank survives death.  "Otherwise we are starting them over and later on corpse runs impossible."

The base:

* In HeroQuest it is called the armory, and the player can just access it.  "For us, I think you teleport back there."
* "It doesn't have to be a room, it can be a screen."
* What the hero can do there, in his words:
  * "Read about lore on things you found"
  * "Look at cards"
  * "Adjust found gear"
  * "Put stuff in your locker, take stuff out of locker"
  * "Go to armory for gear"
  * "Go to mentalist for psion powers."  He typed "metalist" and confirmed "mentalist" the same day.
  * "Go to the scout master for thief stuff"
* Ranks come from the Command desk.  "Agreed on Command desk for ranks."
* All of it needs art.  "This means all this needs art too, we'll work out the display later."
* The locker is set in size.  "We don't want the MMO experience of buying a larger storage."
* "Your inventory is your inventory.  You technically don't 'carry' it as it's stored in either an electronic buffer or your head, whatever lore excuse you want to give it."
* The inventory limit stays as set: "we already set max to what the cards show and we can stick with that."
* Gear can be sold.  "They should be able to sell gear at the respective vendors."
* Vendors stock only certain loot.  "Agreed on vendor stock only certain loot."
* "We can also say rare loot sold gets put up for sale."
* "Accidental sales can be bought back same price right away but mark up after you leave."
* The store or command is not decided as a whole, and it has no name yet.  "We haven't even decided on the store/command."
* Rank costs go to the balance pass.  "We can put rank costs in balancing."

The cow tally:

* "This is the zone marker.  You rescue a cow, you now get to progress further.  That's clean."
* Rescuing all the cows is the goal.
* "It also now gives us a clear direction for later enhancement of endless mode."

Quests:

* Nathan, after looking over the set so far: "I think that's a pretty solid set.  It matches everything so far.  The only other thing we should add is quests."
* "We have a base, rescue cow.  But that's going to get old quick."
* "What if quests are objectives to do while they are rescuing cow.  Learning secrets, clearing areas, they also help us tell the story."
* He put it as a "what if."  Who gives a quest is not set.
* Quest rewards: "we'll put in the balancing run."

Powers:

* Ability and power users pick their powers when the player selects the character.
* There are none yet.  "We'll test and set that up later."

Doors:

* In the book every door starts closed and stays open once it is opened.  Here there is a way to close a door.
* There is an interact key.  "We already need an interact key for chests and stuff, how about R, since E is directional."
* "R next to a door opens and closes it.  Running into a door opens it."
* "Let's add that doors can be locked and trapped like chests.  A useful need for those keys you find."
* In the web test today R restarts the game, so the restart needs another key.
* "Once spotted, enemies who have a mind of 2 or more can open them.  Which suggests some enemies have a mind of 1."
* Mind for monsters, in his words: "We'll say beasts have no mind.  Drones have no mind.  We could later have psionic drones to oppose them, and they would have a mind.  Troopers do need some mind.  Most non psions are 2.  Beasts are 1 unless they are psion based."
* Confirmed by Nathan the same day: drones are 0, beasts are 1 unless they are psion based, and most non-psions are 2.  "Drones have no mind.  So 0.  Mind 0 doesn't kill, it just means... well... you're a drone."
* Corrected by Nathan later the same day: "that's a crossover term we discovered, from robot drone to minions.  Thats a cross of wires in english.  yes, they should have a mind of 2 as they are not beasts.  the toaster drone has a mind of 0."  So "drones have no mind" is about robot drones.  A Grey Drone is a minion and has Mind 2.  Mind effects, such as the sleep from Zeta Waves, do nothing to Mind 0.
* Monsters grouped in certain areas, like bathrooms and game rooms, might prefer their doors closed.  "If you open a door and do not disturb them for whatever reason, someone will come over to close the door."

Movement:

* Dice do not control movement.  "That's our action trigger."
* Each hero gets a movement skill.  It is one of the ways to give buffs.
* Draft idea: the Scout might move two squares per turn for a short time.

Teleporters and the hub:

* Stepping on a teleporter opens a panel to pick where to go.  It shows every floor and location the player has unlocked.
* With a cow, the hero can only teleport floor to floor.  "No teleports all the way back to the base."  Nathan chose this over stairs on every floor and over dropping the rule.
* The panel says so, and rudely.  His sample lines: "You're too fat!", "Molecular cohesion would occur!", and "You'll be 'The Fly'ed!"  They are samples, "or something like that," and the final lines stay original.
* The main adventure hub needs a name.  "Like store, armory, command, we'll spit ball this."
* Some rare locations may have special teleports later.

Monsters:

* Some monsters patrol.  The map spawn decides which, and a patrol follows basic logic, not a random design.
* Monsters do not search, do not use secret doors, and do not share a square.

Patrols and being engaged:

* Patrols move on their own until they are engaged with the hero.  "I think, for patrols, they move on their own until engaged with the hero, then they shift to the strategic movement default."
* Engaged means "an enemy is actively seeking and attacking a player."
* "There is no running timer."
* Sleep ends it, if there is only one enemy.  "Sleep an enemy and run resets an engage, but just running in circles never breaks engage."
* "Using a teleporter breaks engagement.  A full room after you?  Teleport somewhere else."
* Losing them, set later the same day, after the web test showed a hero behind a shut door stayed engaged for good: "Shutting a door and they are unable to reach you means they lose engagement.  I think out of LOS for 10 ticks can reset engagement.  That also fixes a few stealth elements."
* After that the enemies "hang for a moment and return to their respective spot."
* "Going back to the store resets any remaining rooms."
* "Floors can repopulate after a set time.  We'll mark that for balancing."
* Being noticed comes before being engaged.  Nathan, on the idea: "I think what you are pointing to is the Metal Gear !, and an alert timeframe."
* "On the noticed, I say, one turn.  You got 1 turn to back up.  That means stepping into view accidentally gives you a single moment to respond.  Get into the shadows next turn or you are engaged."
* The order of the marks: "You step into view, the enemies go ?, you back up."  A "?" is noticed.  A "!" is engaged.
* Searching also shows a "?".  "Searching ?.  I agree."
* With nowhere to go, there is no warning.  "We can even assume if they are 2 squares away from any shade, it's an immediate ! because we know they can't get there."  Confirmed by Nathan: the 2 squares are measured from the hero to the nearest shade.
* Each hero gets a sight range.  "This also implies that we need to give each hero a sight range.  A bonus for scout types.  And for goggles or similar gear."
* What it opens up later: "moving troops around, allowing for some more stealth or timed actions."
* The handoff between the two is crisp.  "Handoff is crisp, agreed."
* Patrols move on their own in the fog and in the shaded areas, which is out of the hero's sight.  Asked whether that is where it happens, Nathan answered: "Fog shade."
* "Once engaged, everything is timed.  A hero needs to not be engaged for this to occur."  "Timed" here means the step-based turns in "Turns."  Patrols only move on their own while the hero is not engaged.
* The player is told.  "We should put a tiny <engaged> near the hero card to show active combat so they will know."
* More lively mechanics can be built on this: "troops get inspections from commanders, monsters go to a messhall to eat, wandering monstrosities terrorizing everyone."
* Schedules: "Schedules we can time to certain events and rooms."
* Agreed by Nathan, on the offers made to him in the project chat: "Agreed.  I like your takes here."
  * Room types own their routines: the mess hall at mealtime, the barracks at lights-out, and the commander's office sends the inspections.
  * The procedural map builds its schedule from the rooms it rolls.
  * Events interrupt the routine: alert traps, hazards, and the cow pickup.
  * Replaced the same day by the universal tick below: outside a fight, the clock moves forward when the hero acts, or after a few idle seconds.
* The universal tick, set later the same day.  "We should set a universal tick.  Like once a second.  That'll control every movement and speed of anything outside of combat."
* Recharges and effects count the player's steps.  "Since this is outside the player, I think recharges and effects are still based on the player's movement.  Step and you get hit with the effect, step again and it goes off a second time."
* "This means walking through a cloud goes off each step in the cloud, not a constant tick."
* "Patrols stop once they see the player."
* "Only Engaged drives this.  Using a camera or watching people move around when not engaged is fine.  LOS does not mean immediately engaged."

Abilities, translated:

Set by Nathan on 2026-12-07: "I went through all the cards.  Here are my translations."

"These can be mind powers or equipment triggers.  All should be trigger, or temp.  Unlike gear, which simply takes effect when you have it."

| Ability | His words |
| --- | --- |
| Teleport Home | |
| Stun | "Monster loses a few turns." |
| Direct Damage | "Mind Blast, electrical discharge, Mcguffin Gun, we could theme this to all sorts of things depending on the creature/monster/hero." |
| Cloaking | "Move unseen (stealth mechanic), mind power or gear." |
| Heal | "We already have a healing serum.  A mind power would be good too.  (Mind over matter.)" |
| Create Portal | "Unlike a teleporter, this simply creates a door where one didn't exist." |
| Personal Shield | "Basically rock skin." |
| Zeta Waves | "Sleep.  Both on the hero as a trap or on the monsters." |
| Energetic Step | "Move several steps to the monster's 1.  Some monsters might have this too!  We'll use that rarely." |
| Random Door Key | "Open any door in advance and Line of Sight (LOS)." |
| System Defence | "Summons a random droid to do a lot of damage to one target and then leaves." |
| Fire Grenade | "Everything in a set area, hero included, gets burned and gets a dot.  We'll add how much to the balance pass, default 2 turns." |
| Mind Storm | "Same as fire grenade but a psion power." |
| INJECTION X | "Roll attack twice, goes away when no longer engaged.  Psion will have a power similar." |

Charges, set the same day:

* Triggered abilities use both a recharge and uses.  "We'll use both recharge and use.  The healing serum is already a use."
* Off the hip, as examples: "room scanners, map revealers, one time use disarms."
* "We already have the defined difference.  Gear is perm, everything else charge."
* "A gear that disarms would be powerful, perfect for a scout or engineer.  Others don't get that."

Mind and Body as levels, set the same day:

* Powers are not paid for with Mind points.  "Currently, players can just use any power as often as they can.  I think we keep that logic."
* "But some things need the right level.  Increased mind or increased body."
* "That means getting something really high level needs ranks or gear that increases your stats."
* Claudia's reading: a rank can raise a stat, since ranks are one of the two ways he names to reach a higher level.

Hero pairs, set the same day:

* "We'll decide who gets mind powers."
* "I prefer to have 2 heroes for each set of action.  2 psion types, 2 melee types, 2 ranged types, 2 support types."
* "We kinda already have this as a general, but this means if you want Psion, you don't always have to pick the same."
* Which hero sits in which pair is not set.

Brainstorm, in his words "just random thinking."  None of it is decided:

* Someone might get a way to use psion abilities.
* The experiments that wander: "maybe they are zombies but now have mind powers."
* "Mind Diodes" that any hero wears, for a temporary 3 mind powers "or something like that."

Hazards, translated:

He called these "some hazards," so the list is not closed.  "Going forward the default will be 2 till balance pass."

| Hazard | His words |
| --- | --- |
| Wandering Monster | |
| Paralyzing Cloud | "Room fills, anyone not with a gas mask or bubble helmet is stunned till it clears.  Default 2 rounds." |
| Zeta Waves | "Hero sleeps a set round.  Default 2." |
| Fire Storm | "Everything in a room burns." |
| Command | "Hero becomes under the computer's control.  Enemies treat him as ally for those turns unless engaged and they still attack.  (Brutal on higher levels, we'll need some defense.  Gear or psion power.)" |
| Electrical Discharge | "Chained attack." |
| Fear | "Player or monster." |
| Disintegration | "Gear is lost.  Base gear unaffected and psion powers immune." |
| Mental Wipe | "Mind power is lost.  Gear unaffected, only affects psion or those with mental powers." |
| Inspection! | "Summons a commander and some minions to do an inspection in the triggered area." |

Far vision:

* Nathan, as a sudden thought: "We need some type of far vision, some way to look into a room."
* "We can either do terminals and cameras, mind powers, or both."
* A look lifts the fog for good, and the area goes under the shade once the look ends.  "Lifts perm but shades it after it ends."
* Which of the ways in are used is not set.

Hazards and active effects:

* Hazards are events that occasionally happen.  The book's Chaos-style spells live here as random events.
* Active effects are cards that stack near the hero.
* Some carry timers and expire, like a temporary effect or a debuff.  Some are environmental, like poison clouds or a meteor storm.  "We'll work through these."

Traps:

* Damage: the trap hurts the hero.
* Alert: nearby enemies head that way.  If there are none, some spawn in the fog.
* Teleport: the trap sends the hero to a random spot on the map.  At higher levels it sends the hero across floors.

Stealth:

* Stealth can be a thing, as an ability, as gear, or as both.
* "You use it and it's temp, no sneaking stealth through the map."
* Who gets it, and from what, gets balanced later.
* His lean, put as a question: "We can either set vision distance or directional.  Directional adds all kinds of new mechanics so I say vision distance."  Not locked.

### Sound

Sound sells the world.  Nathan's list:

* Alien beeps and boops that sound real
* A 1970s retro disco feel
* Floors that creak
* The ambient echo of skeletons in suits in the next room or in the distance
* Echo near the teleporters
* The ting of a fluorescent light
* The skitter of small rodents, which can also appear as background animations
* The probe room has to be funnier than South Park's take, with less butt stuff

### Audience

Nathan, his friends, and the shop crowd: roughly 20 to 30 adults.  This is a learning project.

### Engine

A basic web test decides it.  The test is a single room with movement, ambient sounds, and basic combat.  If the result is still jank, the project targets another engine.

Set by Nathan on 2026-12-07:

* The web test's verdict: "After we worked through the bugs and got the basics done, it felt good."  Sound work and other things still factor in.
* Where it ships: "Right now, I have no desire for Steam.  Itch.io maybe."
* Sound: "Once we connect to ElevenLabs, voices, sounds and now, even music are at our fingertips."  He has a creator's account there.
* The test for the build: "If our current build can handle this without bogging down some systems, we should be good.  We can test on a few, even Cheese Block, my Beelink mini PC, which is about as simple as they come."
* On Godot: "Since I don't have experience here, I'll have to lean on your expertise.  If it might be better in the end, sure, now is the time."
* Upkeep: "We need to think about optimization passes and code clean up."
* Other AI can be used for code validation, and not only as helpers.
* The call: "We stick with web.  Phaser 4 and Typescript.  If we find something that works better as we go, I'll tell you."
* The end goal: "Friends and family.  If we have a decent polished product in the end, we'll consider Itch.io or our own private site."

### Relationship to Alpha2-Roger

The overlap with Alpha2-Roger is fine.  Alpha2-Roger is the passion project, and SpaceCow's board-game logic helps prove the idea.

### Test concepts (approved for testing only)

* A spawner in the style of Sword of Fargoal's stairs, tagged "if needed to increase monsters on a floor."  The stairs have since become teleporters.

### Future expansions

* Endless mode after the final boss is beaten.
* A traitor twist inspired by Betrayal at House on the Hill.  The traitor may have their own agenda against both the heroes and the monsters.  The details get worked out later, with rules of its own.

#### Z-Artifacts (future addition)

Set by Nathan on 2026-12-09.  He filed it himself: "You can now file this as a future addition."  Nothing here is built.

* Where it came from: "I don't know why we didn't see this before.  SCP.  Spacecow Protocol....Secure, Contain, Protect..... ha!"
* The name: "Lets call them Z-Artifacts.  That's very alien sounding."
* What they are: "I'll create a handful of weird things.  These will be devices, things, stuff people can gather that affect the entire floor."
* Who makes them: "This has been assigned to Alex.  She will be our Z-Artifact creator."
* On the floor: when the heroes enter a floor that has one, "they will immediately get a card with its effect."
* Spitball effects, his words: "keys may be backwards,  everyone loves each other, Everyone is Dog, and other weird things.  These are just spitballs, but you get the geist."
* Scan it, do not carry it.  His revision, later the same day: "after some thought, I think I have a better approach.  Instead of picking it up, you scan it, and get information on it, and you take the scan back.  The floor stays as that floor.  No bubble effect...until you buy the respective gear that comes from it."
* The reward, from his first pass: back at command there is "a full lore breakdown and experience/credits or maybe a rare item related to the SCP. as future gear."  With the revision, the scan is what goes back, and the gear is bought.
* Replaced by the scan: picking the Z-Artifact up, the drop beside the corpse on death ("it drops to the side and then affects the floor!"), and the draft bubble while carrying it ("the effect only affects you. and lets say, a two square distance around you").  The bubble now comes only from the gear.
* Open: whether a scan that has not been taken back is lost on death, like other gear.
* The love bubble: "we have to do the star wars thing where they run into a room of soldiers and ... if they have the love bubble, they all start making out.  and when I say making out,  just icons bumping into each other with heart emoji's  floating around and weird moans."
* Exception rules: "I think all of these each have exception rules."  Each Z-Artifact may break a normal rule.  The love bubble's bumping icons bend "characters are cards, no creature animation," and its exception rule covers that.
* How many: "I'll probably only have 5 or 6.  so we don't have too many rule breakers."

---

## Open

* Cow cadence tuning
* Final floor depth and the big boss.  The big boss is someone other than Dr. Zenthraxa, who is the story boss and is never faced.
* "Alien orcs": the Greys reworked, or a separate brute race
* Which boss beast goes in the prototype
* Canon render picks for the Scout and the Psion
* Stats for heroes and monsters
* Monster names.  Hero names are set in [roster.md](roster.md), and the story is set in [lore-spine.md](lore-spine.md).
* Scope of the web test
* Which melee gear a bump uses when the hero holds more than one
* How valid targets are shown while a card is dragged
* What an enemy's card does when its count reaches zero: fly off, vanish, or shrink
* Each hero's Mind number.  For a hero, Mind is a level that some things need.  For enemies, a Mind of 2 or more opens doors, so each monster needs a Mind number too.
* The name of the currency.  Nathan wrote "credits" in his own words on 2026-12-07.
* The name of the main adventure hub
* What each rank gives.  What a rank costs is set in the balance pass.
* How big the locker is
* How the base and its sellers are shown, and their art
* Quests: who gives them, and which ones there are
* Which heroes have powers, the powers themselves, and the bonuses that offset them for the heroes without
* The trap and unlock mini game, and the tool kit
* Which key restarts the game, now that R is the interact key
* Each hero's movement skill
* Each hero's sight range, and each monster's
* Who gets stealth, and from what
* Far vision: terminals and cameras, mind powers, or both
* How the active effects cards work
* The art for each new kind of card.  What is on hand and what is needed for the abilities and hazards is in [card-art-list.md](card-art-list.md).  Traps and active effects wait until they are named.
* The Mind or Body level each power and piece of gear needs
* Which hero sits in which pair: psion, melee, ranged, and support
* The defense against Command: gear or a psion power
* The rude lines the teleporter panel shows a hero who holds a cow
* The shape of the dossier frame: on its side like a folder, or upright like a card

---

> **Everything below this line is a suggestion from Claudia.  None of it is approved.**

### Suggested: playing cards

Offers that build on "Board and cards."  Each one is optional.  The base is set by Nathan: keyboard movement and mouse drag.  A backup for dragging is welcome, and "Click, then click" is the offered form of it.  The number keys are an extra on top of the base.

* **Click, then click.**  Click a card, then click the target.  It gives a second way to play a card for anyone who finds dragging awkward.
* **Valid targets glow** while a card is held.
* **Number keys pick a card.**  Movement is step by step on the keyboard, so a key per card lets one hand stay there between steps.
* **Enemy cards are targets too.**  Drop a card on an enemy's card at the top when that enemy is in reach.  A card is a bigger target than a head icon.
* **Gear stays, one-shots leave.**  A weapon or a suit stays in the stack when used.  A potion leaves the stack when used.
* **A readied weapon.**  The melee card nearest the hero in the stack is the one a bump uses.  Reordering the stack changes it.

Card motion is motion of the interface.  It fits the approved rule that heroes and creatures get no animation.

Two approved rules already fit the stack:

* On death the gear stays where the hero died.  The stack of cards is what drops, and it becomes the gear pile.
* The tube does not carry livestock.  A hero holding a cow card walks out.

### Suggested: suspend saves

Make "save at any time" a suspend save: save and quit, and loading resumes the game and consumes the save.  This keeps players from reloading to dodge a death, which keeps the death penalty meaningful.

### Suggested: factions in the engine

Every unit belongs to a side, and every side has its own win condition.  Turn order handles three or more sides.  This lets the traitor expansion become a new faction with a new goal.

### Suggested: the logical randomizer

1. Build each floor as a graph first: start, rooms, branches, dead ends, the exit teleporter, and any special rooms the floor needs.
2. Lay the graph out as rooms from the room kits.
3. Dress each room by type using rules (a lab gets two to four benches along a wall, a specimen tank, and a terminal).
4. Run a validation pass: everything reachable, the cow reachable, the exit reachable.
5. Use seeded randomness so any floor can be reproduced for testing and bug reports.

### Suggested: sound as scouting

Positional audio pans by direction, muffles through closed doors, and echoes near teleporters.  Players hear radio static two rooms away and know Skeleton Spacers are there before the door opens.  This stacks with cowbell clues.

### Suggested: music beats

Low-key 1970s space funk while exploring.  When the cow is found, the disco ball drops and the track goes full four-on-the-floor for the run to the exit.

### Suggested: corpse runs

* The hero's corpse becomes a Skeleton Spacer guarding the gear pile, and its suit radio loops the hero's last words.
* The skeleton swings the hero's best weapon, so recovery difficulty scales with the gear.
* A hero who dies carrying the cow loses her to re-abduction, and she gets stashed a floor deeper.

### Suggested: Qud-style environment on a budget

* Tint variants: one painted head, color-shifted into several tiers of the same creature.
* Room-entry narration and a message log for deadpan flavor text.
* Searching always reports something, even when nothing is found.
* Tile states as overlays with one rule each: dark, sparking, venting gas, hull breach, coolant flood, a spilled-milk slick.
* Ambient audio beds by room type.

### Suggested: probe room options

* The Satisfaction Survey: an endless alien questionnaire.
* KYC, Know Your Cow: an invasive identity interview.
* The aliens just want to floss you, aggressively.

### Suggested: enemy targeting

Aliens prioritize the cow carrier and the cowbell.

### Suggested: teleporter spawner

The test-concept spawner fits the setting as a teleporter that beams in reinforcements.

### Suggested: Z-Artifacts

Offers on Nathan's Z-Artifacts idea in "Future expansions."  He said "these are good" on 2026-12-09 and has not picked any.

* Keep SCP as a wink.  Skip SCP-#### style numbering in the game, so it does not read as SCP Foundation fan content.
* Lean toward effects that change the board over effects that swap the player's controls, like backwards keys.  A weird board is funny for a whole floor, and fighting the keyboard gets old fast.
* Mix the set: some blessings, some curses, some plain chaos.
* One Z-Artifact per floor at first.
