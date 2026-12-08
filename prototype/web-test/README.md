# Web test

**Version:** v0.1.29 (first playable, with twenty-eight rounds of changes)
**Work order:** [WO-001](../../docs/work-orders/WO-001-web-test.md), and since v0.1.13 [WO-002](../../docs/work-orders/WO-002-rules-spine.md)
**Design it follows:** "Board and cards" in [docs/design-pillars.md](../../docs/design-pillars.md), and "Door states" in [docs/room-asset-list.md](../../docs/room-asset-list.md)

The first real playable.  One room, one door, one corridor, one hero, five Greys.  It exists to answer the work order's question: does a browser deliver the feel of the game, or is it jank.

## Play the latest build

https://thetexasjack.github.io/SpaceCowProtocol/

Every push to `main` that touches this folder or `art/source/` rebuilds and republishes that page through the [Web test workflow](../../.github/workflows/web-test.yml).

Add `?seed=7` (any whole number) to the link to replay the same dice.  Add `?notitle` to skip the title screen and land on the old "Click to start" screen.

## What is playable

* **Steps and turns.**  Gunnery Sgt. Ermess moves one cell per key press.  Every action the hero takes is a turn, and every enemy that has seen the hero then takes its own.  Walking into a wall costs nothing.
* **Diagonals.**  Set by Nathan: a diagonal step costs one move, the same as a straight step, and the enemies use diagonals too.  A bump on the diagonal around a corner lands, for the hero and for the enemies, and it is a fair melee tactic.  Q, E, Z and C step on the diagonals.
* **Keys.**  K, or "change keys" in the controls list, opens the keys screen.  The eight steps and the wait are laid out like a compass, and each holds up to three keys.  Click a key, then press the new one.  The choice is kept in the browser, and the controls list follows it.
* **The board.**  Head icons only: the hero in a cyan ring, enemies in red rings, body points as pips under each head.  The board slides to keep the hero and nearby enemies in view.
* **The hand.**  The hero's card sits at the bottom left with the gear stack trailing off it: Power Fist, Ray Pistol, Electrical Discharge, Personal Shield, Zeta Waves, Health Canister.  The stack holds 8.  Every card shows whole at rest and grows when the pointer is over it.  No deck and no draw.
* **The cards.**  Every full card sits on Nathan's blank card front.  Set by Nathan: stats show as numbers, and the shield holds Defend dice.  The hero's card has the name, the picture, the shield, and Body, Mind and Attack as numbers, with a line under them that names what a bump is made with.  A gear card has its picture, its numbers and its rules text.
* **Mind.**  Set by Nathan: Mind points stay.  The hero's card shows Mind as a number beside Body and Attack.  No rule uses it yet.
* **Opening a card.**  Set by Nathan: a right click opens a card.  The hero's card opens the dossier, the hero's full sheet, on Nathan's wide panel.  A gear card or an enemy's card opens large on his tall frame, with its numbers, what it does, and its flavor text.  The open space under that text is for more lore later.  Any click, a right click or Esc puts it away.
* **Using a card.**  Press a card and drag.  The card stays by the hand and an arrow runs from it to the pointer.  The tip of the arrow is the placement point: put it on a target and let go.  Valid targets get a ring while the card is held, and the arrow takes the ring's color when it is on one.  The backup works too: click a card, then click the target.  Esc or a right click puts the card back.  Letting go on nothing costs no turn.
* **Bump to fight.**  Walking into an enemy is a melee attack with the card marked BUMP.
* **Ranged.**  The Ray Pistol reaches six cells and needs a clear line.  Set by Nathan: tall furniture, like the lockers, blocks the line, and small crates do not.  The lockers and the column stop the hero's shots and the Greys' shots alike.  The crate stack in the corridor stops neither.  While a ranged card is held, an enemy in reach with no clear line wears a grey "no" sign in place of a ring.  Point at it and the board draws a red line to whatever is in the way, and the hint names it.  Letting go there costs no turn.
* **What blocks a shot.**  Set by Nathan: hold X, and every piece that blocks shots wears a glowing outline for as long as the key is down.  Let go and the outlines fade.  It costs no turn, and the game plays on while the key is held.
* **The rat.**  While the rat is out and within the pistol's reach, it gets a ring like any other target.  The shot rolls the pistol's dice and costs the turn.  A hit sends the rat bolting.  Nothing is gained either way.
* **Healing.**  Drop the Health Canister on the hero's head or on the hero's card.  It is used up.  The pillar in the room is a healing fountain: stand next to it and each step gives 1 body back.
* **Loot.**  Stand next to a container and press R.  What is inside flies into the hand, and a trap on it goes off.  Things lying on the floor are picked up by stepping on them.
* **The enemy row.**  Set by Nathan: the row shows who is in the room.  The first sighting of a kind grows a card out of that enemy's head into the row along the top.  Each further sighting flies a small card in and bumps the count.  A kill ticks the count down, and the card leaves at zero.  Click a card in the row to read it.
* **Unknown cards.**  An enemy that is in the room and has not been seen gets a card too, dealt face down with a card back showing.  When the hero sees that enemy, its card turns over into the correct card.  A kind the row already shows flies into that card and bumps the count.  At the start, the Punk behind the lockers is one face-down card.  When the bulkhead opens, the two Troopers are dealt face down.
* **The door.**  The bulkhead never changes its picture.  Two lamps beside it tell the state: red lit for closed, blue lit for open, and the lamp that is off shows white.  The door opens on the step that moves into it, and R next to it opens and closes it.  The storeroom door is locked and wants a Door Key.
* **Sight and fog.**  Set by Nathan: the fog lifts by line of sight, and every cell is in one of three states.  A cell the hero has never seen is under the fog.  A cell in view from where the hero stands is fully lit.  A cell seen before and out of view now sits under a shade.  Seeing and shooting use the same line, so a shaded enemy is one the hero cannot shoot.  The shade fades in and out as the hero moves.  F is a test switch: it tries whole-room fog, with no shade, while the game carries on, and goes back on the next press.
* **Enemies.**  Three Grey Punks (melee) in the room.  Two Grey Troopers (ray rifles) and a Toaster Drone (plunger laser) in the corridor.  Outside a fight a clock ticks once a second and the Troopers walk a patrol.  An enemy that sees the hero shows "?", and "!" when it becomes a fight.  A fight goes step by step.
* **Dice.**  Each attack die hits on 4 or higher.  A hero defend die blocks on 5 or higher, a Grey's on a 6.  The side panel shows the last roll as dice, and the log keeps every line.
* **Sound.**  All of it is synthesized in code: the crackle of a failing tube light, the rat's skitter, the door hiss, steps, hits, misses, blocks, deaths, the ray, card sounds.  There is no background bed.  The hero is the listener, so a sound pans and fades by where it sits from the hero.  Corridor sounds are muffled while the door is closed.
* **Room life.**  Two overhead lights drop out and fight their way back on, and each catch is a snap in the sound.  Only their pools of light show on the floor.  No light flashes more than three times a second.  A rat runs along a wall now and then and stops for a breath on the way.  Nothing else on the board animates, and no creature or character does.
* **Win and death.**  A banner when every enemy is down.  Since v0.1.18 a death does not end the game: a clone steps out of the tube.  Backspace restarts.

## Controls

| Key or action | What it does |
| --- | --- |
| Arrows, WASD, or numpad 8 4 2 6 | Step, or bump an enemy to hit it |
| Q E Z C, or numpad 7 9 1 3 | Step on the diagonals, or bump on them |
| Space, or numpad 5 | Wait a turn |
| K | Open the keys screen and put steps on other keys |
| Drag a card onto a target | Use the card |
| Click a card, then click a target | The same, without dragging |
| Right click a card | Open it: the dossier for the hero, the large card for gear and for enemies |
| Esc or right click | Put a held card back, or close an open card |
| Hold X | Show what blocks shots: a glowing outline on every tall piece the hero has seen |
| Click an enemy card | Open it, the same as a right click |
| Click the hero card | Open the dossier, the same as a right click |
| 8 | Switch diagonal steps off and on, for the hero and the enemies.  A test switch. |
| F | A test switch.  Tries fog by whole room, then goes back to line of sight.  The game carries on. |
| B | A test switch.  Breaks the fight off, the way a teleporter will, so the search and the walk back can be seen. |
| P | A test switch.  Shows the frame rate and the longest frame.  P again hides it. |
| M | Sound on or off |
| R | Use what is next to you: open or close a door, open a container, use a key on a lock.  With two things in reach, press a direction after it. |
| \\ | At the ALL CLEAR banner: keep playing, for more testing. |
| Backspace | Restart.  A placeholder key: R is the interact key since v0.1.16. |

