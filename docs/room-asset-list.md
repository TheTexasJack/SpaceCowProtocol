# The SpaceCow Protocol: Room Asset List

**Document version:** v0.9
**Status:** Working list for Nathan's art pass.  Checked against the art on hand on 2026-12-06, including the room art Nathan added that evening.  The look pitches and the new ideas are offers, and none of them are approved.
**Companion docs:** [monster-asset-list.md](monster-asset-list.md), [lore-spine.md](lore-spine.md), [design-pillars.md](design-pillars.md), [WO-001](work-orders/WO-001-web-test.md)

---

## What was checked

v0.1 was written from the written art inventory and from file names.  No image had been opened, and it missed art that already exists.  v0.2 is checked against the art itself.  v0.4 adds Nathan's room art: nine sheets, a visual index, and a rat run loop.

| Set | What it holds for rooms | How it was checked |
| --- | --- | --- |
| Repo, `art/source/` | `room-6.png` and `door-bulkhead.png` | Opened at full size. |
| First art drop, 73 files | Ten room floors, a sheet of ten small rooms, a corridor tileset, the bulkhead door, two furniture atlases, a token sheet, and a sticker sheet | Seen as thumbnails on the contact sheets from the first design chat.  The zip is not in the project.  Piece types are confirmed.  Fine detail and exact counts are unconfirmed. |
| Second pack, 36 files | No rooms and no furniture.  The gear sheets hold a teleporter pad, a crystal, canisters, cases, helmets, armor, and ray guns. | Every file opened. |
| Room art, 9 sheets and an index | Eighty-one pieces: architecture, markers, furniture, debris, and a set for every room type below.  The index shows twenty more pieces as thumbnails. | Every sheet opened at full size and checked on a dark background. |
| Rat run loop, 33 files | Thirty frames of a running rat, one sheet of the same frames, a preview, and a timing note. | Every frame opened and measured. |
| Door lamps, 3 files | A red lamp, a blue lamp, and an unlit white lamp for the door light | Every file opened, along with Nathan's two mockups of the lamps on the bulkhead door. |

Short names used below:

* **Rooms:** `room-1.png` to `room-10.png` and `room-small-1.png`
* **Corridor sheet:** `Optional Sci-Fi Corridor Tileset Sprite Sheet.png`
* **Interior atlas:** `Sci-Fi Spaceship Interior Tile Atlas.png`
* **Station atlas:** `Sci-Fi Station Asset Atlas.png`
* **Token sheet:** `Sci-Fi Game Asset Token Sheet.png`
* **Sticker sheet:** `Retro Alien Invasion Sticker Sheet.png`
* **Pack 2 gear:** `g_various.png` and `g_various_2.png`
* **Sheet 1 to Sheet 9:** `Untitled1.png` to `Untitled9.png` in `art/source/room-art/`
* **Index:** `Visual-Index.jpg` in the same folder
* **Rat run:** the files in `art/source/SpaceCow-Rat-Run-30/`

[art/README.md](../art/README.md) lists the nine pieces on each sheet.

Four facts for reading the "On hand" column:

* The first drop's room art is drawn in steel grey with cyan and amber lights.  Pack 2's heroes, monsters, and gear are drawn in brass, red, and cream.  The room art sheets are drawn in cream, burnt orange, and brushed steel with cyan lights.  Whether a first-drop piece is reused, restyled, or redrawn is Nathan's call.  "On hand" says a version exists and nothing more.
* The room floors are fixed-size pictures with the grid drawn in.  The first design chat measured those grids at 72 to 79 px and found that they do not match each other.  A room of any size still needs a kit sliced from them.
* "Index only" marks a piece that the index shows as a thumbnail and that has no file in the repository.  There are twenty: the modular test room (a floor tile, four wall edges, four outer corners, the bulkhead, two corridors, a fog edge, and a tube light pool), a mitered inner corner, and five floor tiles without frames.
* Every piece on the room art sheets is one still picture.  The rat is the only piece with frames.

## How to read it

