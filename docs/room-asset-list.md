# The SpaceCow Protocol: Room Asset List

**Document version:** v0.3
**Status:** Working list for Nathan's art pass.  Checked against the art on hand on 2026-12-06.  The look pitches and the new ideas are offers, and none of them are approved.
**Companion docs:** [monster-asset-list.md](monster-asset-list.md), [lore-spine.md](lore-spine.md), [design-pillars.md](design-pillars.md), [WO-001](work-orders/WO-001-web-test.md)

---

## What was checked

v0.1 was written from the written art inventory and from file names.  No image had been opened, and it missed art that already exists.  v0.2 is checked against the art itself.

| Set | What it holds for rooms | How it was checked |
| --- | --- | --- |
| Repo, `art/source/` | `room-6.png` and `door-bulkhead.png` | Opened at full size. |
| First art drop, 73 files | Ten room floors, a sheet of ten small rooms, a corridor tileset, the bulkhead door, two furniture atlases, a token sheet, and a sticker sheet | Seen as thumbnails on the contact sheets from the first design chat.  The zip is not in the project.  Piece types are confirmed.  Fine detail and exact counts are unconfirmed. |
| Second pack, 36 files | No rooms and no furniture.  The gear sheets hold a teleporter pad, a crystal, canisters, cases, helmets, armor, and ray guns. | Every file opened. |

Short names used below:

* **Rooms:** `room-1.png` to `room-10.png` and `room-small-1.png`
* **Corridor sheet:** `Optional Sci-Fi Corridor Tileset Sprite Sheet.png`
* **Interior atlas:** `Sci-Fi Spaceship Interior Tile Atlas.png`
* **Station atlas:** `Sci-Fi Station Asset Atlas.png`
* **Token sheet:** `Sci-Fi Game Asset Token Sheet.png`
* **Sticker sheet:** `Retro Alien Invasion Sticker Sheet.png`
* **Pack 2 gear:** `g_various.png` and `g_various_2.png`

Two facts for reading the "On hand" column:

* The first drop's room art is drawn in steel grey with cyan and amber lights.  Pack 2's heroes, monsters, and gear are drawn in brass, red, and cream.  Whether a first-drop piece is reused, restyled, or redrawn is Nathan's call.  "On hand" says a version exists and nothing more.
* The room floors are fixed-size pictures with the grid drawn in.  The first design chat measured those grids at 72 to 79 px and found that they do not match each other.  A room of any size still needs a kit sliced from them.

## How to read it

* **On hand.**  "Yes" means a version exists.  "Partly" means some of it exists.  "No" means nothing was found in any set.
* **Use.**  What it does in play.
* **Size.**  A suggested footprint in floor cells.
* **Moves.**  Environmental animation that would help.  Lights, machines, fire, and a tiny rat are welcome.  Creatures stay still.
* **Look pitch.**  One line in the late-70s retro futurism space disco style to riff on.  Art direction is Nathan's.

## What each piece needs

* Drawn from above at a three-quarter angle.  The two furniture atlases are drawn this way.
* A transparent background.
* A footprint in whole floor cells.
* For a piece that moves: a short loop of two to four frames, or an on state and an off state.

## The count

| Group | Pieces | On hand | Partly | Nothing found |
| --- | --- | --- | --- | --- |
| First, for WO-001 | 6 | 2 | 2 | 2 |
| Core kit for full floors | 26 | 11 | 11 | 4 |
| Flavor sets by room type | 49 across ten room types | 30 | | 19 |

## Still missing, in one place

What is on hand is general station dressing.  The pieces with nothing on hand are the 70s lounge pieces and the pieces that come from the game's own rules and lore.