## Provisional calls

None of these are approved.  Each one is a default picked so the build could be played, and each is marked `PROVISIONAL` or as a placeholder in the code.

| Call | What the build does | Where to change it |
| --- | --- | --- |
| Showing valid targets | A ring on each valid target while a card is held, brighter under the pointer | `src/view/board.ts`, `showTargets` |
| The look of the targeting arrow | A curved trail of darts that walk toward the tip.  Dark off a target, the ring's color on one. | `src/view/arrow.ts` |
| Lights | Two overhead pools of light with no fixture picture.  The flicker and the crackle stay. | `src/data/levels.ts`, `lights` |
| The doorway | The walls beside the door run down to the bulkhead.  The bulkhead's wings lie along the room's north wall, and the left wing carries the lamps. | `src/view/board.ts`, the wall pass in the constructor |
| Shooting the rat | Any ranged card can take the shot.  It costs the turn, keeps the card, and gains nothing. | `src/game/world.ts`, `potShot` |
| The rat's pause | The rat stops for one and a half to two seconds partway along its run, so there is time to aim | `src/view/board.ts`, `runRat` |
| The fog switch | F tries whole-room fog and goes back to line of sight.  Enemies already found stay found, and no card is dealt again. | `src/game/world.ts`, `setFog` |
| A found enemy out of view | It stays on the board, dimmed under the shade, and its card stays in the row | `src/view/board.ts`, `syncShade` |
| The shade | The hull color at 56 in 100, with a fade of about a quarter of a second.  One cell's shade changes no more than three times a second. | `src/view/board.ts`, `SHADE_ALPHA`, `SHADE_MS`, `SHADE_HOLD_MS` |
| Furniture in view | A piece that covers more than one cell is seen whole, so the lockers never show half lit | `src/game/grid.ts`, `visibleFrom` |
| When a Grey wakes | When the hero sees it.  With line of sight that is often one Grey at a time. | `src/game/world.ts`, `look` |
| What counts as the room | Every cell the hero could walk to without opening a door.  The corridor joins the room once the bulkhead is open. | `src/game/world.ts`, `look` and `roomAround` |
| Which enemies are unknown | One that is in the room and has never been seen.  One that was seen and has stepped out of view keeps its face-up card. | `src/game/world.ts`, `look` |
| Which card back | `card-back-2.png`, the alien, for every unknown enemy.  Nathan named it.  One back for every kind of enemy is the build's choice. | `tools/slice-art.mjs`, `card-back-enemy` |
| How a face-down card arrives | Dealt in from above the row, never from the board, so the enemy's place stays unknown | `src/view/enemyRow.ts`, `dealUnknown` |
| Clicking a face-down card | Shows the back large with "Unknown" under it | `src/view/GameScene.ts`, `showUnknown` |
| Which pieces are tall | Nathan set the rule and two examples: the lockers are tall and small crates are low.  The rest is the build's proposal: the column, the tube station and the tape library are tall, and the crate stack, cargo case, canisters, console, generator and fallen gear are low.  The full list for every piece of room art is in [room-asset-list.md](../../docs/room-asset-list.md) under "Tall and low." | `src/data/props.ts`, `PROP_HEIGHT` |
| The view of what blocks shots | Nathan set the key and the glowing outline.  The rest is the build's choice: the outline is cyan and swells slowly, it shows on tall pieces the hero has seen and never on one still under the fog, walls and closed doors get none, and the hint line says what the glow means. | `src/view/board.ts`, `showCover` and `coverTexture` |
| Cover and sight | A tall piece stops a shot both ways.  Seeing and shooting use one line, so it also hides what stands behind it. | `src/game/grid.ts`, `opaque` |
| Showing a blocked shot | A grey "no" sign on the enemy, a red line to the blocker, and the reason in the hint and the log | `src/view/board.ts`, `showTargets` and `showStop` |
| The hand strip | 284 px tall on the 1080 px canvas, so a card at rest fits whole.  The board gives up 58 px for it. | `src/view/theme.ts`, `HAND_H` |
| A diagonal step past a wall corner | Allowed, the same as the bump.  Nathan's call names the bump.  Letting the step through as well is Claudia's reading. | `src/game/world.ts`, `step` |
| The keys screen | A code-drawn panel.  F, M, R, K, X and 8 stay with the game and cannot be given to a step. | `src/view/keysPanel.ts`, `src/view/keys.ts` |
| Which melee gear a bump uses | The melee card nearest the hero in the stack, tagged BUMP | `src/game/world.ts`, `readiedMelee` |
| An enemy card at zero | It tips and flies off the top | `src/view/enemyRow.ts`, `kill` |
| "Direct melee exchange" | The bump is one attack by the hero.  The enemy answers on its own turn, right after. | `src/game/world.ts`, `step` |
| Body points on the board | Pips under each head | `src/view/board.ts`, `setPips` |
| Door width | Three cells, so the bulkhead strip keeps its shape | `src/data/levels.ts` |
| Door lamps | Nathan's two measured places on the wall strip left of the hatch.  The boss door and exit hatch are not in this test. | `src/view/board.ts`, `DOOR_ART` |
| Grey Trooper | 3 body, 3 attack dice, reach 5, 2 defend dice.  Numbers picked for this test. | `src/data/monsters.ts` |
| Gear numbers | Power Fist 3 dice, Ray Pistol 2 dice at reach 6, Health Canister heals 4 | `src/data/gear.ts` |
| The canister's reach | It works on the hero or on anything alive next to the hero, enemies included | `src/data/gear.ts` |
| Loot | One cargo case holding one Health Canister | `src/data/levels.ts` |
| The card front | Every full card uses `Blank Futuristic Industrial Frame.png`.  Nathan named "the blank card."  Picking this file over the tall frame he sent later is the build's choice. | `tools/slice-art.mjs`, `card-front` |
| The hero's stats | Three numbers in a row between two thin rules, each under its word: BODY as now over full, MIND, and ATK.  ATK is what a bump rolls now. | `src/view/cards.ts`, `heroBlocks` and `statRow` |
| Mind | Ermess has 2, a number picked for this test.  Enemies show no Mind. | `src/data/heroes.ts` |
| The line under the hero's stats | "Bump:" and the readied melee card's name, or "bare hands" | `src/view/cards.ts`, `heroNote` |
| The shield | Cut out of `Blank Sci-Fi  Card Template.png` along its rim and laid over the lower left of the picture, with the Defend dice in it | `tools/slice-art.mjs`, `card-shield`, and `src/view/cards.ts`, `shieldBadge` |
| A gear card in the hand | The name on the plate, the picture, one line of numbers, the rules text, and a flavor line when there is room | `src/view/cards.ts`, `CardView` |
| An opened card | Nathan's tall frame, `Industrial Sci-Fi Parchment Frame.png`: the name, the picture, the shield for an enemy, the numbers, what the card does, and its flavor text | `src/view/expanded.ts` |
| Which clicks open a card | A right click on any card.  A plain click still opens the hero's card and an enemy's card, as before.  With a card held, a right click only puts that card back. | `src/view/hand.ts`, `cardDown` |
| The dossier's frame | Nathan's wide panel with a title bar, `Armored Sci-Fi Parchment Interface with Title Bar.png`.  He sent it for menus and expanded cards.  Using it for the dossier is the build's choice. | `tools/slice-art.mjs`, `panel-wide-title` |
| The dossier's layout | Three columns written straight onto the parchment: the picture and role, then Body, Mind, Defend, Attack and notes, then gear, cows rescued, credits and status.  "Credits" is a stand-in name.  Cows rescued and credits stay at 0 and status stays at "None," since the test has no rules for them. | `src/view/dossier.ts` |
| How the dossier opens | Like a card turned over: edge on first, then its full width | `src/view/GameScene.ts`, `openModal` |
| The small enemy cards | Still drawn in code | `src/view/cards.ts`, `drawMiniFace` |
| Type | The display face is Righteous (open license). | `src/view/theme.ts` |
| Gear pictures | The Power Fist is cut from Ermess's own sheet, so its edges are cut flat.  Nathan noted the need for a standalone fist.  The pistol and canister are cut from the gear sheets. | `tools/slice-art.mjs` |
| Sounds | Synthesized.  The work order leaves real effects as an open choice.  The light crackle is a first pass, at half its first level. | `src/view/audio.ts` |

## Where the build goes past the work order

WO-001 was written before the card direction was set, and it lists cards as out of scope.  This build follows the later approved "Board and cards" pillar instead.  The differences:

* Cards are in: the hand, drag to use, the enemy row.
* Tokens and cards use the pack 2 art in place of the two old sheets.
* Five Greys in place of three, so there is a ranged enemy to test against.
* The room is 10 by 7 as ordered.  The corridor behind the door is 14 by 2.
* The background critter from the bonus list is in, using the rat run loop.  The lighting bonus is left out: the lights cast a soft pool, and there is no light radius around the hero.  The shade over cells out of view comes from the sight rule and is a separate thing.

## Changes from Nathan's play-test notes (v0.1.1)

* **Drag.**  The card used to hang above the pointer, so the placement point was at the bottom of the card.  Now the card stays by the hand and an arrow points at the target.
* **Hand cards.**  The cards at rest ran off the bottom of the screen.  The hand strip is taller now, and every card shows whole.
* **Background hum.**  Removed.  Long 70s background tones come later and are not built yet.
* **Light sound.**  The ting is now a crackle: dry snaps with a short electric rasp, in time with the flicker.
* **Wall pieces.**  Set by Nathan: anything on a wall needs top-down art.  The porthole, vent, cracked panel and tube light fixture are drawn face-on, so they are out of the build until top-down versions exist.  The list of pieces to draw is under "Wall pieces" in [docs/room-asset-list.md](../../docs/room-asset-list.md).
* **Lights.**  With the fixture out, each light is a pool on the floor from a tube overhead.  Nathan's idea for suggesting light another way, such as a moving sun outside, is noted and not built.
* **Doorway.**  The walls beside the door stopped short of the bulkhead.  They now run all the way down to it.
* **The rat.**  A play-tester wanted to shoot it.  The Ray Pistol can now take the shot.
* **Fog switch.**  F used to restart the game, which dealt the enemy cards again and blanked the board.  It now changes the rule in place, and the fog fades in or out over the cells that change.
* **A sound bug.**  Some delayed sounds could let one sample through at full volume, which is a loud click at random.  Every sound now starts closed.

## Changes from the second round (v0.1.2)

* **Crackle.**  Half the level, on Nathan's ear.
* **A shot that would not fire.**  Ermess stood right behind the crate stack, which blocks the line, and nothing on screen said so.  Now a blocked enemy is crossed out while a ranged card is held, the board points at what is in the way, and the reason shows in the hint and the log.
* **Line-of-sight fog.**  F now shows what is in view from where the hero stands.  It used to keep every cell the hero had ever seen fully bright, so it showed nothing about the line of fire.
* **The rat.**  A shot at it needs a clear line, the same as any other shot.
* **Log.**  Pressing F again and again leaves one fog line in place of a stack of them.

## Changes from the third round (v0.1.3)

* **Diagonal steps.**  On from the start, on Q, E, Z and C.  Nathan's call: one move each, and the enemies use them too.  The cost sits in one constant, `DIAGONAL_COST` in `src/game/world.ts`.
* **Keys screen.**  Every step and the wait can be moved to other keys, and the choice is saved in the browser.
* **What it does to the fight.**  The Greys close in along the diagonal, so they arrive sooner.  The test bot, which walks in straight steps only, wins 80 games in 100 with diagonals on and 85 in 100 with them off.

## Changes from the fourth round (v0.1.4)

* **Sight and fog.**  Nathan's call, with a classic roguelike shot as the example: "We'll want a LOS that had a FOG reveal, but then a shaded area for areas that are revealed but no LOS."  Line of sight with the shade is now the rule a game starts with.  Whole-room fog stays on F as a test switch.
* **A steadier shade.**  Each cell keeps one shade that fades in and out.  A cell at the edge of a shadow waits a moment before it changes again, so a fast walk never makes it blink.
* **Furniture.**  A piece that covers more than one cell is seen whole.  The lockers used to show one corner shaded.
* **What it does to the fight.**  A Grey wakes when the hero sees it.  With line of sight the Troopers in the corridor come into view one after the other, so the hero often gets the first shot.  The test bot wins 92 games in 100 with line of sight and 80 in 100 with whole-room fog.  Its losses in the corridor fall from 82 in 400 games to 34.

## Changes from the fifth round (v0.1.5)

* **Who is in the room.**  Nathan's call: "Lets set it so it's who is in the room.  And if they are not visible, there is a unknown card that changes to the correct card when revealed."  The row now holds a face-down card for every unseen enemy in the room, and each one turns over when its enemy is seen.
* **Card backs.**  His words: "This would be a good use of those card backs.  We could have cards turned over for the unknown."  The face-down card shows `card-back-2` from his first archive.  v0.1.5 used a thumbnail of it, because the full-size file was not in the repository yet.
* **The row keeps its places.**  A card that is sent to a new place while it is still moving now turns toward the new place.  Two changes close together used to be able to leave a card in a stale spot.
* **Difficulty.**  Nathan's call: changes that shift the balance are noted for one later pass and left alone until then.  The list is [docs/difficulty-pass.md](../../docs/difficulty-pass.md).

## Changes in v0.1.6

* **The real card back.**  Nathan added his eight full-size card backs.  They are in `art/source/` and listed under "Card backs" in [art/README.md](../../art/README.md).  The face-down card is now cut from the full-size `card-back-2.png`, and the thumbnail is gone.

## Changes in v0.1.7

* **Nathan's card fronts.**  The card frames drawn in code are gone.  Heroes and enemies sit on `Blank Sci-Fi  Card Template.png`, and gear sits on `Blank Futuristic Industrial Frame.png`.  Both files are in `art/source/`.
* **The hero's card.**  Nathan agreed to a lean card in the hand: the picture, the name, Body in the twelve boxes, Defend in the shield, and Attack.
* **Mind.**  Nathan: "keep the mind point.  we need it."  The hero's card shows Mind as a short row of boxes.  Ermess has 2, a number picked for this test, and no rule uses Mind yet.
* **The dossier.**  Nathan: "The main hero card should also be a place we can store other info."  Clicking the hero's card now opens a dossier with the picture, vitals, gear, cows rescued, credits, status and notes.  He is drawing its frame: "I'll work on the dossier frame."  The one in this build is a placeholder.
* **A raised card stays on screen.**  The first card in the hand used to lose a few pixels off the left edge when it grew under the pointer.
* **The first archive.**  The rest of Nathan's first art archive is in `art/source/first-archive/`.  This build cuts nothing from it.

## Changes in v0.1.8

* **Nathan's panels.**  Nathan added three frames that match the card fronts: two wide panels and a tall one.  They are in `art/source/` and listed under "Panels and frames" in [art/README.md](../../art/README.md).
* **The dossier's frame.**  The dossier sits on the wide panel with a title bar.  The frame drawn in code is gone.

## Changes in v0.1.9

* **Stats as numbers.**  Nathan: "I don't like the body being spread out."  "The body points were better as a number.  I'd rather see the stats and their number level."  The hero's card shows BODY, MIND and ATK as numbers.  The pips in the twelve boxes are gone.
* **The shield stays.**  Nathan: "The shield is good for defend dice.  I like that.  so maybe we use the blank card but cut out that shield and use it."  Every full card is now on the blank card front, and the shield is cut out of the other template and laid on.
* **Right click opens a card.**  Nathan: "lets set right click to open the cards, this will allow us to then open up gear cards too.  We can then add some flavor text to them later for more lore."  Gear cards open now, on his tall frame, and so do enemy cards.
* **The dossier.**  Nathan: "The expanded dossier is very good."  It is unchanged.

## Changes in v0.1.10

* **Tall and low.**  Nathan: "I think we should establish what items are tall, like the lockers, that block shots, and what are just small crates that shouldn't."  Each kind of piece now has a height, in one table.  A tall piece stops a shot and a low piece does not.
* **The crate stack is low.**  It is three cases, about waist high, and the build reads it as his "small crates."  A shot from right behind it now reaches the Troopers, and their shots reach the hero there.  The corridor has no cover any more.
* **The tube station is tall.**  It stands in a corner, so no shot in this level changes.
* **The list.**  A proposed height for every piece of room art is in [room-asset-list.md](../../docs/room-asset-list.md) under "Tall and low," for Nathan to adjust.
* **A small fix.**  The hint used to say "The lockers is in the way."  It says "are" now.

## Changes in v0.1.11

* **The Health Canister's picture.**  Nathan: "A small nub of the other asset is there and need to be removed."  The cut took in the edge of the piece beside the canister on the gear sheet.  The cut is tighter now and starts in the empty gap between the two.
* **A check in the slicer.**  The build now stops when a cut holds a small separate bit of another picture, and names the piece.  Every other cut was checked and is clean.

## Changes in v0.1.12