* **On hand.**  "Yes" means a version exists.  "Partly" means some of it exists.  "No" means nothing was found in any set.
* **Use.**  What it does in play.
* **Size.**  A suggested footprint in floor cells.
* **Moves.**  Environmental animation that would help.  Lights, machines, fire, and a tiny rat are welcome.  Creatures stay still.
* **Look pitch.**  One line in the late-70s retro futurism space disco style to riff on.  Art direction is Nathan's.  Where a piece is on hand, the art is the answer, and the pitch is only the earlier offer.

## What each piece needs

* Drawn from above at a three-quarter angle.  The two furniture atlases are drawn this way.
* A transparent background.
* A footprint in whole floor cells.
* For a piece that moves: a short loop of two to four frames, or an on state and an off state.
* A piece that goes on a wall is drawn top-down.  Set by Nathan, 2026-12-06.  See "Wall pieces" below.

## The count

| Group | Pieces | On hand | Partly | Nothing found |
| --- | --- | --- | --- | --- |
| First, for WO-001 | 6 | 5 | 1 | 0 |
| Core kit for full floors | 26 | 25 | 1 | 0 |
| Flavor sets by room type | 49 across ten room types | 49 | | 0 |

## Still missing, in one place

The room art sheets cover every piece that v0.3 listed as missing, except these two.

* **Fog of war.**  The index shows a fog edge.  It is index only.  This one may be done in code.
* **Mitered inner corner.**  The index shows one.  It is index only.

The open door is off this list.  Set by Nathan: no open door gets drawn, and a dual light over the door shows its state.  See "Door states" below.

Five more notes:

* **Wall pieces.**  Set by Nathan: anything on a wall needs top-down art.  The wall pieces on the sheets are drawn face-on.  The list is under "Wall pieces" below.
* **Door light.**  On hand.  Nathan drew three lamp tiles: red, blue, and unlit.  See "Door states" below.
* **Index only.**  The other seventeen index-only pieces are the modular test room, the two corridors, the tube light pool, and the five floor tiles without frames.
* **Only in the first drop's style.**  A forklift, a pallet jack, reactor cores, sofas, armchairs, coffee tables, trees, bushes, and corn are not on the room art sheets.
* **Moving states.**  Every piece on the sheets is one still.  Flicker, glow, pulse, and shimmer can be done in code over a still.  A door needs no drawn open state, because its dual light shows the state.

---

## 1. First: what WO-001 needs

| Piece | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Room kit: floor, wall edge, outer corner | Yes.  `room-6.png` is in the repo.  The index shows a kit in the same steel grey: a floor tile, four wall edges, and four outer corners (index only).  The first drop holds nine more room floors in other colors and a sheet of ten small rooms.  All are whole-room pictures that need slicing. | Builds the room at any size. | Tiles | No | Cream molded wall panels with rounded corners and one stripe running the length of the wall, over big square floor tiles. |
| Door | Yes.  The closed door is in the repo, and the index shows it as "bulkhead."  The atlases and the token sheet hold several more closed doors.  No open door gets drawn.  The red, blue, and unlit door lamps are in the repo.  See "Door states" below. | Opens on the step that moves into it.  Hides the corridor until then. | 1 wide | The dual light over the door flips. | A rounded sliding door in a chrome frame with a light bar across it. |
| Corridor strip | Yes.  The corridor sheet holds straights, corners, a U turn, a T, a cross, a doorway piece, and ten floor tiles.  The index shows a corridor one wide and a corridor two wide, each with a floor stripe (index only). | The short hallway behind the door. | 1 or 2 wide | No | The same wall panels, narrower, with a floor stripe that leads onward. |
| Light fixture | Yes.  Sheet 9 holds a tube light in a steel housing with one end dimmer than the other.  It is drawn face-on, so it waits on a top-down version.  See "Wall pieces" below this table.  The index shows a soft pool of light to lay under it (index only).  The interior atlas holds three small wall lights. | Where the light's crackle comes from.  Throws its own pool of light. | 1 | Flicker | A long tube light in a chrome housing, with one end dimmer than the other. |
| Fog of war | Partly.  The index shows a fog edge (index only). | Hides what the hero has not seen. | Overlay | Slow drift | Soft black with a thin haze at the edge.  This one may be done in code. |
| Tiny rat | Yes.  The rat run is a thirty frame run loop, seen from the side and facing right.  Sheet 9 holds a running pose and a sitting pose. | The background critter that skitters along a wall. | Under 1 | Two or three frame scurry | A small space rodent seen from above, with a long tail and oversized ears. |