* **For WO-001:** the open door, fog of war, the tiny rat, and a ceiling tube light.
* **Architecture:** mitered inner corner, column, damaged wall panel, a lit frame for the boss door, a beacon for the exit hatch, and three floors: shag, lit dance panels, and grass.
* **Markers:** tube station, pit hatch, secret door panel, and a gear pile built from the pack 2 gear.
* **Furniture:** cone fireplace, a high-backed command chair, a lab bench with glassware, and reel-to-reel drives for the tape library.
* **Debris:** a hull breach that shows stars.
* **Lounge:** conversation pit, bar with stools, mirror ball, hi-fi console, and shag rug.
* **Small pieces:** wall chart, wall poster, lamp, floor arrows, big examination lamp, and frosted floor.
* **Pasture dome:** grass floor, water trough, sun lamp, and dome window.
* **Dr. Zenthraxa's rooms:** board of crossed-out theories, diploma wall, and measuring stall.

---

## 1. First: what WO-001 needs

| Piece | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Room kit: floor, wall edge, outer corner | Yes.  `room-6.png` is in the repo.  The first drop holds nine more room floors in other colors and a sheet of ten small rooms.  All are whole-room pictures that need slicing. | Builds the room at any size. | Tiles | No | Cream molded wall panels with rounded corners and one stripe running the length of the wall, over big square floor tiles. |
| Door, closed and open | Partly.  The closed door is in the repo.  The atlases and the token sheet hold several more closed doors.  No open door was found. | Opens on the step that moves into it.  Hides the corridor until then. | 1 wide | Light bar changes color.  Door slides. | A rounded sliding door in a chrome frame with a light bar across it. |
| Corridor strip | Yes.  The corridor sheet holds straights, corners, a U turn, a T, a cross, a doorway piece, and ten floor tiles. | The short hallway behind the door. | 1 or 2 wide | No | The same wall panels, narrower, with a floor stripe that leads onward. |
| Light fixture | Partly.  The interior atlas holds three small wall lights.  The token sheet holds a tripod floodlight.  No ceiling tube light was found. | Where the fluorescent ting comes from.  Throws its own pool of light. | 1 | Flicker | A long tube light in a chrome housing, with one end dimmer than the other. |
| Fog of war | No | Hides what the hero has not seen. | Overlay | Slow drift | Soft black with a thin haze at the edge.  This one may be done in code. |
| Tiny rat | No | The background critter that skitters along a wall. | Under 1 | Two or three frame scurry | A small space rodent seen from above, with a long tail and oversized ears. |

---

## 2. Core kit for full floors

### Architecture

| Piece | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Mitered inner corner | No.  The corridor sheet has corridor corners.  No inner corner for a room was found. | Lets rooms take any shape. | Tile | No | Matches the room kit. |
| Wall variants: window, vent, damaged | Partly.  The interior atlas holds three space windows, two vents, and a fan.  The station atlas holds more vents.  No damaged panel was found. | Variety along long walls. | 1 wide | Stars drift in the window.  The vent puffs steam. | A porthole with a chrome rim, a louvered vent, and a cracked panel with cable hanging out. |
| Column | No | Blocks movement and line of sight. | 1x1 | Panel glow | A fat chrome column with a ring of backlit panels. |
| Boss door | Partly.  Both atlases hold a double blast door with hazard stripes.  None has a lit frame. | Tube stations unlock in front of these. | 2 wide | Chaser lights | Double width, with gold trim and a row of lights that run around the frame. |
| Exit hatch | Partly.  The station atlas holds an eight-sided vault hatch.  It has no beacon. | The way out with a cow. | 1 or 2 wide | Warning light | A heavy round airlock hatch with hazard stripes and a beacon. |
| Floor variants: shag, grate, lit panels, grass | Partly.  The corridor sheet and the small rooms hold grates, mesh, hazard stripes, and plain floors in ten colors.  No shag, lit panels, or grass was found. | Changes the flavor of a room at a glance. | Tile | The lit panels glow | Deep shag in burnt orange, a steel grate, backlit dance floor squares, and trimmed grass. |

### Markers