* **Hold X to see what blocks shots.**  Nathan: "Lets add a command where holding down x highlights what can be hidden behind/blocks shots.  When holding x, items on the field have a glowing outline if they block shots."  Every tall piece the hero has seen gets a glowing outline while X is down.  X now stays with the game, so the keys screen will not give it to a step.
* **The controls list.**  It has a line for X.  The log gives up one line of room for it.
* **A standalone fist.**  Nathan: "note the need for a standalone fist."  The need is written down in [room-asset-list.md](../../docs/room-asset-list.md) under "Outside this list."  The Power Fist card keeps its crop of Ermess's fist until that picture exists.

Noted for later and not built:

* A melee bonus for Gunnery Sgt. Ermess as a character trait.
* A dev screen with a monster spawner, as a list to click and drag from.  Slated for the full build.
* A creature visibility setting: only creatures in view are shown on the board.  Slated for the full build.  Its unknown card is in as of v0.1.5.
* Sleeping monsters shown with a series of tiny rising Z's.  Slated for the full build.
* A centering pass on every icon, so they line up.
* More flavor text on gear cards, for lore.
* A standalone Power Fist picture for its card.  It waits on the art.

## Changes in v0.1.13: noticed, engaged, and the tick (WO-002, step 4)

Step 4 of WO-002, built first at Nathan's ask: "since step 4 is the trickiest to code.  We could test it now with our current setup.  We have two guys in a hall."

* **The tick.**  Outside a fight, a clock ticks once a second and moves everything but the hero.  The hero moves freely.  A hero's step outside a fight moves no enemy.
* **The patrol.**  The two corridor Troopers walk the corridor as a pair, end to end and back, one step a tick.  They walk behind the closed door and in the fog.
* **Noticed.**  An enemy that sees the hero stops and shows a "?".  The hero has one move to get out of its sight.  Out of sight in that move, and it goes back to what it was doing.
* **Engaged.**  Still in sight after that move, and the enemy shows a "!".  The game goes step by step, as it did before.  An "ENGAGED" tag sits over the hero's card.
* **No warning with nowhere to go.**  When no cell one step from the hero is out of the enemy's sight, it is a "!" at once.
* **Sight ranges.**  Ermess sees 9 cells, a Trooper 6, a Punk 4.  The fog now lifts only as far as the hero sees.
* **Breaking off.**  `B` is a test switch.  It breaks the fight off the way a teleporter will.  The enemies show a "?", look around for 2 ticks, and walk back.  One that still sees the hero picks the fight back up.
* **Enemies out of view are not drawn**, unless they are in the fight.

Placeholders and picks in this step, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| Sight ranges | Ermess 9, Trooper 6, Punk 4, measured as a circle | `sight` in `src/data/heroes.ts` and `monsters.ts` |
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

## Changes in v0.1.14: card kinds and charges (WO-002, step 1)

* **Gear is permanent.**  The Power Fist and the Ray Pistol are gear.  They can be used on any turn.
* **Everything else runs on a charge**, by uses or by recharge.  The Health Canister has one use, as before.
* **A recharge counts the player's steps**, the same in a fight and out of one.
* **One recharge card to prove it:** Electrical Discharge, in Ermess's stack from the start.  Ranged, 4 cells, 4 attack dice, back after 6 steps.  While it recharges it sits under a veil with the steps to go.
* **A card can need a Mind or a Body level.**  The data holds it (`needs` on a card), and the rules check it.  No card in the room sets one.
* The small line on a card now says how it is paid for: `GEAR   RANGED`, `ONE USE`, `RANGED   RECHARGE 6`.

Placeholders and picks in this step, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| The recharge test card | "Electrical Discharge", from his Direct Damage line.  4 dice, reach 4, 6 steps.  Its picture is the lightning orb from `g_various_2.png`. | `src/data/gear.ts`, `tools/slice-art.mjs` |
| What counts as a step | Every turn the hero takes: a step, a wait, a bump, a card.  The use that starts a recharge does not count toward it. | `countStep` in `world.ts` |
| The Body level | Read as the hero's full body points | `meetsNeeds` in `world.ts` |
| The look of a recharging card | A dark veil with the steps to go.  A card with more than one use left shows a count. | `setCharge` in `src/view/hand.ts` |

## Changes in v0.1.15: active effects (WO-002, step 2)

* **Active effects are cards that stack near the hero.**  Each one on the hero is a small card over the hero's card, with the steps it has left.  A click opens it.
* **An effect counts the player's steps.**  The clock never runs one down.  An effect that hurts goes off once for each step, and never on the tick.
* **One timed effect on the hero:** Personal Shield.  2 more Defend dice for 2 steps.
* **One timed effect on a monster:** Zeta Waves puts one enemy within 4 cells to sleep for 2 steps.  It wears a "z".  Asleep, it does nothing and sees nothing.
* **Sleep and engaged.**  Sleeping the only enemy in the fight ends the fight, and the clock runs again.  When it wakes it looks around with a "?".  If the hero is still in its sight, it notices all over again.  This is Nathan's "Sleep an enemy and run resets an engage."
* An effect with no timer, like a cloud, is in the rules and tested (`burning` in `src/data/effects.ts`).  Nothing in the room gives it.

Placeholders and picks in this step, none of them Nathan's:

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

## Changes in v0.1.16: the interact key, doors, and Mind (WO-002, step 3)

* **R is the interact key.**  R next to a door opens it and closes it.  Running into a door still opens it.  Opening and closing are each a turn.
* **The restart moved to Backspace.**  A placeholder until Nathan names a key.
* **A door will not close on someone standing in it.**
* **Monsters have Mind.**  Grey Punk 0, Grey Trooper 2.  An enemy's card shows it.
* **Once it has spotted the hero, an enemy with Mind 2 or more opens doors.**  Opening one is its move.  A Punk never does: close a door on the Punks and they stay out.
* **A locked door.**  The storeroom at the east end of the corridor is new, and its door is locked.  The Door Key is in the cargo case at the west end.  R at the door spends the key.  Running into a locked door does nothing.  Nobody opens a locked door without a key, enemies included.
* **Doors can carry a trap** in the data (`doors` in `src/data/levels.ts`).  The traps themselves come with step 5.
* **R and a direction.**  With more than one thing in reach, R asks which one and the next direction key picks.  Esc cancels.  The room has no spot where that happens yet.  Containers join in step 5.

Placeholders and picks in this step, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| The restart key | Backspace | `GameScene.onKey` |
| "Once spotted" | Read as: the enemy has been in a fight with the hero at some point | `spotted` and `opensDoors` in `world.ts` |
| The key | A card with one use, "Door Key", with the keypad remote from `g_various_2.png` as its picture.  Any key opens any lock. | `src/data/gear.ts` |
| Running into a locked door | Does nothing, key or no key.  The lock wants R. | `step` in `world.ts` |
| The storeroom | Four cells by two past a side door.  Empty but for the generator, until step 5. | `src/data/levels.ts` |
| The side door | The same bulkhead art turned a quarter turn and cut short | `buildDoors` in `board.ts` |
| The padlock | Drawn in code over a locked door | `buildDoors` in `board.ts` |

Something this step shows about the rules as set: a hero who shuts a door on the Punks is safe from them and stays engaged, since nothing but Sleep or a teleporter ends a fight.  The game stays step by step until the hero deals with them.  Answered by Nathan in v0.1.20: ten ticks out of line of sight ends it.

## Changes in v0.1.17: containers, traps and credits (WO-002, step 5)

* **Containers open on R.**  Stand next to one and press R.  The lockers, the cargo case in the corridor and the two cases in the storeroom are containers.  What is inside goes to the stack.  An opened one goes dull.  Running into a container does nothing.
* **R and a direction now has a spot.**  In the storeroom the two cases stand side by side.  Between them R asks which one, and a direction key picks.
* **A locked container.**  The strongbox has a padlock.  R spends a Door Key on it.  A second key is in the lockers.
* **Three traps.**  Damage (the lockers): the hero takes 2.  Alert (the supply case): enemies within 8 cells head for the spot, and if there are none, two Punks spawn in the fog and come.  Teleport (the strongbox): the hero lands on a random open cell, and a fight in progress breaks off.
* **The right gear disarms a trap.**  The Tool Kit lies on the storeroom floor.  With it in the stack, a trap is found and does nothing.
* **Quick items.**  Stepping onto something on the floor picks it up.
* **A full stack.**  The stack holds 8 cards.  What does not fit stays on the floor where the hero stands.
* **Credits.**  A kill pays (Punk 5, Trooper 10), and so do some containers.  The total shows in the side panel and in the dossier.
* **The loot comes before the trap**, so a teleport trap does not leave the loot behind.