### Door states (set by Nathan, 2026-12-06)

* No open door gets drawn.  The view is top-down, and most future doors open up, down, or to the side instead of outward.
* A variation on the same door says that it is open.  Nathan's first thought was the light color.
* The variation is a dual light on the door: two small lamps side by side, `[  ][  ]`.
* Nathan's call on the lamps: "Two lights.  Blue open, red closed.  two different positions."
* **Closed:** the red lamp is lit, and the blue lamp's place shows the unlit white lamp.
* **Open:** the blue lamp is lit, and the red lamp's place shows the unlit white lamp.
* **Positions,** from his two mockups on the bulkhead door: both lamps sit on the wall strip to the left of the door.  The red lamp is the outer one, farther from the door.  The blue lamp is the inner one, next to the door frame.

The lamp art, in `art/source/`:

| File | Lamp |
| --- | --- |
| `Vintage ruby indicator lamp tile-1.png` | Red, lit.  Closed. |
| `Sapphire blue square signal light-2.png` | Blue, lit.  Open. |
| `Powerless frosted white board-game fixture.png` | Unlit white.  Fills whichever place is not lit. |

Facts on hand:

* The three tiles are 1254 px square with the same steel frame in the same place, so one can be swapped for another without a shift.
* Sizes measured from the mockups against `door-bulkhead.png`, which is 2172 px wide.  Each lamp is about 78 px square and sits on the center line of the strip.  The red lamp's center is about 640 px left of the door's center.  The blue lamp's center is about 545 px left of it.  These numbers are approximate.
* The closed door stills carry their own lights: a cyan bar on the bulkhead door, two amber lights on the boss door, and a red beacon on the exit hatch.
* Two lamps show the state by position as well as by color.  A player who has trouble telling colors apart can still read it.

Open, and Nathan's to set:

* Whether the boss door and the exit hatch carry the same two lamps.  The mockups show the bulkhead door only.

### Wall pieces (set by Nathan, 2026-12-06)

* Nathan's call after his first play of the web test: "we'll need a top down for anything on the wall."
* What he saw: the porthole on the corridor wall read wrong.  It is drawn face-on, the way a person standing in the room would see it.  The board is seen from above.
* Web test v0.1 used four wall pieces.  All four are drawn face-on, and v0.1.1 pulled them.  A wall piece goes back in when its top-down version exists.
* His idea for the lights, not built: "we can use some other method to suggest lighting, like a moving sun outside or something."

Checked for this list on 2026-12-06: all nine room art sheets were opened again and each piece was looked at for its angle.

**Pulled from the web test.**  These four need a top-down version first:

| Piece | Sheet | What the face-on art shows |
| --- | --- | --- |
| Tube light | 9 | A long tube in a steel housing, seen from the front |
| Window wall | 9 | A round porthole onto a galaxy, seen from the front |
| Vent wall | 9 | A louvered vent in a cream panel, seen from the front |
| Damaged wall | 9 | A cracked cream panel with cable hanging out, seen from the front |

**Drawn at the same face-on angle, and in no build yet.**  The same call covers these when a room needs them:

| Piece | Sheet |
| --- | --- |
| Wall poster | 6 |
| Wall chart | 4 |
| Diplomas | 1 |
| Recording window | 1 |
| Observation window | 8 |
| Secret door | 3 |
| Exit hatch | 9 |

**Flat-fronted pieces that could hang on a wall or stand on the floor.**  Whether the call covers them is Nathan's to say: the viewscreen, fuse panel, and monitors on sheet 7, the theory board and dome window on sheet 1, and the ray rack on sheet 2.

Facts on hand for the drawing:

* The bulkhead door is drawn from above as a strip.  It is the wall piece the build keeps.
* The wall strip in the room kit is thin.  On the kit's 74 px cell, the frame is 45 px deep on the north and south sides, 51 px on the west, and 56 px on the east.  The lit steel rim along its floor edge is about 15 px.
* The three door lamps sit on the bulkhead's strip, where Nathan's mockups put them.  They stay in.
* The web test lights its room with two pools on the floor and no fixture picture for now.  That is Claudia's stand-in until a fixture or another way of showing light is chosen.