| Piece | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Teleporter pad | Yes.  Pack 2 gear holds a pad with rings of light.  The token sheet holds a beam pad. | Replaces stairs.  Sound echoes near it. | 1x1 | Shimmer | A round pad of lit rings under a column of sparkling light. |
| Tube station | No.  The station atlas holds upright glass tubes, and none is a transit tube. | Where a dive starts.  It does not carry livestock. | 1x2 | Capsule light | A clear upright tube with a chrome capsule inside, sized for one person. |
| Gear pile | Partly.  Pack 2 gear holds every part: helmets, armor, a jetpack, and weapons.  The token sheet holds a lone helmet.  No pile was found. | A fallen hero's gear, left where they died. | 1x1 | One glint | A heap of kit: helmet, pack, and weapon. |
| Trap and secret markers | Partly.  The token sheet holds a cracked floor, a rubble pile, and a floor grate.  No pit hatch and no secret door were found. | Pit, blocked square, hidden door. | 1x1 each | No | An open floor hatch with hazard stripes, a rubble heap, and a wall panel left slightly ajar with light leaking out. |
| Spawner | Partly.  The token sheet holds a vortex and a void rift.  The pack 2 teleporter pad could be lit in another color. | Test concept.  Brings in more monsters when a floor needs them. | 1x1 | Shimmer | A teleporter pad lit in the hostile color. |

### Furniture

HeroQuest pieces are anchors for function and footprint only, the same way the roster anchors monsters.  The designs are our own.  The eleven anchor names match the identification guide in Nathan's reference photo.  The sizes are from memory, and his own sets can confirm them.

| Piece | HeroQuest anchor | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- | --- |
| Lounge table | Table | Yes.  The interior atlas holds five tables with chairs, and two of them have lit star map tops. | Blocks movement.  Searchable. | 2x3 | No | Smoked glass on a chrome pedestal, with molded stools tucked under it. |
| Command chair | Throne | Partly.  The atlases hold desk chairs and armchairs.  No high-backed command chair was found. | Marks a leader's room. | 1x1 | Armrest lights | A high-backed egg chair on a swivel base, in orange vinyl. |
| Lab bench | Alchemist's bench | Partly.  The interior atlas holds a counter with a sink, a tool bench, and a robot arm station.  No bench with glassware was found. | Searchable for consumables. | 2x3 | Bubbling flask | White laminate with glassware, a burner, and colored liquids. |
| Control console | Sorcerer's table | Yes.  Both atlases and the token sheet hold consoles, desks, and terminals. | Terminals and hacking. | 2x3 | Blinking bulbs, a live screen | Wood-grain panels, rocker switches, sliders, rows of bulbs, and a green CRT. |
| Cargo case | Treasure chest | Yes.  Both atlases and the token sheet hold many crates and cases.  Pack 2 gear holds a med case and a tool case. | Holds loot. | 1x1 | One glint | A molded cream case with chrome latches and a stripe. |
| Cryo pod | Tomb | Yes.  The interior atlas holds a stasis pod.  The station atlas holds four pods and six glass tubes. | Where a Cryo-Mummy sleeps. | 2x3 | Frost mist | A glass-lidded capsule on a chrome base, frosted over, lit blue. |
| Examination table | Rack | Yes.  The atlases hold med beds, a stretcher, a reclining exam chair, and an IV stand.  No overhead lamp was found. | The probe room. | 2x3 | Lamp sway | A padded table under a large adjustable lamp, with a tray of instruments. |
| Tape library | Bookcase | Partly.  The atlases hold a bookcase, shelves, and server racks.  No reel-to-reel drives were found. | Searchable. | 1x3 | Turning reels | A wall unit of reel-to-reel drives and cartridge shelves. |
| Lockers | Cupboard | Yes.  Both atlases hold lockers and cabinets. | Searchable. | 1x3 | No | A row of rounded lockers in burnt orange with number plates. |
| Ray gun rack | Weapons rack | Yes.  The station atlas holds a rifle rack, a wall rack of guns, and an armor rack.  Pack 2 holds the ray guns to fill one. | Marks an armory. | 1x3 | Charging light | A wall rack of ray pistols and rifles. |
| Cone fireplace | Fireplace | No | A light source. | 1x3 | Fire | A freestanding cone fireplace in orange enamel on a round hearth. |

### Rocks and debris

