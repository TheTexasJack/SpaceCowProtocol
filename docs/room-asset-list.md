# The SpaceCow Protocol: Room Asset List

**Document version:** v0.1
**Status:** Working list for Nathan's art pass.  The look pitches and the new ideas are offers, and none of them are approved.
**Companion docs:** [monster-asset-list.md](monster-asset-list.md), [lore-spine.md](lore-spine.md), [design-pillars.md](design-pillars.md), [WO-001](work-orders/WO-001-web-test.md)

---

## How to read it

* **Source.**  "Art drop" means a version exists in the first art drop.  "Docs" means the pillars or WO-001 name it and no art exists yet.  "New" means it is offered here.
* **Use.**  What it does in play.
* **Size.**  A suggested footprint in floor cells.
* **Moves.**  Environmental animation that would help.  Lights, machines, fire, and a tiny rat are welcome.  Creatures stay still.
* **Look pitch.**  One line in the late-70s retro futurism space disco style to riff on.  Art direction is Nathan's.

## What each piece needs

* Drawn from above at a three-quarter angle, to match the room kit and the furniture in the art drop.
* A transparent background.
* A footprint in whole floor cells.
* For a piece that moves: a short loop of two to four frames, or an on state and an off state.

## The count

| Group | Pieces |
| --- | --- |
| First, for WO-001 | 6 |
| Core kit for full floors | 26 |
| Flavor sets by room type | About 50 small pieces across ten room types |

---

## 1. First: what WO-001 needs

| Piece | Source | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Room kit: floor, wall edge, outer corner | Art drop (`room-6.png`) | Builds the room at any size. | Tiles | No | Cream molded wall panels with rounded corners and one stripe running the length of the wall, over big square floor tiles. |
| Door, closed and open | Art drop (closed only) | Opens on the step that moves into it.  Hides the corridor until then. | 1 wide | Light bar changes color.  Door slides. | A rounded sliding door in a chrome frame with a light bar across it. |
| Corridor strip | Docs | The short hallway behind the door. | 1 or 2 wide | No | The same wall panels, narrower, with a floor stripe that leads onward. |
| Light fixture | Docs | Where the fluorescent ting comes from.  Throws its own pool of light. | 1 | Flicker | A long tube light in a chrome housing, with one end dimmer than the other. |
| Fog of war | Docs | Hides what the hero has not seen. | Overlay | Slow drift | Soft black with a thin haze at the edge.  This one may be done in code. |
| Tiny rat | Docs | The background critter that skitters along a wall. | Under 1 | Two or three frame scurry | A small space rodent seen from above, with a long tail and oversized ears. |

---

## 2. Core kit for full floors

### Architecture

| Piece | Source | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Mitered inner corner | Docs | Lets rooms take any shape. | Tile | No | Matches the room kit. |
| Wall variants: window, vent, damaged | New | Variety along long walls. | 1 wide | Stars drift in the window.  The vent puffs steam. | A porthole with a chrome rim, a louvered vent, and a cracked panel with cable hanging out. |
| Column | New | Blocks movement and line of sight. | 1x1 | Panel glow | A fat chrome column with a ring of backlit panels. |
| Boss door | Docs | Tube stations unlock in front of these. | 2 wide | Chaser lights | Double width, with gold trim and a row of lights that run around the frame. |
| Exit hatch | Docs | The way out with a cow. | 1 or 2 wide | Warning light | A heavy round airlock hatch with hazard stripes and a beacon. |
| Floor variants: shag, grate, lit panels, grass | New | Changes the flavor of a room at a glance. | Tile | The lit panels glow | Deep shag in burnt orange, a steel grate, backlit dance floor squares, and trimmed grass. |

### Markers

| Piece | Source | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Teleporter pad | Docs | Replaces stairs.  Sound echoes near it. | 1x1 | Shimmer | A round pad of lit rings under a column of sparkling light. |
| Tube station | Docs | Where a dive starts.  It does not carry livestock. | 1x2 | Capsule light | A clear upright tube with a chrome capsule inside, sized for one person. |
| Gear pile | Docs | A fallen hero's gear, left where they died. | 1x1 | One glint | A heap of kit: helmet, pack, and weapon. |
| Trap and secret markers | Docs | Pit, blocked square, hidden door. | 1x1 each | No | An open floor hatch with hazard stripes, a rubble heap, and a wall panel left slightly ajar with light leaking out. |
| Spawner | Docs | Test concept.  Brings in more monsters when a floor needs them. | 1x1 | Shimmer | A teleporter pad lit in the hostile color. |

### Furniture