Offers from Claudia.  None of these are approved:

* A flat thing on an upright wall shows only its top edge from straight above.  A poster, a chart, or a diploma may need another home to be seen at all: a floor stand, a tilted board, or a tabletop.
* A window from above could be a gap in the wall strip with a pane seen edge-on.  That pairs with the moving sun idea, with light crossing the floor from the pane.
* A wall light from above could be a slim housing lying along the strip with its glow spilling onto the floor side.

---

## 2. Core kit for full floors

### Architecture

| Piece | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Mitered inner corner | Partly.  The index shows one (index only).  The corridor sheet has corridor corners. | Lets rooms take any shape. | Tile | No | Matches the room kit. |
| Wall variants: window, vent, damaged | Yes.  Sheet 9 holds a round window onto a galaxy, a louvered vent, and a cracked panel with cable hanging out.  All three are drawn face-on, so they wait on top-down versions.  See "Wall pieces" in section 1.  The atlases hold more windows and vents. | Variety along long walls. | 1 wide | Stars drift in the window.  The vent puffs steam. | A porthole with a chrome rim, a louvered vent, and a cracked panel with cable hanging out. |
| Column | Yes.  Sheet 9 holds a steel column with a ring of cyan panels. | Blocks movement and line of sight. | 1x1 | Panel glow | A fat chrome column with a ring of backlit panels. |
| Boss door | Yes.  Sheet 9 holds a wide double door under a gold bar, with two amber lights.  Both atlases hold a double blast door with hazard stripes. | Tube stations unlock in front of these. | 2 wide | Chaser lights | Double width, with gold trim and a row of lights that run around the frame. |
| Exit hatch | Yes.  Sheet 9 holds a round striped hatch with a red beacon.  The station atlas holds an eight-sided vault hatch. | The way out with a cow. | 1 or 2 wide | Warning light | A heavy round airlock hatch with hazard stripes and a beacon. |
| Floor variants: shag, grate, lit panels, grass | Yes.  Sheet 1 holds shag, a grate, and lit panels, each in a steel frame.  Sheet 8 holds grass and a frosted floor in frames.  The index shows all five without frames (index only).  The corridor sheet and the small rooms hold grates, mesh, hazard stripes, and plain floors in ten colors. | Changes the flavor of a room at a glance. | Tile | The lit panels glow | Deep shag in burnt orange, a steel grate, backlit dance floor squares, and trimmed grass. |

### Markers

| Piece | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Teleporter pad | Yes.  Sheet 3 holds a round steel pad with cyan rings.  Pack 2 gear holds a pad with rings of light.  The token sheet holds a beam pad. | Replaces stairs.  Sound echoes near it. | 1x1 | Shimmer | A round pad of lit rings under a column of sparkling light. |
| Tube station | Yes.  Sheet 3 holds an upright glass tube with a capsule inside. | Where a dive starts.  It does not carry livestock. | 1x2 | Capsule light | A clear upright tube with a chrome capsule inside, sized for one person. |
| Gear pile | Yes.  Sheet 3 holds a heap of kit: a winged helmet, a red suit, air tanks, a glove, and a ray pistol.  The index calls it "fallen gear." | A fallen hero's gear, left where they died. | 1x1 | One glint | A heap of kit: helmet, pack, and weapon. |
| Trap and secret markers | Yes.  Sheet 3 holds an open pit hatch with hazard stripes and a ladder, a rubble heap, and a wall panel left ajar with light leaking out. | Pit, blocked square, hidden door. | 1x1 each | No | An open floor hatch with hazard stripes, a rubble heap, and a wall panel left slightly ajar with light leaking out. |
| Spawner | Yes.  Sheet 3 holds a pad lit in red.  The token sheet holds a vortex and a void rift. | Test concept.  Brings in more monsters when a floor needs them. | 1x1 | Shimmer | A teleporter pad lit in the hostile color. |

### Furniture

HeroQuest pieces are anchors for function and footprint only, the same way the roster anchors monsters.  The designs are our own.  The eleven anchor names match the identification guide in Nathan's reference photo.  The sizes are from memory, and his own sets can confirm them.

