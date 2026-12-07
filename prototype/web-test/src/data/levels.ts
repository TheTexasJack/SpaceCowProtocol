import type { LevelDef } from './types';

/*
 * WO-001: one room, one bulkhead door, and a short corridor behind it.
 *
 * The room is 10 by 7 cells.  The door is three cells wide, which is the size
 * the bulkhead art comes out at when its lamps are big enough to read.
 * Placement of everything here is a PLACEHOLDER for the web test.
 *
 * Map key:  '#' wall   '.' floor   'D' door   ' ' nothing
 * Columns:   012345678901234567890
 */
export const WEB_TEST: LevelDef = {
  id: 'wo-001',
  name: 'Web test',
  map: [
    ' #####################', //  0  corridor wall
    ' #..............D....#', //  1  corridor, and the storeroom past its locked door
    ' #..............D....#', //  2  corridor
    ' ####...##############', //  3  the short stretch behind the door
    '#####DDD####', //       4  the room's north wall and the door
    '#..........#', //       5
    '#..........#', //       6
    '#..........#', //       7
    '#..........#', //       8
    '#..........#', //       9
    '#..........#', //      10
    '#..........#', //      11
    '############', //      12
  ],
  heroStart: { x: 2, y: 10 },
  monsters: [
    // Three Drones in the room.  The lockers stand between the hero and the third.
    { kind: 'grey-drone', x: 8, y: 5 },
    { kind: 'grey-drone', x: 5, y: 6 },
    { kind: 'grey-drone', x: 9, y: 8 },
    // The two Troopers walk the corridor as a pair, end to end and back.  The route is a
    // PLACEHOLDER (WO-002, step 4).  One lap takes 18 ticks.
    { kind: 'grey-trooper', x: 12, y: 1, patrol: [{ x: 3, y: 2 }, { x: 12, y: 2 }] },
    { kind: 'grey-trooper', x: 14, y: 2, patrol: [{ x: 5, y: 2 }, { x: 14, y: 2 }] },
    // Nathan, 2026-12-07: "add one to the hall and we can test drones."  It stands guard by the
    // crates.  A robot drone has Mind 0, so a shut door stops it.  PLACEHOLDER spot.
    { kind: 'toaster-drone', x: 11, y: 1 },
  ],
  // WO-002, step 3: the storeroom door at the east end of the corridor is locked.  The key is
  // in the cargo case at the west end.  PLACEHOLDER layout.
  doors: [{ x: 16, y: 1, locked: true }],
  // A quick item on the floor at the back of the storeroom.  Stepping on it picks it up.
  items: [{ gear: 'tool-kit', x: 20, y: 2 }],
  alertSpawn: { kind: 'grey-drone', count: 2 },
  // A first floor: the hero's skeleton is fresh, so very weak.
  corpseTier: 'fresh',
  props: [
    // The tube station the dive starts from.
    { art: 'tube-station', x: 1, y: 11, w: 1, h: 2, drawW: 1.05, blocksMove: true, name: 'tube station' },
    // A block of lockers in the middle of the room.  It is tall, so it hides whatever stands
    // behind it.  Which pieces are tall is set in props.ts.
    // WO-002, step 5: the lockers are a container with a damage trap.  PLACEHOLDER contents.
    { art: 'lockers', x: 6, y: 9, w: 2, h: 2, drawW: 1.95, blocksMove: true, name: 'lockers', loot: ['door-key'], credits: 10, trap: 'damage' },
    // Nathan, 2026-12-07: "We could use the pillar in the first room, just put a green plus on it
    // and a 9 square aura around it."  A healing fountain: a way to heal outside of gear.
    { art: 'column', x: 3, y: 7, w: 1, h: 1, drawW: 0.8, blocksMove: true, name: 'healing fountain', heals: 1 },
    { art: 'console', x: 10, y: 11, w: 1, h: 1, drawW: 1.0, blocksMove: true, name: 'console' },
    { art: 'canisters', x: 10, y: 5, w: 1, h: 1, drawW: 0.95, blocksMove: true, name: 'canisters' },
    // Corridor.  Nothing here is tall, so the corridor has no cover from a shot.
    { art: 'cargo-case', x: 2, y: 1, w: 1, h: 1, drawW: 0.92, blocksMove: true, loot: ['door-key'], name: 'cargo case' },
    // The storeroom: two cases side by side, to prove R and a direction.  One has an alert
    // trap.  The other is locked and has a teleport trap.  PLACEHOLDER contents.
    { art: 'cargo-case', x: 18, y: 1, w: 1, h: 1, drawW: 0.92, blocksMove: true, credits: 25, trap: 'alert', name: 'supply case' },
    { art: 'cargo-case', x: 19, y: 1, w: 1, h: 1, drawW: 0.92, blocksMove: true, loot: ['health-canister'], locked: true, trap: 'teleport', name: 'strongbox' },
    { art: 'crate-stack', x: 9, y: 1, w: 1, h: 1, drawW: 1.0, blocksMove: true, name: 'crate stack' },
    // The generator stands in the storeroom now, clear of its door.
    { art: 'generator', x: 20, y: 1, w: 1, h: 1, drawW: 0.98, blocksMove: true, name: 'generator' },
  ],
  decals: [
    // No wall pieces.  Nathan's call after the play-test: anything on a wall needs top-down
    // art.  The porthole, vent, cracked panel and tube light fixture were drawn face-on, so
    // they are out until top-down versions exist.
    // Floor arrows that lead from the door down the corridor.
    { art: 'floor-arrows', x: 9.0, y: 2.5, w: 1.3, alpha: 0.85 },
  ],
  lights: [
    // Overhead tubes.  From above, a tube shows as the pool of light it throws.  There is no
    // fixture picture until a top-down one exists.  PROVISIONAL: Claudia's pick for this build.
    { x: 1.95, y: 5.4, poolX: 1.95, poolY: 5.9, poolW: 3.6, poolH: 2.8 },
    { x: 6.5, y: 1.4, poolX: 6.5, poolY: 1.9, poolW: 3.6, poolH: 2.8 },
  ],
  ratRuns: [
    { y: 11.86, x0: 2.3, x1: 9.8 },
    { y: 5.2, x0: 3.2, x1: 9.6 },
    { y: 2.86, x0: 8.2, x1: 14.6 },
  ],
};