HeroQuest pieces are anchors for function and footprint only, the same way the roster anchors monsters.  The designs are our own.  The sizes are from memory, and Nathan's own sets can confirm them.

| Piece | HeroQuest anchor | Source | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- | --- |
| Lounge table | Table | Art drop (tables) | Blocks movement.  Searchable. | 2x3 | No | Smoked glass on a chrome pedestal, with molded stools tucked under it. |
| Command chair | Throne | New | Marks a leader's room. | 1x1 | Armrest lights | A high-backed egg chair on a swivel base, in orange vinyl. |
| Lab bench | Alchemist's bench | New | Searchable for consumables. | 2x3 | Bubbling flask | White laminate with glassware, a burner, and colored liquids. |
| Control console | Sorcerer's table | Art drop (consoles) | Terminals and hacking. | 2x3 | Blinking bulbs, a live screen | Wood-grain panels, rocker switches, sliders, rows of bulbs, and a green CRT. |
| Cargo case | Treasure chest | Art drop (crates) | Holds loot. | 1x1 | One glint | A molded cream case with chrome latches and a stripe. |
| Cryo pod | Tomb | Art drop (tanks) | Where a Cryo-Mummy sleeps. | 2x3 | Frost mist | A glass-lidded capsule on a chrome base, frosted over, lit blue. |
| Examination table | Rack | New | The probe room. | 2x3 | Lamp sway | A padded table under a large adjustable lamp, with a tray of instruments. |
| Tape library | Bookcase | Art drop (shelves) | Searchable. | 1x3 | Turning reels | A wall unit of reel-to-reel drives and cartridge shelves. |
| Lockers | Cupboard | Art drop (lockers) | Searchable. | 1x3 | No | A row of rounded lockers in burnt orange with number plates. |
| Ray gun rack | Weapons rack | New | Marks an armory. | 1x3 | Charging light | A wall rack of ray pistols and rifles. |
| Cone fireplace | Fireplace | New | A light source. | 1x3 | Fire | A freestanding cone fireplace in orange enamel on a round hearth. |

### Rocks and debris

| Piece | Source | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Rubble pile | Art drop (debris) | A blocked square. | 1x1 | No | Fallen ceiling panels, bent struts, and loose cable. |
| Asteroid chunk | New | A bigger blocker for breached rooms. | 1x1 and 2x2 | No | Pitted rock with bright mineral flecks, punched through the hull. |
| Crystal outcrop | New | A blocker that fits the Crystal Sentinel's rooms. | 1x1 | Glint | A faceted growth that catches the light. |
| Hull breach | Docs | A hazard.  It comes from an unapproved suggestion in the pillars. | 1x1 and up | Drifting debris | A torn hole in the floor with stars behind it. |

---

## 3. Flavor sets by room type

Small pieces that tell the player what kind of room this is.  Every set is an offer.

| Room | Pieces | What moves |
| --- | --- | --- |
| Lounge | Conversation pit, bar with stools, mirror ball, hi-fi console, potted fern, shag rug | The mirror ball turns and throws dots.  The hi-fi lights pulse. |
| Lab | Specimen tank, terminal, instrument cart, sample fridge, wall chart | The tank bubbles.  The terminal screen scrolls. |
| Crew quarters | Bunk, footlocker, wardrobe, small table, wall poster, lamp | The lamp flickers. |
| Cargo bay | Crate stacks, canisters, loading cart, cargo net, floor arrows | A warning beacon turns. |
| Engine room | Generator, pipe runs, fuse panel, fuel cells, catwalk grate | The generator pulses.  A pipe leaks steam.  The fuse panel sparks. |
| Control room | View screen, ring of consoles, star map table, command chair | The view screen and the bulbs. |
| Probe room | Examination table, big lamp, monitor wall, instrument tray, observation window | The monitors. |
| Cryo bay | Rows of cryo pods, coolant tanks, frosted floor | Frost mist. |
| Pasture dome | Grass floor, hay bale, water trough, fence rail, sun lamp, dome window | Stars drift past the dome. |
| Dr. Zenthraxa's rooms | Board of crossed-out theories, observation window, diploma wall, measuring stall | A recording light. |

The pasture dome comes from the lore: the cows are often found just grazing in fields.

---

## Outside this list

The art inventory's other gaps are not room dressing: dice faces, card faces, the HUD, and fonts.

## Open

* The look of the room kit itself
* Which room types the floor builder uses
* Furniture sizes, to be checked against the HeroQuest sets
* The tile hazards in the pillars' suggestions: dark, sparking, venting gas, coolant flood, and a spilled-milk slick