| Piece | HeroQuest anchor | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- | --- |
| Lounge table | Table | Yes.  Sheet 5 holds a smoked glass table on a chrome pedestal with four stools.  The interior atlas holds five more tables. | Blocks movement.  Searchable. | 2x3 | No | Smoked glass on a chrome pedestal, with molded stools tucked under it. |
| Command chair | Throne | Yes.  Sheet 5 holds a high-backed egg chair in orange on a swivel base, with lit armrests. | Marks a leader's room. | 1x1 | Armrest lights | A high-backed egg chair on a swivel base, in orange vinyl. |
| Lab bench | Alchemist's bench | Yes.  Sheet 5 holds a white bench with test tubes, flasks, and a burner. | Searchable for consumables. | 2x3 | Bubbling flask | White laminate with glassware, a burner, and colored liquids. |
| Control console | Sorcerer's table | Yes.  Sheet 5 holds a wood-grain console with a green radar screen, two meters, and rows of switches.  Sheet 7 holds a ring of consoles.  Both atlases and the token sheet hold more. | Terminals and hacking. | 2x3 | Blinking bulbs, a live screen | Wood-grain panels, rocker switches, sliders, rows of bulbs, and a green CRT. |
| Cargo case | Treasure chest | Yes.  Sheet 5 holds a cream case with steel latches and an orange stripe.  Sheet 4 holds a footlocker.  Both atlases, the token sheet, and pack 2 gear hold more. | Holds loot. | 1x1 | One glint | A molded cream case with chrome latches and a stripe. |
| Cryo pod | Tomb | Yes.  Sheet 5 holds an open pod.  Sheet 8 holds a row of three pods with a figure in each.  The atlases hold more. | Where a Cryo-Mummy sleeps. | 2x3 | Frost mist | A glass-lidded capsule on a chrome base, frosted over, lit blue. |
| Examination table | Rack | Yes.  Sheet 5 holds a padded orange table with a lamp on an arm.  Sheet 7 holds a big lamp and an instrument tray.  The atlases hold med beds, a stretcher, and an exam chair. | The probe room. | 2x3 | Lamp sway | A padded table under a large adjustable lamp, with a tray of instruments. |
| Tape library | Bookcase | Yes.  Sheet 5 holds a reel-to-reel drive over shelves of cartridges. | Searchable. | 1x3 | Turning reels | A wall unit of reel-to-reel drives and cartridge shelves. |
| Lockers | Cupboard | Yes.  Sheet 5 holds a row of three orange lockers.  Both atlases hold more. | Searchable. | 1x3 | No | A row of rounded lockers in burnt orange with number plates. |
| Ray gun rack | Weapons rack | Yes.  Sheet 2 holds a rack of three ray pistols and two rifles.  The station atlas holds a rifle rack, a wall rack of guns, and an armor rack. | Marks an armory. | 1x3 | Charging light | A wall rack of ray pistols and rifles. |
| Cone fireplace | Fireplace | Yes.  Sheet 2 holds an orange cone fireplace on a steel foot, with a fire burning. | A light source. | 1x3 | Fire | A freestanding cone fireplace in orange enamel on a round hearth. |

### Rocks and debris

| Piece | On hand | Use | Size | Moves | Look pitch |
| --- | --- | --- | --- | --- | --- |
| Rubble pile | Yes.  Sheet 3 holds a heap of fallen panels, girders, and cable.  The station atlas and the token sheet hold more. | A blocked square. | 1x1 | No | Fallen ceiling panels, bent struts, and loose cable. |
| Asteroid chunk | Yes.  Sheet 3 holds one pitted rock with gold and teal flecks.  Sheet 1 holds a larger cluster.  The station atlas, the token sheet, and the sticker sheet hold more. | A bigger blocker for breached rooms. | 1x1 and 2x2 | No | Pitted rock with bright mineral flecks, punched through the hull. |
| Crystal outcrop | Yes.  Sheet 3 holds a purple and teal cluster.  The station atlas, the token sheet, and pack 2 gear hold more. | A blocker that fits the Crystal Sentinel's rooms. | 1x1 | Glint | A faceted growth that catches the light. |
| Hull breach | Yes.  Sheet 2 holds a torn hole in steel plate with stars behind it. | A hazard.  It comes from an unapproved suggestion in the pillars. | 1x1 and up | Drifting debris | A torn hole in the floor with stars behind it. |