Placeholders and picks in this step, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| Trap damage | 2 | `TRAP_DAMAGE` in `world.ts` |
| How far an alarm carries | 8 cells | `ALERT_RANGE` in `world.ts` |
| What an alarm spawns | 2 Grey Punks, on floor never seen, or out of sight when none is left | `alertSpawn` in `src/data/levels.ts` |
| Who answers an alarm | Enemies that are not in a fight and not asleep.  They walk to the spot, look around, and go back. | `raiseAlarm` in `world.ts` |
| The teleport trap | Any open floor cell on the map.  It breaks a fight off, the way a teleporter does. | `teleport` in `world.ts` |
| Disarming | Carrying the Tool Kit is the whole check.  No roll, and the kit is not used up. | `hasTrapGear` in `world.ts` |
| The stack limit | 8 cards, base gear included | `HAND_MAX` in `world.ts` |
| Credits | Punk 5, Trooper 10, lockers 10, supply case 25 | `src/data/monsters.ts`, `src/data/levels.ts` |
| What is in each container, and which trap | Lockers: Door Key, 10 credits, damage.  Cargo case: Door Key.  Supply case: 25 credits, alert.  Strongbox: Health Canister, locked, teleport. | `src/data/levels.ts` |
| Reaching a container | Any of the eight cells around it, corners included | `interactTargets` in `world.ts` |
| An opened container | Tinted dull grey, until there is open-lid art | `popProp` in `board.ts` |
| Things on the floor | The fallen gear picture from the first archive | `setPile` in `board.ts` |
| The Tool Kit card | The picture is cut from `g_various_2.png` | `tools/slice-art.mjs` |

## Changes in v0.1.18: death (WO-002, step 6)

* **A death is not the end.**  The hero drops, and a clone steps out of the tube station with a full body.  The game carries on.
* **A skeleton gets up where the hero fell.**  The Skeleton Spacer is an enemy like any other.  It holds none of the gear.
* **The gear is a pile on the floor** where the hero fell, under the skeleton.  Lead the skeleton off it, or put it down, then step on the pile to take the gear back.
* **The clone keeps credits and base gear.**  For Ermess the base gear is the Power Fist and the Ray Pistol.  There are no ranks to keep yet.
* **Each death leaves its own pile.**  A hero who dies while carrying a recovered pile leaves one new pile holding all of it.  A death with only base gear leaves a skeleton and no pile.
* **A full stack.**  What does not fit stays in the pile.  Stand on it and press R: the hint line offers one thing from the pile, and a click on a card of yours leaves that card and takes the offer.  R again offers the next thing.  Esc cancels.  Base gear cannot be left.
* **The fight ends for the enemies that were in it.**  They look around and go back.
* **Nothing is lost for good.**  The "is down" banner is gone.  Backspace still restarts.

Placeholders and picks in this step, none of them Nathan's:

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

Two things this step shows about the rules as set.  A hero who falls within sight of the tube meets the skeleton at once, since the clone steps out in its view.  And a game can no longer be lost, so the old win rate is now read as "won with no death."

## Changes in v0.1.19: clean up and the frame rate readout (WO-002, the end of the order)

* **Clean up.**  The "is down" ending is gone from the rules, the screen and the types, since nothing can reach it.  The falling phrase it played now plays when the hero drops.  Stale notes in the code and in this file are brought up to date.  The compiler finds no unused code.
* **The win banner counts clones.**
* **P shows the frame rate.**  A test switch for the optimization pass: frames drawn in the last second and the longest wait between two frames.  P again hides it.
* **What was measured here**, in a headless browser with no graphics card, so only the rules side means anything: one tick of the clock costs 0.07 ms, one hero step with the enemies' answer 0.04 ms, the per-frame work of the board and the hand 0.01 ms, and the page holds 22 MB of script memory.  The script is 1.5 MB (437 KB sent), nearly all of it the engine.  Nothing in the rules needed speeding up.
* **What is still to measure:** the drawing, on Nathan's main machine and on Cheese Block.  Press P, walk the room, start a fight, open a card, and read the two numbers.

## Changes in v0.1.20: losing engagement

* **Out of line of sight for 10 ticks, an enemy gives up.**  Nathan: "Shutting a door and they are unable to reach you means they lose engagement.  I think out of LOS for 10 ticks can reset engagement."  In a fight each of the hero's moves is a tick.  Shut the door on the Punks, take ten turns, and the fight is over: they look around and walk back, and the clock runs again.
* **A Trooper that opens the door and sees the hero** starts its count again from nothing.

Picks in this change, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| "Out of LOS" | A clear line at any distance, not the enemy's sight range.  Running in the open shakes nobody. | `hordeTurn` in `world.ts` |
| The count | Per enemy, ten ticks in a row.  One look at the hero sets it back to nothing. | `LOSE_TICKS` in `world.ts` |
| What giving up looks like | The same as a fight that breaks off: "?", a 2 tick search, the walk back | `hordeTurn` in `world.ts` |

## Changes in v0.1.21: unseen out of the tube

* **A hero fresh out of the tube is unseen.**  Nathan, after a death loop at the tube: "Lets make a person invisible as soon as they spawn, and taking their first step breaks it.  Pressing space is fine.  That should help monsters path back to their respective areas."  No enemy sees an unseen hero.  Waiting keeps it, for as long as the player likes, while the enemies search and walk home.  The first move ends it.
* **The token shows faint** while the hero is unseen, and UNSEEN floats up when it starts.

Picks in this change, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| When it applies | Every time a hero steps out of the tube: after a death, and at the start of a game | `start` and `fall` in `world.ts` |
| What ends it | Any turn that is not a wait: a step, a bump, a card, R, a switch.  Walking into a wall is no turn and does not end it. | `endTurn` in `world.ts` |
| An unseen hero and an enemy next to it | The enemy does nothing.  It cannot walk through the hero's cell. | `perceive` in `world.ts` |
| The look | The token at 45 in 100 strength | `GHOST_ALPHA` in `board.ts` |

## Changes in v0.1.22: toughness tags and the skeleton cap

* **Toughness tags.**  Nathan: "Lets create a series of tags that add weaken to extremely tough stats to any monster."  A tag goes on any monster and shifts its numbers.  The tag is the first word of its name, and a tagged monster gets its own card in the enemy row.  A level tags a spawn with `tier` in `src/data/levels.ts`.
* **The skeleton here is Fresh.**  Nathan: a first floor "could be a fresh skeleton, so very weak (we'll assume the older they are the tougher they are)."  A Fresh Skeleton Spacer has 1 body, 1 attack die and 1 defend die.
* **One new skeleton per death, and at most 2 at once.**  Nathan: "default 2 player skeletons."  A death with two already walking leaves the pile and no skeleton.  Put one down and the next death raises another.

The ladder is an offer for Nathan to review.  Every name and number is a placeholder (`src/data/tiers.ts`).  Set by Nathan in v0.1.23: "No tag can lower a monster to 0.  If something has a body of 1 and it's fresh, it should still be 1."  A number that starts above 0 never drops below 1, and one that starts at 0 stays 0 or better.  Reach, Mind and the block number do not change.

| Tag | Body | Attack dice | Defend dice | Sight | Credits | Grey Punk | Grey Trooper | Skeleton Spacer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fresh | -2 | -1 | -1 | -1 | half | 1 body, 1 atk, 1 def | 1 body, 2 atk, 1 def | 1 body, 1 atk, 1 def |
| Green | -1 | 0 | -1 | 0 | three quarters | 1, 2, 1 | 2, 3, 1 | 2, 2, 1 |
| (no tag) | 0 | 0 | 0 | 0 | as written | 2, 2, 1 | 3, 3, 2 | 3, 2, 1 |
| Seasoned | +1 | 0 | +1 | 0 | one and a half | 3, 2, 2 | 4, 3, 3 | 4, 2, 2 |
| Hardened | +2 | +1 | +1 | +1 | double | 4, 3, 2 | 5, 4, 3 | 5, 3, 2 |
| Ancient | +4 | +2 | +2 | +2 | triple | 6, 4, 3 | 7, 5, 4 | 7, 4, 3 |

Other picks in this change, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| The cap | 2, his default.  Counted over skeletons still walking, not over deaths. | `MAX_PLAYER_SKELETONS` in `world.ts` |
| Which skeleton a level raises | `corpseTier` on the level.  The web test says Fresh. | `src/data/levels.ts` |
| Tagged monsters in the test room | None but the skeleton.  The Greys play as written. | `src/data/levels.ts` |

## Changes in v0.1.24: the Toaster Drone

