# Art asset inventory

Assessment of the first art drop (`The_SpaceCow_Protocol.zip`, 60 files, 153 MB), reviewed 2026-12-05.  The art itself is held out of the repository until the storage question (plain git versus Git LFS, public versus private) is settled.

## Summary

* 57 PNG files of original art and 3 JPG research photos.
* One exact duplicate: `Space Card Back 1.png` is byte identical to `card-back-1.png`.
* Three distinct art styles are mixed together (see "Style" below).
* Nothing in the pack is cut into individual sprites yet.  Every sheet is a loose arrangement with no fixed grid.

## Inventory

| Category | Files | Proposed home | Notes |
| --- | --- | --- | --- |
| Branding | `The Spacecow Protocol Emblem`, `The SpaceCow Protocol_ Cosmic Command` | `art/branding/` | Emblem has transparency and is ready for a title screen.  Cosmic Command is a finished poster or box cover. |
| Card backs | `card-back-1` through `card-back-8` | `art/cards/backs/` | Strongest set in the pack.  Consistent retro poster style.  Themes read as hero, monster, equipment, crew quarters, cargo, psionics, cow, station map. |
| Card frame | `Blank Sci-Fi Card Template` | `art/cards/frames/` | Usable frame with title bar, art window, stat strip, and text lines.  Style differs from the card backs. |
| Gag cards | `Classified Galactic Equipment Report-1`, `Galactic Compliance Evidence Report`, `Galactic Compliance Ray-Gun Evidence Report-3`, `The Compliance Cannon Equipment Card-4`, `Ultra-Ray 9000 Compliance Seizure Card-2` | `art/cards/gags/` | Image generator refusals rendered as in-universe paperwork.  Strong comedic voice.  Good seed for a "Galactic Content Compliance Office" faction or trap deck. |
| Heroes | `Eight Galactic Heroes Character Sheet` | `art/heroes/` | Eight candidates: soldier, mechanic, cat rogue, jellyfish mystic, android, sniper, dwarf with hammer, wolf psion.  Clean transparency.  Roughly 350 px tall each. |
| Hero and creature variants | `Cosmic Monster Character Collection-4`, `Sci-Fi Creature Token Sheet-2`, `Sci-Fi Monster Sticker Sheet-1`, `Sci-Fi Fantasy Character Lineup-3`, `Sci-Fi Fantasy Creature Lineup-5` | `art/heroes/variants/` | Five takes on the same four heroes plus one large alien beast.  The beast differs in every take, so that gives five boss candidates. |
| SpaceCow mascot | 10 files (`Cosmic Cow ...`, `Steampunk Space Cow ...`, `Galactic Steampunk Cow Astronaut-2`, `Whimsical Space Cow Engineer Drilling Crystal-3`) | `art/spacecow/` | High quality painterly renders.  Each one is a different design.  One needs to be picked as canon. |
| Monsters | `Alien Monster Pixel Art Sprite Sheet-4`, `Pixel Art Alien Monster Sprite Sheet-5`, `Retro Alien Monster Sprite Atlas-3`, `Retro Alien Monster Sprite Roster-1`, `Retro Alien Monster Sprite Sheet-2` | `art/monsters/` | About 100 small creatures per sheet at roughly 110 px each.  Greys, undead aliens, slimes, brain bugs, demons, UFOs, mimics.  The five sheets overlap heavily and no creature matches across sheets. |
| Weapons, large | 11 files (energy swords, katana, blasters, hand cannon, ray gun, bio rifle, stun wrench) | `art/items/weapons/` | Card illustration quality.  Two are pixel art style and the rest are painterly. |
| Artifacts, large | `Arcane Bronze Orb with Rune Rings-3`, `Psychic Crystal Steampunk Device-4` | `art/items/artifacts/` | Card illustration quality. |
| Item icons | `Retro Sci-Fi Equipment Inventory Sheet` | `art/items/` | About 100 icons covering melee, guns, grenades, armor, tools, relics, tomes, and farm gear.  Opaque black background. |
| Tokens and effects | `Sci-Fi Game Asset Token Sheet`, `Retro Alien Invasion Sticker Sheet` | `art/tokens/` | Area effects, status icons, crates, debris, doors, plus a 1950s Earth set (cars, farm, men in black). |
| Furniture | `Sci-Fi Spaceship Interior Tile Atlas`, `Sci-Fi Station Asset Atlas` | `art/environment/` | Beds, consoles, tables, lockers, tanks, shelves in three quarter top down view.  Station atlas has an opaque black background. |
| Board | `Centered Red Emblem Sci-Fi Board` | Not for use | See "Flagged" below. |
| Research photos | 3 files marked `REFERENCE` | `reference/` (git ignored) | Photos of a published board game.  Never committed. |

## Flagged

* **`Centered Red Emblem Sci-Fi Board.png` copies the room and corridor layout of the published board game it was modeled on.**  The 26 by 19 grid, the outer ring corridor, the four room clusters, and the central chamber all match.  New textures do not make the layout original.  The game needs its own map design, so this file stays out of the repository.
* The three `REFERENCE` photos are third party copyrighted material and stay local.

## Style

Three styles are present and they do not sit together cleanly yet.

1. **Retro pulp poster.**  Card backs, emblem, cover art.  Flat inks, limited red, navy, and gold palette.
2. **Chunky faux pixel art.**  Heroes, monsters, tokens, furniture.  This is the natural in-play style.
3. **Painterly 3D render.**  The cows and most large weapons.  Suits card illustrations and menus.

A workable split: style 1 for menus and card backs, style 2 for everything on the board, style 3 for card face illustrations.

## Technical quality

* **Resolution.**  Sheets are 1536 by 1024 or close to it.  Individual monsters and props land near 100 px, which is fine for a board token and thin for close ups.
* **No grid.**  Sprites are spaced by eye.  Each sheet needs slicing into individual files or a packed atlas with coordinates.
* **Transparency.**  Single objects and hero sheets have clean cutouts.  The dense sheets (`Pixel Art Alien Monster Sprite Sheet-5`, `Retro Alien Invasion Sticker Sheet`, `Sci-Fi Spaceship Interior Tile Atlas`, `Sci-Fi Game Asset Token Sheet`) carry a semi-transparent haze across 40 percent or more of the canvas and need an alpha cleanup pass.  Two sheets and all cards have no transparency at all.
* **Perspective.**  Furniture is top down, heroes and monsters are side on.  That combination works for a board game look where figures stand on a flat map.
* **Faux pixel art.**  Pixel sizes are uneven, so these should be scaled with smooth filtering or redrawn on a true grid.

## Gaps

* Original map: floor tiles, walls, doors (open and closed), corridors, and room layouts.
* Fog of war and unexplored room treatments.
* Dice faces.
* Hero portraits, character sheets, and a HUD.
* Card faces for treasure, equipment, powers, and events.
* Trap, pit, blocked square, secret door, and stairs or airlock markers.
* One canonical version of each monster with a fixed roster.
* Animation of any kind.
* Audio.
* Font choices.