---

## 3. Flavor sets by room type

Small pieces that tell the player what kind of room this is.  Every set is an offer.  Every set now has art on the room art sheets.

| Room | On the room art sheets | Only in the first drop's style | What moves |
| --- | --- | --- | --- |
| Lounge | Sheet 2: conversation pit, bar with stools, mirror ball, hi-fi console, fern, shag rug.  The lounge table and the cone fireplace are under Furniture. | Sofas, armchairs, coffee tables | The mirror ball turns and throws dots.  The hi-fi lights pulse. |
| Lab | Sheet 4: specimen tank, lab terminal, instrument cart, sample fridge, wall chart.  The lab bench is under Furniture. | None | The tank bubbles.  The terminal screen scrolls. |
| Crew quarters | Sheet 4: bunk, footlocker, wardrobe, bedside table.  Sheet 6: wall poster, crew lamp. | None | The lamp flickers. |
| Cargo bay | Sheet 6: crate stack, canisters with a beacon on top, loading cart, cargo net, floor arrows. | Forklift, pallet jack | A warning beacon turns. |
| Engine room | Sheet 6: generator, pipe run.  Sheet 7: fuse panel, fuel cells, catwalk grate. | Reactor cores | The generator pulses.  A pipe leaks steam.  The fuse panel sparks. |
| Control room | Sheet 7: viewscreen, console ring, star map.  The command chair is under Furniture. | None | The view screen and the bulbs. |
| Probe room | Sheet 7: big lamp, monitors, instrument tray.  Sheet 8: observation window.  The examination table is under Furniture. | None | The monitors. |
| Cryo bay | Sheet 8: cryo row, coolant tanks, frosted floor.  The single cryo pod is under Furniture. | None | Frost mist. |
| Pasture dome | Sheet 8: grass floor, hay bale, water trough, fence rail, sun lamp.  Sheet 1: dome window, with two cows grazing under the stars. | Trees, bushes, corn | Stars drift past the dome. |
| Dr. Zenthraxa's rooms | Sheet 1: theory board, diplomas, measuring stall, recording window with a red light. | None | A recording light. |

The pasture dome comes from the lore: the cows are often found just grazing in fields.

Dr. Zenthraxa is never revealed.  That is set by Nathan: she is always in the shadow and always a silhouette.  No piece in her rooms shows her face.  If she appears in a room at all, it is as a silhouette.  The four pieces on sheet 1 show no figure.

---

## 4. Tall and low: what blocks a shot

Set by Nathan on 2026-12-06, after a crate stack stopped his shot in the web test: "I think we should establish what items are tall, like the lockers, that block shots, and what are just small crates that shouldn't."

* A tall piece stops a shot, both ways.  A low piece stops none.
* His two examples are set: the lockers are tall, and small crates are low.
* Every other row below is a proposal from Claudia for Nathan to adjust.  All nine room art sheets were opened again on 2026-12-06, and each piece was judged from its picture.
* The test behind the proposal: a piece is tall when it stands about head high or higher and is solid enough to hide a person.  The test is an offer as well.
* "Close call" marks a row that could go either way.
* Height says nothing about steps.  A low piece can still block a step.
* In the web test, seeing and shooting use one line, so a tall piece also hides what stands behind it.  That is the build's choice.
* In the web test, holding X puts a glowing outline on every tall piece the hero has seen.  Set by Nathan, in v0.1.12.
* The web test follows this list from v0.1.10.  Its copy of the list is `prototype/web-test/src/data/props.ts`.  The "In the web test" column marks the pieces that build uses.

### Tall: stops a shot