* **A Toaster Drone stands in the hall.**  Nathan's art, `art/source/Retro Space Toaster Drone.png`: "a ridiculous space drone complete with toaster look and dalek plunger laser.  Add one to the hall and we can test drones."  It is drawn top-down, so its token is the whole machine seen from above.
* **It is a drone, so Mind 0.**  It never opens a door.  It shoots: the Plunger Laser reaches 4 cells.

Picks in this change, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| The name | Toaster Drone, from his file name | `src/data/monsters.ts` |
| Its numbers | 2 body, Plunger Laser with 2 attack dice at reach 4, 1 defend die, sight 4, 5 credits | `src/data/monsters.ts` |
| Where it stands | The middle of the hall, by the north wall.  It stands guard and does not patrol. | `src/data/levels.ts` |
| Its family | "Machines" | `src/data/monsters.ts` |

## Changes in v0.1.25: play on after the all clear

* **\\ keeps playing.**  Nathan: "At the end of the all clear add a \\ key to keep playing.  That will allow for some additional testing."  At the ALL CLEAR banner, \\ puts the banner away and the game goes on where it stands: the clock, the cases, the traps, the doors.  The banner does not come back.  Backspace still starts a new game.
* The keys screen will not give \\ to a step.

## Changes in v0.1.26: a better "no"

* **A card that does nothing on its target no longer floats a flat "NO".**  Nathan: "Instead of 'no' have it say a random 'ineffective, nope, no, nuh uh, not cool, no bueno'.  If you know any 70s idioms instead, that works.  We can use these same set for anything that is useless or doesn't work."  One line is picked each time, never the same one twice running.  The reason still goes in the log.  A blocked shot still says NO LINE, since that one tells the player what to fix.
* **The set** is in `src/data/nope.ts`, for anything else that turns out useless.  His six: Ineffective, Nope, No, Nuh uh, Not cool, No bueno.  Eight 70s lines on offer, not yet reviewed by him: No dice, Bummer, Negatory, Sorry Charlie, Not happening turkey, Don't have a cow, Like no way, Bogus.
* A long line floats a little longer so it can be read.

## Changes in v0.1.27: the healing fountain

* **The pillar in the first room is a healing fountain.**  Nathan: "Something that radiates healing each round.  We could use the pillar in the first room, just put a green plus on it and a 9 square aura around it (immediately around it)."  And: "This gives us a mechanic we were missing, which is a way to heal outside of gear."
* **Stand in any of the eight cells around it** and each step or wait gives 1 body back, up to full.  The clock does not heal: like every effect, it counts the player's steps.
* **A green plus sits on the pillar and a soft green wash on the eight cells.**  The wash swells once every three seconds, far under the flash limit.

Picks in this change, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| How much | 1 body a step | `heals` on the prop in `src/data/levels.ts` |
| Who | Anyone standing next to it, enemies included | `radiate` in `world.ts` |
| A limit | None.  It never runs dry. | `radiate` in `world.ts` |
| The look | A plus and a wash drawn in code | `buildFountains` in `board.ts` |
| An enemy healing out of view | Heals, with nothing shown and no log line | `GameScene.ts`, `radiate` in `world.ts` |

## Changes in v0.1.28: the intro and the title screen

* **The game opens on Nathan's poster and logo.**  Nathan: "Here comes a treat for us.  Got us an intro."  And: "I left the left side open for our menu."  The poster ("Retro Space Heroes Against the Void") fades in and fills the screen.  The logo arrives in the open sky on the left and plays his scan once.  Then the menu comes up under it.
* **The logo keeps moving a little.**  Once the title has settled it plays his twinkle twice and his scan once, about five seconds apart, and round again.  A few soft star glints swell and fade in the open sky.  The poster itself never moves.
* **Any key or a click starts the game.**  A key or click during the intro jumps to the finished title first.  That same key or click is what unlocks the browser's sound, so the old "Click to start" screen is gone from the normal path.
* **The art.**  The fifteen scan frames and fifteen twinkle frames are in `art/source/SpaceCow-Logo-Frames/` and the poster is in `art/source/`, all under Nathan's names.  The build packs the logo frames onto one sheet (`logoSheet` in `tools/slice-art.mjs`).
* **Less motion.**  If the player's system asks for reduced motion, the finished title shows at once with no logo effects.
* **No sound yet.**  The title is silent.  Music and a start sound are later work.  (Music came in v0.1.31, below.)

Picks in this change, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| Where the logo sits | Left side, under the galaxy, 640 wide, on the same center line as the menu (v0.1.30, after Nathan: "The alignment is off") | `AXIS_X` and `LOGO` in `src/view/TitleScene.ts` |
| Speed | Scan at 14 frames a second, twinkle at 10 | `SCAN_FPS`, `TWINKLE_FPS` |
| The idle loop | Twinkle, twinkle, scan, 5.2 seconds apart | `IDLE_GAP_MS`, `idleEffect` |
| The menu words | START GAME, and a dim "CHOOSE A HERO (later)" that does nothing | `buildMenu` |
| The prompt | "Press any key or click", breathing once every 1.6 seconds | `buildMenu`, `settle` |
| The star glints | Seven, drawn in code | `GLINTS` |
| The how-to-play lines | Kept from the old start screen, small, under the menu | `buildMenu` |

## Changes in v0.1.29: card text that can be read

* **The bottom text on the hand cards was too small.**  Nathan: "The only issue I see that we should resolve before going forward is the bottom font on the cards.  They are hard to read even at full screen."  At rest a hand card is drawn at six tenths, so the rules line came out near 9 pixels tall and the flavor line near 7.
* **The small card now carries a few large words** in bold dark ink: Melee, Ranged, +2 Defend, Sleeps one enemy, Opens a lock.  The numbers stay on the stats line above it.
* **The full rules and the flavor line moved to the opened card**, a right click away.  Nothing was cut from them.
* **The line under the title and the hero's stat words and bump line are larger and darker** too.

Picks in this change, none of them Nathan's:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| The short words on each card | One to three words per card.  Left out, the first sentence of the card's text is used. | `short` in `src/data/gear.ts` |
| Flavor on the small card | Gone from the hand.  It shows on the opened card. | `CardView` in `src/view/cards.ts` |
| Sizes | Short line 26, label 17, hero bump line 21, stat words 17, in card units | `CardView` in `src/view/cards.ts` |

With a full stack the cards overlap, and the right end of a line sits under the next card until the pointer raises it.

## Changes in v0.1.31: music

Nathan picked his master theme, "Overture" (120 beats a minute, E minor), and approved a first set of pieces made from it.  This build puts them in the game.  "Good enough" is the bar for now: his call is that all audio gets one polish pass at the end.

* **The title screen plays Overture.**  A browser holds all sound until the first key or click, so on a first visit the theme starts with that first key, not with the page.
* **In play, a long quiet bed loops while exploring.**  It is slow, has no beat, and sits in the theme's key.  This is the "long, drawn out tones set by the master song" from his first play-test, and it is not a hum: nothing drones on one note under the room.
* **While the hero is ENGAGED, the theme's own drums and bass come in** over the bed, and leave when the fight is over.
* **"?" is the echoing ping he kept**, and **"!" is a quick double ping built from that same ping**, the second note higher.  Both come from where the enemy stands, panned and faded by distance from the hero.  Several enemies noticing at once make one ping, not a stack.
* **The hero's death plays his four-note sting**: long, short, short, long, stepping down, on a low drum and bass.  The music drops under it and comes back.
* **M still switches all sound off**, music included.
* The sound follows the hero, not the room.  Music never changes a rule.

The sound files are in `src/audio/`, each as Ogg and MP3 (a player downloads one set, about 3.5 MB).  The uncompressed masters, the alternates and the notes on how each was made are in the project's files under `audio/master-theme/`, not in this repository.

Picks in this change, none of them Nathan's.  Nobody has heard the mix in play yet, so every level is a first guess:

| Pick | What the build does | Where to change it |
| --- | --- | --- |
| Two beds | The "drift" bed while all is calm; the "uneasy" bed while any enemy wears a "?" | `syncMusic` in `src/view/GameScene.ts` |
| The fight | The bed stays at half level and the drums and bass join it.  The full theme does not play in fights. | `MIX.bedUnderFight`, `MIX.combat`, `setMode` in `src/view/music.ts` |
| After the all clear | Overture comes back | `setMode('won')` |
| Levels | Theme 0.55 on the title, beds 1, drums and bass 0.6, all under a music level of 0.8 | `MIX` in `src/view/music.ts` |
| Fades | 1.8 seconds between scenes, 0.7 seconds into a fight | `MIX.fade`, `MIX.fightIn` |
| Under the death sting | Music drops to three tenths for 4.5 seconds | `MIX.duckTo`, `MIX.duckFor` |
| Cue levels | "?" 0.85, "!" 0.8, death 1 | `STING` in `src/view/audio.ts` |
| Looping | Each long piece is streamed, and loops by fading a second player in over the last 3 seconds | `LoopTrack`, `MIX.loopOverlap` |
| The drums and bass | Cut from Overture by a rough signal split, so some of the tune bleeds in.  A cleaner split is to come. | `src/audio/combat-layer.*` |
| The cow rescue cue | Made, not in the build.  There is no cow yet. | |