| Piece | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Rubble pile | Yes.  The station atlas and the token sheet hold rubble, scrap, and wrecked machines. | A blocked square. | 1x1 | No | Fallen ceiling panels, bent struts, and loose cable. |
| Asteroid chunk | Yes.  The station atlas, the token sheet, and the sticker sheet hold rocks and boulders in several sizes. | A bigger blocker for breached rooms. | 1x1 and 2x2 | No | Pitted rock with bright mineral flecks, punched through the hull. |
| Crystal outcrop | Yes.  The station atlas and the token sheet hold purple, blue, and amber crystals.  Pack 2 gear holds a purple crystal cluster. | A blocker that fits the Crystal Sentinel's rooms. | 1x1 | Glint | A faceted growth that catches the light. |
| Hull breach | Partly.  The token sheet holds a cracked floor.  No hole that shows stars was found. | A hazard.  It comes from an unapproved suggestion in the pillars. | 1x1 and up | Drifting debris | A torn hole in the floor with stars behind it. |

---

## 3. Flavor sets by room type

Small pieces that tell the player what kind of room this is.  Every set is an offer.

| Room | On hand | Nothing found | What moves |
| --- | --- | --- | --- |
| Lounge | Potted plants.  Also on hand: sofas, armchairs, and coffee tables. | Conversation pit, bar with stools, mirror ball, hi-fi console, shag rug | The mirror ball turns and throws dots.  The hi-fi lights pulse. |
| Lab | Specimen tanks, terminals, instrument carts, a bottle cooler | Wall chart | The tank bubbles.  The terminal screen scrolls. |
| Crew quarters | Bunks and beds, cases for a footlocker, cabinets for a wardrobe, small tables | Wall poster, lamp | The lamp flickers. |
| Cargo bay | Crate stacks, canisters and barrels, a forklift, a pallet jack, carts, a netted pallet | Floor arrows | A warning beacon turns. |
| Engine room | Generators, reactor cores, pipe runs, fuse boxes, fuel cells, floor grates | None | The generator pulses.  A pipe leaks steam.  The fuse panel sparks. |
| Control room | Space windows and monitor banks for a view screen, consoles, a round star map table | Command chair | The view screen and the bulbs. |
| Probe room | Examination table, monitor banks, carts for an instrument tray, windows | Big lamp | The monitors. |
| Cryo bay | Cryo pods, coolant tanks | Frosted floor | Frost mist. |
| Pasture dome | Hay bales and a fence on the sticker sheet, drawn as part of a 1950s farm set.  Also on hand: trees, bushes, and corn. | Grass floor, water trough, sun lamp, dome window | Stars drift past the dome. |
| Dr. Zenthraxa's rooms | Windows | Board of crossed-out theories, diploma wall, measuring stall | A recording light. |

The pasture dome comes from the lore: the cows are often found just grazing in fields.

Dr. Zenthraxa is never revealed.  That is set by Nathan: she is always in the shadow and always a silhouette.  No piece in her rooms shows her face.  If she appears in a room at all, it is as a silhouette.

---

## Outside this list

The art inventory's other gaps are not room dressing: dice faces, card faces, the HUD, and fonts.

## Open

* The look of the room kit itself, and whether first-drop room art is reused, restyled, or redrawn
* Which room types the floor builder uses
* Furniture sizes, to be checked against the HeroQuest sets
* The tile hazards in the pillars' suggestions: dark, sparking, venting gas, coolant flood, and a spilled-milk slick.  The token sheet already holds floor art for an oil slick, lava, ice, acid, a gas cloud, smoke, fire, and lightning.

## Change log

* **v0.3, 2026-12-06.**  Dr. Zenthraxa is never revealed, set by Nathan.  Noted under her rooms.
* **v0.2, 2026-12-06.**  Checked against the art on hand.  The "Source" column is replaced by "On hand."  Corrected v0.1, which listed the corridor as having no art and listed several pieces as new that already exist in the first drop.  Added the list of what is still missing.
* **v0.1, 2026-12-06.**  First list.