| Piece | Sheet | What the art shows | In the web test |
| --- | --- | --- | --- |
| Lockers | 5 | Nathan's example of a tall piece.  A row of three full-height lockers. | Yes |
| Column | 9 | A steel column from floor to ceiling. | Yes |
| Tube station | 3 | Close call.  An upright tube sized for one person, so it stands over head height.  The tube is glass, with a steel frame and a capsule filling it. | Yes |
| Tape library | 5 | A wall unit of drives and shelves, as high as a bookcase. | Cut, not placed |
| Wardrobe | 4 | A full-height cabinet with two doors. |  |
| Bunk | 4 | Two beds, one over the other, in a solid shell. |  |
| Sample fridge | 4 | Close call.  Drawn with a full door and two shelves.  It could be read as a small counter fridge. |  |
| Specimen tank | 4 | A tank on a machine base with a fan housing on top. |  |
| Cone fireplace | 2 | A wide enamel cone with a flue that runs up to the ceiling. |  |
| Fuel cells | 7 | Three upright cells in a steel rack. |  |
| Cryo row | 8 | Three upright pods, each with a standing figure inside. |  |
| Coolant tanks | 8 | Two big tanks joined by a pipe over the top. |  |
| Crystal outcrop | 3 | Close call.  The longest spires look head high. |  |
| Asteroid, large | 1 | Close call.  A cluster of boulders, pitched as the bigger blocker for breached rooms. |  |

### Tall if it stands on the floor

Six flat-fronted pieces could hang on a wall or stand on the floor, and which one is Nathan's to say (see "Wall pieces").  On a wall, the wall already stops the shot.  Standing on the floor, each is a panel about as high as a person, so it would be tall.

| Piece | Sheet |
| --- | --- |
| Ray rack | 2 |
| Monitors | 7 |
| Theory board | 1 |
| Viewscreen | 7 |
| Fuse panel | 7 |
| Dome window | 1 |

### Low: a shot passes over it

| Piece | Sheet | What the art shows | In the web test |
| --- | --- | --- | --- |
| Crate stack | 6 | Three cases, two on the floor and one on top, about waist high.  Claudia reads these as his "small crates."  This is the piece that stopped his shot in the web test. | Yes |
| Cargo case | 5 | One case, knee high. | Yes |
| Canisters | 6 | Close call.  Three cylinders with a beacon on top, drawn about chest high. | Yes |
| Console | 5 | A desk-high console. | Yes |
| Generator | 6 | A boxy machine about waist high. | Yes |
| Fallen gear | 3 | A heap of kit on the floor. | Cut, not placed |
| Footlocker | 4 | One case, knee high. |  |
| Bedside table | 4 | A small round table. |  |
| Lab terminal | 4 | A desk-high terminal with its screen on top. |  |
| Instrument cart | 4 | An open cart with two shelves. |  |
| Lounge table | 5 | A glass table with four stools. |  |
| Command chair | 5 | Close call.  The shell of the egg chair stands about shoulder high. |  |
| Lab bench | 5 | A counter with glassware on it. |  |
| Cryo pod | 5 | One open pod, lying down. |  |
| Examination table | 5 | A padded table.  The lamp arm above it is thin. |  |
| Crew lamp | 6 | A small lamp. |  |
| Loading cart | 6 | A flat cart with a push handle. |  |
| Cargo net | 6 | A netted bundle of bales, about waist high. |  |
| Pipe run | 6 | A bend of duct at floor level. |  |
| Conversation pit | 2 | Sunken seating, below floor level. |  |
| Bar | 2 | Close call.  The counter is waist high.  The bottle shelf behind it stands higher. |  |
| Hi-fi console | 2 | A low sideboard. |  |
| Fern | 2 | A potted plant, leafy and about chest high. |  |
| Measuring stall | 1 | Open rails and a gauge post.  A shot passes between the rails. |  |
| Rubble pile | 3 | A heap about knee high. |  |
| Asteroid | 3 | Close call.  One boulder that fills a cell, about chest high. |  |
| Console ring | 7 | A ring of desk-high consoles. |  |
| Star map | 7 | A round table with a lit top. |  |
| Big lamp | 7 | A lamp on a thin jointed arm. |  |
| Instrument tray | 7 | A flat tray. |  |
| Hay bale | 8 | One bale, knee high. |  |
| Water trough | 8 | A low tub. |  |
| Fence rail | 8 | Two posts and two rails, open between them. |  |
| Sun lamp | 8 | A lamp head on a short stand. |  |