Known limits: the old code-made "?" and "!" sounds are still used for the alarm trap and one effect; the win jingle is still the code-made one; sound cannot be checked from a project thread, so what it sounds like is Nathan's to judge.

## Changes in v0.1.32: the opening screen and the music switch

Nathan, on v0.1.31: "you can't have a 'press a key to play music' and then 'press a key to start' you hear a second and it moves on.  just have it play when the page starts.  add a tiny button to turn off music."  Then: "Actually, we can have a blank screen with 'Prepare for Adventure...' then have it lead to the title page."

- The page opens on a blank screen with his line, "Prepare for Adventure...".  A key or a click there leads into the title, and the master theme plays from its first note as the intro begins.  Browsers hold sound until the first key or click, and this screen is where that key or click now goes.
- On the title, the game starts only from START GAME: a click on it, or Enter.  Any other key or click does nothing once the title has settled, so the theme is no longer cut off by a stray key.  A key or click during the intro still jumps to the finished title.
- A tiny music switch sits in the top left corner of the title ("MUSIC: ON") and in the top right corner of the side panel in play ("music: on").  It switches the music alone.  M still silences everything.  The browser remembers the choice (`localStorage`, key `spacecow.music`).
- `?notitle` is unchanged.

| Pick in v0.1.32 | Whose |
| --- | --- |
| The blank screen, its line, and that it leads to the title | Nathan's |
| A tiny button that turns the music off | Nathan's |
| The small "press any key" line that comes up under his line after a second and a half | Claudia's, so nobody sits waiting on a blank screen |
| The opening screen shows on every visit, also where the browser would allow sound without it | Claudia's |
| Only START GAME or Enter starts the game | The coordinator's method, built on Nathan's complaint |
| Where the two switches sit, their wording and size | Claudia's |
| The switch is remembered between visits | The coordinator's |
| The switch leaves the "?", "!" and death cues playing: it stops the theme, the beds and the fight layer | Claudia's |

Checked in a headless browser: the opening screen holds with no music asked for; one key brings the title with Overture sounding; Space and a click on the poster do not start the game; the switch stops and restarts the music on the title and in play, costs no turn, and is still off after a reload.  Sound itself cannot be heard from here.

## Changes in v0.1.33: the music comes down

Nathan, on v0.1.32: "drift is good, the volume is a lot ... it needs to be about 2/3rds of what it is.  in fact all of these are coming across full blast.  We might lower them in game."

- All music plays at two thirds of its v0.1.32 level.
- There are now two volume channels, one number each, in `CHANNEL` in `src/view/music.ts`: `music` (0.53, was 0.8) and `sfx` (1, unchanged).  The "?", "!" and death cues ride the sound effects channel.  Sliders come later and will start from these.
- The sound files are untouched.  The levels are set in the game.

| Pick in v0.1.33 | Whose |
| --- | --- |
| Music at two thirds | Nathan's |
| Lower it in the game and leave the files alone; two channels | Agreed with the coordinator in the project chat |
| Sound effects left where they were | Claudia's |

## Changes in v0.1.34: seven exploring pieces in rotation, less bass

Nathan, on the two short beds: "it needs to be longer.  Right now it's like 3 notes that repeat."  On the new four minute pieces: "drift is good", "uneasy is good.  I'd just listen to that while coding any day", "do 4 or 5 more like that and put into rotation would be awesome."  And: "The bass on these are EXTREME.  and speakers rattle with them."

- Seven four minute pieces play while exploring, one after another in a shuffled order: Drift, Uneasy, Deep Hull, Night Watch, Signal Lost, Cold Corridor, Star Drift.  Every piece plays once before any plays again, and none plays twice running.  Each fades into the next over 4 seconds.
- The two short beds are out of the build.
- The bass is cut in the files: nothing under 38 Hz, and 6 dB off everything under 110 Hz.  Every piece is then set to the same loudness (-22 LUFS).  The numbers per piece are in the project's audio README.
- One more number, `CHANNEL.musicBass` in `src/view/music.ts`: the bass of all music in decibels, 0 for now.  Set it to -3 or -6 to turn the bass down further without making the files again.
- Only the piece that is playing is fetched, about 2.5 to 2.9 MB each.  A player who never gets past the title fetches none.

| Pick in v0.1.34 | Whose |
| --- | --- |
| Longer pieces, a slow EDM feel, a rotation, less bass | Nathan's |
| The cut itself (38 Hz, 6 dB under 110 Hz) | The coordinator's range, Claudia's numbers |
| One rotation for all exploring.  A "?" on an enemy no longer changes the music; the ping carries it | Claudia's.  Asked once, not answered |
| The rotation carries on under a fight at half level, with Overture's drums and bass over it | Claudia's, as before |
| The first piece of a visit is random | Claudia's |
| `musicBass` starts at 0, so Overture keeps its low end | Claudia's |
| The names of the five new pieces | Claudia's working names |

Checked in a headless browser: the title fetches no exploring piece; play starts one; fifteen skips gave no piece twice running and all seven; a piece reaching its end hands over to another; a fight keeps the piece and adds the drums and bass.  Sound itself cannot be heard from here.

## Changes in v0.1.35: quieter pings

Nathan, on v0.1.34: "pings are WAY too loud at the moment."

- The "?" ping and the "!" double ping play 12 dB lower (levels 0.21 and 0.2, from 0.85 and 0.8).  Measured: their loudest instant was about 20 dB over the exploring music's average; it is now about 8 dB over, so a ping still reads over the music without jumping out of it.
- The death cue plays 4.4 dB lower (0.6, from 1).  That is Claudia's pick: it keeps the cue where it sat against the music before the music came down to two thirds.  The music still ducks under it.
- The numbers are `STING` in `src/view/audio.ts`.

## Changes in v0.1.36: pings lower again

Nathan, on v0.1.35: "lets drop them just a bit more,  They are really high pitched, so they come through all right."

- The "?" ping and the "!" double ping play another 5 dB lower (levels 0.12 and 0.11, from 0.21 and 0.2).  That is 17 dB under v0.1.34.  The death cue is unchanged.

## Changes in v0.1.37: Ermess talks, grunts and dies out loud, and a new ray gun

Nathan: "a welcome message for when our hero spawns, a few lines that vary would be good, and some different ones on death respawns, like 'well, that wasn't good'  'Hmmm, not again.' no shouting, he's talking to himself.  , a death voice and several Ugh Arg and various getting hit sounds."  And: "a better laser gun noise."  On the death clip: "The death message is long.  It may still be playing on a respawn."

- **Spawn lines.**  Stepping out of the tube at the start of a run (and after a restart), Ermess mutters one of seven lines.  The log shows the words: `Ermess: "Knees still work.  Good enough."`
- **Respawn lines.**  Each clone mutters one of eight, Nathan's two among them.
- **Hit grunts.**  Seven, one each time he loses Body, from a blow or from an effect.  The blow that kills him gets a death sound instead: one of two short ones, about two seconds each.
- **The death sound never runs into the respawn line.**  The respawn line waits until the death sound has ended, and any spoken line cuts off the one before it.
- **Ray gun.**  Two recorded shots in place of the one made in code, for the hero and the Greys alike, each play shifted in pitch by up to 5% so a run of shots is not one sound.
- **No repeats.**  Every bank plays its takes in a shuffled order, each once before any comes round again, and never the same take twice running.

The voice is the ElevenLabs stock voice "Russel - Old Man Hoarse Voice", directed soft, tired and deep.  The takes are files in `src/audio/` (`ermess-spawn-1` and up, `ermess-respawn-`, `ermess-hurt-`, `ermess-die-`, `ray-`); adding a take is adding the next numbered file, and for a spoken line its words in `src/data/voice.ts`.  The files are cut from Nathan's downloads at the pauses and normalized to one loudness (about -20 dB mean, peaks under -1.5 dB); the script and the uncut downloads are in the project's `audio/ermess-voice/` folder.

| Pick in v0.1.37 | Whose |
| --- | --- |
| The voice (Russel), and every line but "Well, that wasn't good." and "Hmmm.  Not again." | Claudia's, his to cut |
| Levels: spoken lines 0.6, grunts 0.55, death 0.6, ray gun 0.35 (`BANK` in `src/view/audio.ts`).  The lines sit near the music's own level: a mutter, not a bark | Claudia's first guess, unheard |
| Which stretches of each clip became takes.  Cut by pause length and loudness, not by ear: the five quietest bursts in the grunt clip were taken for breaths and left out, and of the death clip only the opening groan and the closing words are used (the quiet middle, 4.6 s, is kept in the project folder) | Claudia's |
| The Greys fire the same two shots as the hero | Claudia's |
| A spoken line shows in the log in cream; grunts and deaths show no words | Claudia's |

Checked in a headless browser: the takes load, a new run logs a spawn line, a hit grunts, a death plays a death take and then a respawn line after it has ended, twenty shots gave no take twice running.  Sound itself cannot be heard from here.

## Changes in v0.1.38: volume buttons

Nathan: "an in game volume button + and - up by the music on for the test will likely be requested right away."

- A minus, the step and a plus sit under the music switch, on the title (top left) and in play (top right of the side panel).  Steps run 0 to 10 and start at 8, which is the mix as it was.  The browser remembers the step (`spacecow.volume`).
- It is one volume for everything, music and sounds together.  M still silences everything and the music switch still works by itself.
- In play, each press gives a small tick so the new level is heard at once.

| Pick in v0.1.38 | Whose |
| --- | --- |
| One volume for everything, not one each for music and sounds | Claudia's; the two channel numbers are already apart in `CHANNEL`, so a second pair of buttons is a small step |
| Ten steps, starting at 8; the top step is about 3 dB over the old level, and 0 is silence (`VOLUME_MAX`, `VOLUME_START` in `src/view/audio.ts`) | Claudia's |

Checked in a headless browser at 1920 by 1080 and 1768 by 893: the buttons move the step on the title and in play, the step carries from the title into play, and it is still there after a reload.

## Changes in v0.1.39: no mind, no sleep

Nathan, from the first tester build: "Zeta waves works on the toaster drone."  His rule: "Drones have no mind.  So 0."  Nothing that works on the mind does anything to Mind 0.

- **Zeta Waves no longer works on anything with Mind 0**: the Grey Punk and the Toaster Drone in this build.  They do not light up as targets.  Drop the card on one anyway and a line from the "no" set floats up, the log says why ("The Toaster Drone has no mind.  The Zeta Waves does nothing to it."), and no turn or charge is spent.  Troopers (Mind 2) and Skeleton Spacers (Mind 1) still sleep.
- **The rule is on the effect, not the card.**  An effect marked `mental: true` in `src/data/effects.ts` slides off Mind 0 however it arrives: a card, a trap, a cloud.  Zeta Sleep is the only one so far.  Electrical Discharge and Personal Shield were checked and are not mind effects.

## Changes in v0.1.40: the Grey Punk has a mind

Nathan, the same evening: "that's a crossover term we discovered, from robot drone to minions.  Thats a cross of wires in english.  yes, they should have a mind of 2 as they are not beasts.  the toaster drone has a mind of 0."

- **The Grey Punk is Mind 2**, up from 0.  It is a minion, not a machine.  Zeta Waves works on it again.
- **The Toaster Drone stays Mind 0** and is the only thing in this build that Zeta Waves does nothing to.
- **A side effect of Mind 2: a Grey Punk that has spotted the hero now opens doors**, the same as a Trooper.  Shutting the door on the Punks no longer holds them.  Logged in `docs/difficulty-pass.md`.
- This supersedes the Mind numbers given under v0.1.16 and v0.1.39 above.

## Changes in v0.1.41: the Grey Drone is the Grey Punk

Nathan: "lets do punk.  when we do their voices we'll lean into it."  "Drone" had crossed two meanings, robot and minion, so the Grey minion has a name of its own now.

- **Grey Drone is Grey Punk** on its card, in the enemy row, in the log and in the dossier.  Mind 2, and every other number, is unchanged.
- In the code it is `grey-punk` (`src/data/monsters.ts`), with art keys `head-grey-punk` and `card-grey-punk`.
- The docs and the older sections of this page use the new name too, outside Nathan's quoted words.  Where an older section says a Punk has Mind 0 or cannot open a door, v0.1.40 is the rule that stands.
- The Toaster Drone keeps its name.  It is a robot.

## Changes in v0.1.42: the Grey Punk art files

Nathan: "You can rename the art files and update those too."

- `art/source/m_grey_drone.png` is now `m_grey_punk.png`, and `m_grey_drone_straight.png` is now `m_grey_punk_straight.png`.  The art cutter (`tools/slice-art.mjs`) and the art lists point at the new names.  Nothing in play changes.

## Changes in v0.1.43: Ermess's head icon centered

Nathan: "for Ermess, lets center his icon.  he sits slightly to the right."

- His round head token on the board was cut 14 source pixels left of his face, so he sat right of center in the ring.  The cut in `tools/slice-art.mjs` now centers on his nose and ears.  His card and dossier art were already centered and are unchanged.

## Changes in v0.1.44: fight music that grows

Nathan: "We want to get appropriate combat music without feeling like they've just stepped into a disco."  "The longer it is, the more funk we throw into the music."  "Think of it as start combat music.  Those start up overlay as the background music fades off the foreground music fades in.  So what we're creating is an in-between music layer and then of course we start stacking on the others as combat builds."  "A quick fade to hard beat might also work.  We'll try your method first and if it doesn't work, we'll try quick fade.  Not a hard cut, but a quick fade and shift."

- When the hero becomes ENGAGED, a short "start combat" piece plays at once while the exploring piece fades away over 3 seconds.  The fight piece comes in under it, on its beat, about 7 seconds in.
- The fight piece steps up to a fuller part of itself as the fight goes on: at 4, 9 and 15 turns into the fight.  Every step lands on a bar, so the beat never trips.
- When the fight ends, the fight music fades and the exploring rotation picks up where it left off.
- There are two "start combat" pieces and two fight pieces.  They take turns, so two fights in a row do not open or sound the same.
- Overture's drums and bass no longer play in a fight, and the exploring piece no longer runs under one.  The old layer file is out of the build.
- Bass: the same cut as the exploring pieces (nothing under 38 Hz, 6 dB off under 110 Hz).  Levels are numbers in `MIX` in `src/view/music.ts` (`fight`, `bridge`); the files sit about 4 dB over the exploring pieces.

What the files really hold, measured by script (nobody on the build side can hear them):

| Piece | What was asked | What came out |
| --- | --- | --- |
| Combat A, chase funk | Four stages of 30 s | Two.  It holds one sound for 96 s, then gets brighter and busier for the last 24 s.  The game uses it as two parts: the lift comes at 9 turns. |
| Combat B, synth funk | Four stages of 30 s | Four, changing every 32 s (16 bars).  The steps are changes of colour more than of loudness. |
| Bridge A, drums and riser | 15 s | 12.5 s at one level, then a clean stop. |
| Bridge B, percussion break | 15 s | A hit, 5 seconds of near silence, then the break.  The silence is cut down to half a second for the game. |

All four are a steady 120 beats a minute.

| Pick in v0.1.44 | Whose |
| --- | --- |
| A start-combat piece over the fading background, then music that stacks as the fight builds; funk, no disco | Nathan's |
| Both bridges and both fight pieces in use, taking turns | The coordinator's reading: he sent all four and named no pick |
| Stepping through parts of one piece in place of separate stacked layers | Claudia's method, agreed in the project chat |
| The fight "lasting longer" is counted in turns, and the marks 4, 9 and 15 | Claudia's |
| 3 s fade of the exploring piece; the fight piece in at about 7 s; levels 0.8 | Claudia's |
| Cutting the silence out of Bridge B | Claudia's |
| If the fight files have not arrived yet, the fight goes without its own music and the exploring piece plays on at half | Claudia's |

Checked in a headless browser: engaging starts the bridge and silences the rotation; the fight part starts on the beat grid; asking for a later stage steps one part per bar; ending the fight brings the rotation back; the second fight uses the other bridge and the other piece.  How it sounds is Nathan's to judge.

## Not in this build

The cow, a second hero, the Shop, saving, floor generation, character select, the landing page, the cow rescue cue (made, held until there is a cow), the lounge music for the base, and a victory fanfare.

## Known limits

* Tested in headless Chromium only.  Firefox, Windows and real speakers still need a person.
* The rat is drawn side-on and the board is top-down.
* An enemy that has been found shows dimmed while it is out of view.  If it steps onto a cell the hero has never seen, the fog hides it until the hero sees it again.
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