### Pieces with no height to rule on

| Kind | Pieces | Why |
| --- | --- | --- |
| Flat on the floor | Sheet 1: shag floor, grate floor, lit floor.  Sheet 2: hull breach, shag rug.  Sheet 3: teleporter pad, pit, spawner.  Sheet 6: floor arrows.  Sheet 7: catwalk grate.  Sheet 8: frosted floor, grass floor. | Nothing stands up from the floor. |
| On a wall | Sheet 1: diplomas, recording window.  Sheet 3: secret door.  Sheet 4: wall chart.  Sheet 6: wall poster.  Sheet 8: observation window.  Sheet 9: tube light, window wall, vent wall, damaged wall. | The wall stops the shot already. |
| Doors | Sheet 9: boss door, exit hatch. | A closed door stops a shot.  An open one does not. |
| Overhead | Sheet 2: mirror ball. | It hangs from the ceiling, above a shot. |
| Critters | Sheet 9: the running rat and the sitting rat. | They are not furniture. |

The count: 14 tall, 6 tall if they stand on the floor, 34 low, and 27 with no height to rule on.  That is all 81 pieces on the nine sheets.

---

## Outside this list

The art inventory's other gaps are not room dressing: dice faces, card faces, the HUD, and fonts.

One gear picture is needed, noted by Nathan on 2026-12-06: "note the need for a standalone fist."

* **A standalone Power Fist.**  The Power Fist card shows a crop of Ermess's own fist from the hero sheet, so its edges are cut flat.  The gear sheets were opened again and checked: `g_various.png` holds blades, a baton, pistols, rifles and a canister, and `g_various_2.png` holds fifty-one small icons.  Neither holds a fist or a gauntlet.
* What would fit the card: the fist by itself on a transparent background, in the same orange and cream armor as Ermess.  The look is Nathan's.

## Open

* The look of the room kit itself, and whether first-drop room art is reused, restyled, or redrawn
* Which room types the floor builder uses
* Furniture sizes, to be checked against the HeroQuest sets
* Which pieces are tall.  "Tall and low" holds a proposal for every piece, with the close calls marked.
* The tile hazards in the pillars' suggestions: dark, sparking, venting gas, coolant flood, and a spilled-milk slick.  The token sheet already holds floor art for an oil slick, lava, ice, acid, a gas cloud, smoke, fire, and lightning.

## Change log

* **v0.9, 2026-12-06.**  Nathan noted the need for a standalone Power Fist picture.  Added under "Outside this list."  The web test shows what blocks a shot while X is held, from v0.1.12.
* **v0.8, 2026-12-06.**  Nathan's call on cover: tall pieces, like the lockers, block shots, and small crates do not.  Added "Tall and low" with a proposed height for every piece on the nine room art sheets.  The lockers and the small crates are his.  The rest is a proposal for him to adjust.
* **v0.7, 2026-12-06.**  Nathan's call after the web test: anything on a wall needs top-down art.  Added "Wall pieces" with the four pieces pulled from the web test, seven more drawn at the same angle, and six that are his to rule on.  His moving sun idea for lighting is recorded.
* **v0.6, 2026-12-06.**  Nathan's call on the door lamps: two lamps in two positions, blue lit for open and red lit for closed.  His three lamp tiles are in the repo.  The questions about what the lamps mean and their colors are closed.
* **v0.5, 2026-12-06.**  Nathan's call on doors: no open door gets drawn, and a dual light over the door shows its state.  The open door comes off the missing list.  Added "Door states."
* **v0.4, 2026-12-06.**  Checked against Nathan's room art: nine sheets, a visual index, and a rat run loop.  The "On hand" column now names the sheet for each piece.  The missing list drops from 39 entries to three.  Added "index only" for the twenty pieces the index shows without a file.
* **v0.3, 2026-12-06.**  Dr. Zenthraxa is never revealed, set by Nathan.  Noted under her rooms.
* **v0.2, 2026-12-06.**  Checked against the art on hand.  The "Source" column is replaced by "On hand."  Corrected v0.1, which listed the corridor as having no art and listed several pieces as new that already exist in the first drop.  Added the list of what is still missing.
* **v0.1, 2026-12-06.**  First list.
