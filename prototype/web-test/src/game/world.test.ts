import { describe, expect, test } from 'vitest';
import { WEB_TEST as LIVE_LEVEL } from '../data/levels';
import { MONSTERS } from '../data/monsters';
import { NOPE, nope } from '../data/nope';
import { TIER_ORDER, withTier } from '../data/tiers';
import { PROP_HEIGHT } from '../data/props';
import { STEPS_4 } from './grid';
import { LOSE_TICKS, DEFAULT_FOG, HAND_MAX, MAX_PLAYER_SKELETONS, World, type Actor, type FogMode, type GameEvent } from './world';

/*
 * The level most checks run on: the web test without the Toaster Drone that joined the hall in
 * v0.1.24.  The checks were written around three Drones and two Troopers, and stay that way.
 * The Toaster Drone has its own checks, and the bot plays the level as it ships.
 */
const WEB_TEST = { ...LIVE_LEVEL, monsters: LIVE_LEVEL.monsters.filter((spawn) => spawn.kind !== 'toaster-drone') };

/*
 * Checks on the rules.  They run in Node with no browser: `npm test`.
 * The last test lets a simple bot play many games, to catch crashes and
 * to report how the PLACEHOLDER numbers balance out.
 */

function types(events: GameEvent[]): string[] {
  return events.map((event) => event.type);
}

/** The first step of the shortest walk from the hero to any cell the test picks. */
function walkToward(world: World, hero: Actor, isGoal: (x: number, y: number) => boolean): [number, number] | null {
  const { grid } = world;
  const from = new Int32Array(grid.width * grid.height).fill(-1);
  const start = grid.index(hero.x, hero.y);
  from[start] = start;
  const queue = [start];
  while (queue.length > 0) {
    const cell = queue.shift() as number;
    const cx = grid.xOf(cell);
    const cy = grid.yOf(cell);
    if (cell !== start && isGoal(cx, cy)) {
      let step = cell;
      while (from[step] !== start) {
        step = from[step];
      }
      return [grid.xOf(step) - hero.x, grid.yOf(step) - hero.y];
    }
    for (const [dx, dy] of STEPS_4) {
      const nx = cx + dx;
      const ny = cy + dy;
      const n = grid.index(nx, ny);
      if (!grid.inside(nx, ny) || from[n] >= 0) {
        continue;
      }
      // A goal cell may be an enemy or a case, which cannot be walked through.
      if (!isGoal(nx, ny) && (!grid.walkable(nx, ny, true) || world.actorAt(nx, ny))) {
        continue;
      }
      from[n] = cell;
      queue.push(n);
    }
  }
  return null;
}

/** A plain, sensible player: heal when hurt, shoot what is in reach, punch what is close, explore. */
function botTurn(world: World): GameEvent[] {
  const hero = world.hero;
  const enemies = world.actors.filter((a) => a.alive && a.discovered && a.type === 'monster');
  const heal = hero.hand.find((card) => card.gear.effect.type === 'heal');
  if (heal && hero.body <= 3) {
    return world.useCard(hero, heal.uid, hero.id);
  }
  // A case it can open, right beside it.  A locked one waits for a key.
  const hasKey = hero.hand.some((card) => card.gear.effect.type === 'key');
  const canOpen = (prop: { container: boolean; opened: boolean; locked: boolean } | null): boolean =>
    Boolean(prop && prop.container && !prop.opened && (!prop.locked || hasKey));
  if (enemies.length === 0) {
    const box = world.interactTargets(hero).find((target) => target.kind === 'container' && canOpen(world.grid.props[target.id]));
    if (box) {
      return world.interact(hero, box.cells[0].x - hero.x, box.cells[0].y - hero.y);
    }
  }
  const close = enemies.find((enemy) => world.adjacent(hero.x, hero.y, enemy.x, enemy.y));
  if (close) {
    return world.step(hero, close.x - hero.x, close.y - hero.y);
  }
  const gun = hero.hand.find((card) => card.gear.effect.type === 'attack' && card.gear.effect.reach > 1);
  if (gun) {
    const targets = world.validTargets(hero, gun.uid);
    if (targets.length > 0) {
      return world.useCard(hero, gun.uid, targets[0]);
    }
  }
  const step =
    walkToward(world, hero, (x, y) => enemies.some((enemy) => enemy.x === x && enemy.y === y)) ??
    walkToward(world, hero, (x, y) => {
      const prop = world.grid.propOn(x, y);
      return canOpen(prop) && world.seen[world.grid.index(x, y)] === 1;
    }) ??
    walkToward(world, hero, (x, y) => world.grid.isGround(x, y) && !world.seen[world.grid.index(x, y)]) ??
    walkToward(world, hero, (x, y) => Boolean(world.grid.doorOn(x, y) && !world.grid.doorOn(x, y)?.open));
  if (step) {
    return world.step(hero, step[0], step[1]);
  }
  return world.wait(hero);
}

describe('the web test level', () => {
  test('the same seed plays the same game', () => {
    const play = (seed: number): string => {
      const world = new World(WEB_TEST, ['ermess'], seed);
      const all = [...world.start()];
      for (let i = 0; i < 60 && !world.over; i += 1) {
        all.push(...botTurn(world));
      }
      return JSON.stringify(all);
    };
    expect(play(42)).toBe(play(42));
    expect(play(42)).not.toBe(play(43));
  });

  test('line of sight is the rule a game starts with, and every cell is in one of three states', () => {
    expect(DEFAULT_FOG).toBe('sight');
    const world = new World(WEB_TEST, ['ermess'], 1);
    expect(world.fog).toBe('sight');
    world.start();
    // A quiet room, so the walk to the door is only about what the hero can see.
    world.actors.filter((a) => a.type === 'monster' && a.y > 4).forEach((a) => (a.alive = false));
    const state = (x: number, y: number): 'in view' | 'shaded' | 'fog' => {
      const cell = world.grid.index(x, y);
      return world.visible[cell] ? 'in view' : world.seen[cell] ? 'shaded' : 'fog';
    };

    // From the tube: the floor past the lockers is in view.  The cell behind the column and the
    // corridor past the closed door have never been seen.
    expect(state(7, 10)).toBe('in view');
    expect(state(3, 5)).toBe('fog');
    expect(state(6, 2)).toBe('fog');

    // Into the doorway.  The lockers now stand between the hero and that floor: seen before, out
    // of view now.  The corridor ahead is in view, and its far end is still under the fog.
    world.hero.x = 6;
    world.hero.y = 5;
    world.step(world.hero, 0, -1);
    expect(state(7, 10)).toBe('shaded');
    expect(state(6, 2)).toBe('in view');
    expect(state(12, 1)).toBe('fog');

    // Back in front of the lockers, the same floor is in view again, and the corridor the hero
    // saw from the doorway is shaded.  Nothing seen goes back under the fog.
    world.hero.x = 5;
    world.hero.y = 10;
    world.step(world.hero, 1, 0);
    expect(state(7, 10)).toBe('in view');
    expect(state(6, 2)).toBe('shaded');
  });

  test('with whole-room fog, the first look shows the whole room and its three Drones, and nothing past the door', () => {
    const world = new World(WEB_TEST, ['ermess'], 1, 'room');
    const events = world.start();
    const found = events.filter((event) => event.type === 'discover');
    expect(found).toHaveLength(3);
    expect(found[0]).toMatchObject({ kind: 'grey-drone', newKind: true, count: 1 });
    expect(found[1]).toMatchObject({ kind: 'grey-drone', newKind: false, count: 2 });
    expect(found[2]).toMatchObject({ kind: 'grey-drone', newKind: false, count: 3 });
    expect(world.monstersLeft()).toBe(5);
    expect(world.seen[world.grid.index(6, 2)]).toBe(0);
    // Every enemy in the room is seen at once, so no card is ever dealt face down.
    expect(events.filter((event) => event.type === 'unknown')).toHaveLength(0);
    expect(world.unknowns()).toHaveLength(0);
  });

  test('the first look finds two Drones, and the one behind the lockers stays hidden, and nobody has noticed the hero', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    const found = world.start().filter((event) => event.type === 'discover');
    expect(found).toHaveLength(2);
    // Seeing them starts nothing.  Nathan: "LOS does not mean immediately engaged."
    expect(world.actors.filter((a) => a.type === 'monster' && a.mood !== 'calm')).toHaveLength(0);
    expect(world.engaged).toBe(false);
  });

  test('an unseen enemy in the hero\'s room is an unknown, and it turns into its own card when seen', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    const start = world.start();
    const drones = world.actors.filter((a) => a.monster?.id === 'grey-drone');
    const troopers = world.actors.filter((a) => a.monster?.id === 'grey-trooper');
    const hidden = drones.find((a) => !a.discovered)!;

    // From the tube: two Drones in view, and the one behind the lockers is known and unseen.
    expect(start.filter((event) => event.type === 'unknown')).toEqual([{ type: 'unknown', actor: hidden.id }]);
    expect(world.unknowns()).toEqual([hidden]);
    // The Troopers are past a closed door.  They are not in the room.
    expect(troopers.every((a) => !a.unknown)).toBe(true);
    // An unknown is no target.
    const pistol = world.hero.hand.find((card) => card.gear.id === 'ray-pistol')!;
    expect(world.validTargets(world.hero, pistol.uid)).not.toContain(hidden.id);
    expect(hidden.mood).toBe('calm');

    // A quiet room for the walk to the door.  A dead unknown gives its card back unturned.
    drones.forEach((a) => (a.alive = false));
    world.hero.x = 6;
    world.hero.y = 5;
    const doorway = world.step(world.hero, 0, -1);
    expect(doorway.filter((event) => event.type === 'unknown-gone')).toEqual([{ type: 'unknown-gone', actor: hidden.id }]);
    // The door is open, so the corridor is part of the room now.  Both Troopers are in it, unseen.
    expect(doorway.filter((event) => event.type === 'unknown').map((event) => (event.type === 'unknown' ? event.actor : -1)).sort()).toEqual(
      troopers.map((a) => a.id).sort(),
    );
    expect(doorway.filter((event) => event.type === 'discover')).toHaveLength(0);
    expect(world.unknowns()).toHaveLength(2);

    // One step on, the first Trooper comes into view: its face-down card is the one that turns.
    const first = world.step(world.hero, 0, -1).filter((event) => event.type === 'discover');
    expect(first).toHaveLength(1);
    expect(first[0]).toMatchObject({ kind: 'grey-trooper', newKind: true, count: 1, wasUnknown: true });
    expect(world.unknowns()).toHaveLength(1);

    // And the second, which joins the card already in the row.
    const second = world.step(world.hero, 0, -1).filter((event) => event.type === 'discover');
    expect(second).toHaveLength(1);
    expect(second[0]).toMatchObject({ kind: 'grey-trooper', newKind: false, count: 2, wasUnknown: true });
    expect(world.unknowns()).toHaveLength(0);
  });

  test('the fog switch changes rule mid-game, costs no turn, and counts no enemy twice', () => {
    const world = new World(WEB_TEST, ['ermess'], 1, 'room');
    world.start();
    // To line of sight: fog settles behind the furniture, and the three Drones stay found.
    const toSight = world.setFog('sight');
    expect(types(toSight)).toEqual(['shroud']);
    expect(world.fog).toBe('sight');
    expect(world.turn).toBe(0);
    expect(world.actors.filter((a) => a.type === 'monster' && a.discovered)).toHaveLength(3);
    for (const actor of world.actors.filter((a) => a.discovered)) {
      expect(world.seen[world.grid.index(actor.x, actor.y)]).toBe(1);
    }

    // Back to whole rooms: the same cells clear again and nothing is found a second time.
    const settled = toSight[0].type === 'shroud' ? toSight[0].cells : [];
    const toRoom = world.setFog('room');
    expect(types(toRoom)).toEqual(['reveal']);
    expect(toRoom[0].type === 'reveal' ? [...toRoom[0].cells].sort() : []).toEqual([...settled].sort());
    expect(world.turn).toBe(0);
    expect(world.setFog('room')).toEqual([]);
  });

  test('switching to whole rooms finds the Drone that line of sight kept hidden', () => {
    const world = new World(WEB_TEST, ['ermess'], 1, 'sight');
    world.start();
    expect(world.actors.filter((a) => a.type === 'monster' && a.discovered)).toHaveLength(2);
    const events = world.setFog('room');
    const found = events.filter((event) => event.type === 'discover');
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ kind: 'grey-drone', newKind: false, count: 3, wasUnknown: true });
    expect(world.unknowns()).toHaveLength(0);
    expect(world.turn).toBe(0);
  });

  test('tall pieces stop a line and low pieces do not', () => {
    // Nathan: "establish what items are tall, like the lockers, that block shots, and what are
    // just small crates that shouldn't."
    const world = new World(WEB_TEST, ['ermess'], 1);
    const tall = world.grid.props.filter((prop) => world.grid.opaque(prop.def.x, prop.def.y)).map((prop) => prop.def.art);
    const low = world.grid.props.filter((prop) => !world.grid.opaque(prop.def.x, prop.def.y)).map((prop) => prop.def.art);
    expect(tall.sort()).toEqual(['column', 'lockers', 'tube-station']);
    // Three cargo cases now: one in the corridor and two in the storeroom.
    expect(low.sort()).toEqual(['canisters', 'cargo-case', 'cargo-case', 'cargo-case', 'console', 'crate-stack', 'generator']);
    // Every piece in the level has a row in the height table, and the table has no other answer.
    WEB_TEST.props.forEach((prop) => expect(['tall', 'low']).toContain(PROP_HEIGHT[prop.art]));
  });

  test('the crate stack is small crates: the pistol shoots past it, and so do the Troopers', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    world.grid.doorOn(6, 4)!.open = true;
    // The room is already cleared, as it was when Nathan found the shot the crates blocked.
    world.actors.filter((a) => a.monster?.id === 'grey-drone').forEach((a) => (a.alive = false));
    const hero = world.hero;
    hero.x = 8;
    hero.y = 1;
    const [near, far] = world.actors.filter((a) => a.monster?.id === 'grey-trooper');
    near.x = 12;
    near.y = 1;
    far.x = 11;
    far.y = 2;
    near.discovered = far.discovered = true;
    const pistol = hero.hand.find((card) => card.gear.id === 'ray-pistol')!;

    // Right behind the crates, where he stood.  The line is clear both ways.
    expect(world.validTargets(hero, pistol.uid).sort()).toEqual([near.id, far.id].sort());
    expect(world.blockedTargets(hero, pistol.uid)).toEqual([]);
    expect(world.whyNot(hero, pistol.uid, near.id)).toBeNull();
    expect(world.inReach(near.x, near.y, hero.x, hero.y, 5)).toBe(true);
    expect(world.inReach(far.x, far.y, hero.x, hero.y, 5)).toBe(true);

    // Too far is its own answer.
    hero.x = 3;
    hero.y = 2;
    expect(world.whyNot(hero, pistol.uid, near.id)?.text).toBe('Out of reach.  The Ray Pistol reaches 6 cells and that is 9.');
  });

  test('behind the lockers, the pistol has no line, and the rules say what is in the way', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const drones = world.actors.filter((a) => a.monster?.id === 'grey-drone');
    drones.slice(1).forEach((a) => (a.alive = false));
    const drone = drones[0];
    const hero = world.hero;
    // The lockers cover columns 6 and 7 of rows 8 and 9.  The hero is on one side, the Drone on the other.
    hero.x = 5;
    hero.y = 9;
    drone.x = 8;
    drone.y = 9;
    drone.discovered = true;
    const pistol = hero.hand.find((card) => card.gear.id === 'ray-pistol')!;

    expect(world.validTargets(hero, pistol.uid)).toEqual([]);
    expect(world.blockedTargets(hero, pistol.uid)).toEqual([drone.id]);
    expect(world.whyNot(hero, pistol.uid, drone.id)).toEqual({ text: 'No clear line.  The lockers are in the way.', at: { x: 6, y: 9 } });
    // The same lockers stop a shot coming the other way.
    expect(world.inReach(drone.x, drone.y, hero.x, hero.y, 5)).toBe(false);

    // One row down, clear of the lockers, and the line is open both ways.
    hero.y = 10;
    drone.y = 10;
    expect(world.validTargets(hero, pistol.uid)).toEqual([drone.id]);
    expect(world.blockedTargets(hero, pistol.uid)).toEqual([]);
    expect(world.whyNot(hero, pistol.uid, drone.id)).toBeNull();
    expect(world.inReach(drone.x, drone.y, hero.x, hero.y, 5)).toBe(true);
  });

  test('a diagonal step is one move, and the enemies step on the diagonal too', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    expect(world.eightWay).toBe(true);
    // One Drone, straight up the diagonal from the hero, so its shortest walk is diagonal steps.
    const [drone, ...others] = world.actors.filter((a) => a.monster?.id === 'grey-drone');
    others.forEach((a) => (a.alive = false));
    world.hero.x = 2;
    world.hero.y = 10;
    drone.x = 7;
    drone.y = 5;
    // It is in the fight already, so it answers each step.
    drone.mood = 'engaged';
    const events = world.step(world.hero, 1, -1);
    expect(world.turn).toBe(1);
    expect([world.hero.x, world.hero.y]).toEqual([3, 9]);
    // The hero and the Drone.  The Troopers behind the door walk on too, and are not counted.
    const moved = events.filter((event) => event.type === 'move' && (event.actor === world.hero.id || event.actor === drone.id));
    expect(moved).toHaveLength(2);
    expect([drone.x, drone.y]).toEqual([6, 6]);
  });

  test('a bump on the diagonal around a corner lands, for the hero and for an enemy', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    world.grid.doorOn(6, 4)!.open = true;
    const [drone, ...others] = world.actors.filter((a) => a.monster?.id === 'grey-drone');
    others.forEach((a) => (a.alive = false));
    // The Drone stands in the doorway.  The hero is in the room, one cell down and to the left,
    // with the corner of the wall between them.
    drone.x = 5;
    drone.y = 4;
    world.hero.x = 4;
    world.hero.y = 5;
    expect(world.grid.tileAt(4, 4)).toBe('wall');
    const before = world.hero.body;
    const events = world.step(world.hero, 1, -1);
    const attacks = events.filter((event) => event.type === 'attack');
    // The hero swings around the corner, and the Drone, if it lives, swings back the same way.
    expect(attacks[0]).toMatchObject({ attacker: world.hero.id, target: drone.id, ranged: false });
    if (drone.alive) {
      expect(attacks[1]).toMatchObject({ attacker: drone.id, target: world.hero.id });
      expect(world.hero.body).toBeLessThanOrEqual(before);
    }
    expect([world.hero.x, world.hero.y]).toEqual([4, 5]);
    expect(world.turn).toBe(1);
  });

  test('with diagonals switched off, a diagonal key does nothing and costs no turn', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.eightWay = false;
    world.start();
    expect(world.step(world.hero, 1, -1)).toEqual([]);
    expect(world.turn).toBe(0);
  });

  test('a wall stops a step and costs no turn', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    world.hero.x = 1;
    world.hero.y = 8;
    const events = world.step(world.hero, -1, 0);
    expect(types(events)).toEqual(['blocked']);
    expect(world.turn).toBe(0);
  });

  test('stepping into the door opens it, moves the hero in, and shows the corridor', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    // Put the Drones to one side so the walk to the door is quiet.
    world.actors.filter((a) => a.type === 'monster' && a.y > 4).forEach((a) => (a.alive = false));
    world.hero.x = 6;
    world.hero.y = 5;
    const beyond = world.grid.index(6, 2);
    expect(world.seen[beyond]).toBe(0);
    const events = world.step(world.hero, 0, -1);
    expect(types(events)).toContain('door');
    expect(world.grid.doorOn(6, 4)!.open).toBe(true);
    expect(world.hero.y).toBe(4);
    expect(world.seen[beyond]).toBe(1);
  });

  test('a gear card stays in the stack and a canister leaves it', () => {
    const world = new World(WEB_TEST, ['ermess'], 7);
    world.start();
    const hero = world.hero;
    hero.body = 2;
    const canister = hero.hand.find((card) => card.gear.id === 'health-canister');
    const pistol = hero.hand.find((card) => card.gear.id === 'ray-pistol');
    expect(canister && pistol).toBeTruthy();
    const before = hero.hand.length;
    world.useCard(hero, canister!.uid, hero.id);
    expect(hero.hand).toHaveLength(before - 1);
    expect(hero.body).toBeGreaterThan(2);
    const targets = world.validTargets(hero, pistol!.uid);
    expect(targets.length).toBeGreaterThan(0);
    world.useCard(hero, pistol!.uid, targets[0]);
    expect(hero.hand).toContain(pistol);
  });

  test('using a card is a turn, and a card on a bad target is not', () => {
    const world = new World(WEB_TEST, ['ermess'], 3);
    world.start();
    const hero = world.hero;
    const fist = hero.hand.find((card) => card.gear.id === 'power-fist')!;
    const farDrone = world.actors.find((a) => a.type === 'monster' && a.discovered)!;
    // The fist is melee, and the Drone is across the room.
    expect(world.useCard(hero, fist.uid, farDrone.id)).toEqual([]);
    expect(world.turn).toBe(0);
    const pistol = hero.hand.find((card) => card.gear.id === 'ray-pistol')!;
    const events = world.useCard(hero, pistol.uid, world.validTargets(hero, pistol.uid)[0]);
    expect(types(events)).toContain('attack');
    expect(world.turn).toBe(1);
  });

  test('a pot shot costs a turn, keeps the card, and needs a ranged card', () => {
    const world = new World(WEB_TEST, ['ermess'], 3);
    world.start();
    const hero = world.hero;
    const fist = hero.hand.find((card) => card.gear.id === 'power-fist')!;
    const pistol = hero.hand.find((card) => card.gear.id === 'ray-pistol')!;
    expect(world.potShot(hero, fist.uid, 'rat')).toEqual([]);
    expect(world.turn).toBe(0);
    const events = world.potShot(hero, pistol.uid, 'rat');
    expect(types(events)).toContain('pot-shot');
    expect(world.turn).toBe(1);
    expect(hero.hand).toContain(pistol);
  });

  // --- WO-002, step 1: card kinds and charges -------------------------------------------------

  test('gear is permanent, and everything else runs on a charge', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const kinds = Object.fromEntries(world.hero.hand.map((card) => [card.gear.id, [card.gear.kind, card.gear.charge.type]]));
    expect(kinds).toEqual({
      'power-fist': ['gear', 'none'],
      'ray-pistol': ['gear', 'none'],
      'electrical-discharge': ['trigger', 'recharge'],
      'personal-shield': ['trigger', 'recharge'],
      'zeta-waves': ['trigger', 'recharge'],
      'health-canister': ['trigger', 'uses'],
    });
  });

  test('a recharge card comes back after the same number of steps in a fight and out of one', () => {
    const count = (fight: boolean): number => {
      const world = new World(WEB_TEST, ['ermess'], 3);
      world.start();
      const hero = world.hero;
      const [drone, ...others] = world.actors.filter((a) => a.monster?.id === 'grey-drone');
      others.forEach((a) => (a.alive = false));
      // A tough Drone three cells off, so the fight outlasts the recharge.
      drone.body = drone.maxBody = 60;
      drone.x = hero.x + 3;
      drone.y = hero.y;
      drone.discovered = true;
      hero.body = hero.maxBody = 200;
      const zap = hero.hand.find((card) => card.gear.id === 'electrical-discharge')!;
      const used = world.useCard(hero, zap.uid, drone.id);
      expect(used.filter((event) => event.type === 'card-used')).toEqual([{ type: 'card-used', actor: hero.id, card: zap.uid, kept: true }]);
      expect(hero.hand).toContain(zap);
      expect(zap.wait).toBe(6);
      expect(world.engaged).toBe(true);
      // It cannot be used again yet, and the rules say why.
      expect(world.validTargets(hero, zap.uid)).toEqual([]);
      expect(world.useCard(hero, zap.uid, drone.id)).toEqual([]);
      expect(world.notReady(hero, zap)).toBe('The Electrical Discharge is recharging.  6 more steps.');
      if (!fight) {
        // The fight is over at once: the Drone is gone.
        drone.alive = false;
        world.wait(hero);
        expect(world.engaged).toBe(false);
        expect(zap.wait).toBe(5);
      }
      let steps = fight ? 0 : 1;
      while (zap.wait > 0 && steps < 50) {
        world.wait(hero);
        steps += 1;
        expect(world.engaged).toBe(fight);
      }
      return steps;
    };
    expect(count(true)).toBe(6);
    expect(count(false)).toBe(6);
  });

  test('a card with two uses stays for the first and leaves on the second', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    const canister = hero.hand.find((card) => card.gear.id === 'health-canister')!;
    canister.gear = { ...canister.gear, charge: { type: 'uses', uses: 2 } };
    canister.usesLeft = 2;
    hero.body = 1;
    const first = world.useCard(hero, canister.uid, hero.id);
    expect(first.filter((event) => event.type === 'card-used')).toEqual([{ type: 'card-used', actor: hero.id, card: canister.uid, kept: true }]);
    expect(first.filter((event) => event.type === 'card-charge')).toEqual([{ type: 'card-charge', actor: hero.id, card: canister.uid, wait: 0, usesLeft: 1 }]);
    expect(hero.hand).toContain(canister);
    hero.body = 1;
    world.useCard(hero, canister.uid, hero.id);
    expect(hero.hand).not.toContain(canister);
  });

  test('a card that needs a Mind or Body level the hero lacks cannot be used', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    const canister = hero.hand.find((card) => card.gear.id === 'health-canister')!;
    expect(world.canUse(hero, canister, hero)).toBe(true);
    // Ermess has Mind 2.
    canister.gear = { ...canister.gear, needs: { mind: 3 } };
    expect(world.canUse(hero, canister, hero)).toBe(false);
    expect(world.notReady(hero, canister)).toBe('The Health Canister needs Mind 3.');
    canister.gear = { ...canister.gear, needs: { mind: 2, body: 8 } };
    expect(world.canUse(hero, canister, hero)).toBe(true);
  });

  // --- WO-002, step 2: active effects ---------------------------------------------------------

  test('a timed effect on the hero lasts for the player\'s steps, and then it is gone', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    const shield = hero.hand.find((card) => card.gear.id === 'personal-shield')!;
    // It is used on the hero and on nobody else.
    expect(world.validTargets(hero, shield.uid)).toEqual([hero.id]);
    const on = world.useCard(hero, shield.uid, hero.id);
    expect(on.filter((event) => event.type === 'effect-on')).toMatchObject([{ actor: hero.id, effect: 'personal-shield', stepsLeft: 2 }]);
    expect(world.hasEffect(hero, 'shield')).toBe(true);
    expect(hero.effects[0].stepsLeft).toBe(2);
    // The clock does not run it down.  Only the player's steps do.
    world.tick();
    world.tick();
    world.tick();
    expect(hero.effects[0].stepsLeft).toBe(2);
    const one = world.wait(hero);
    expect(one.filter((event) => event.type === 'effect-steps')).toMatchObject([{ actor: hero.id, stepsLeft: 1 }]);
    const two = world.step(hero, 0, -1);
    expect(two.filter((event) => event.type === 'effect-off')).toMatchObject([{ actor: hero.id, effect: 'personal-shield' }]);
    expect(hero.effects).toEqual([]);
  });

  test('the shield adds Defend dice while it lasts', () => {
    const world = new World(WEB_TEST, ['ermess'], 5);
    world.start();
    const hero = world.hero;
    const [drone, ...others] = world.actors.filter((a) => a.monster?.id === 'grey-drone');
    others.forEach((a) => (a.alive = false));
    drone.x = hero.x + 1;
    drone.y = hero.y;
    drone.discovered = true;
    drone.mood = 'engaged';
    hero.body = hero.maxBody = 500;
    world.applyEffect(hero, 'personal-shield', null);
    let rolled = 0;
    for (let i = 0; i < 40 && rolled === 0; i += 1) {
      for (const event of world.wait(hero)) {
        if (event.type === 'attack' && event.target === hero.id && event.hits > 0) {
          // Two of his own and two from the shield.
          expect(event.defendRolls).toHaveLength(4);
          rolled += 1;
        }
      }
    }
    expect(rolled).toBeGreaterThan(0);
  });

  test('sleep the only enemy and the fight is off; it wakes after two steps and looks around', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    // A Trooper: it has a mind to put to sleep.  A drone has none.
    const drone = world.actors.find((a) => a.monster?.id === 'grey-trooper')!;
    world.actors.filter((a) => a.type === 'monster' && a !== drone).forEach((a) => (a.alive = false));
    drone.x = hero.x + 3;
    drone.y = hero.y;
    drone.discovered = true;
    drone.mood = 'engaged';
    world.wait(hero);
    expect(world.engaged).toBe(true);
    const spot = [drone.x, drone.y];

    const waves = hero.hand.find((card) => card.gear.id === 'zeta-waves')!;
    const slept = world.useCard(hero, waves.uid, drone.id);
    expect(slept.filter((event) => event.type === 'mark')).toEqual([{ type: 'mark', actor: drone.id, mark: 'z' }]);
    expect(slept.filter((event) => event.type === 'engaged')).toEqual([{ type: 'engaged', on: false }]);
    expect(drone.mood).toBe('asleep');
    expect(world.engaged).toBe(false);
    // Asleep, it neither moves nor attacks, on a step or on a tick.
    world.tick();
    const walk = world.step(hero, 0, -1);
    expect(walk.some((event) => event.type === 'attack')).toBe(false);
    expect([drone.x, drone.y]).toEqual(spot);
    expect(drone.mood as string).toBe('asleep');
    // The second step ends it.  The hero is out of its sight by now, so it only looks around.
    hero.x = 10;
    hero.y = 6;
    const woke = world.wait(hero);
    expect(woke.filter((event) => event.type === 'effect-off')).toMatchObject([{ actor: drone.id, effect: 'zeta-sleep' }]);
    expect(woke.filter((event) => event.type === 'mark')).toEqual([{ type: 'mark', actor: drone.id, mark: '?' }]);
    expect(drone.mood as string).toBe('searching');
    expect(world.engaged).toBe(false);
  });

  test('Zeta Waves does nothing to Mind 0: no target, no turn spent, and a reason to show', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    const waves = hero.hand.find((card) => card.gear.id === 'zeta-waves')!;
    const blast = hero.hand.find((card) => card.gear.id === 'electrical-discharge')!;
    const mindless = Object.values(MONSTERS).filter((def) => def.mind === 0).map((def) => def.id);
    // Only the robot.  A Grey Drone is a minion with Mind 2 (Nathan, 2026-12-07).
    expect(mindless).toEqual(['toaster-drone']);
    expect(MONSTERS['grey-drone'].mind).toBe(2);
    const drone = world.actors.find((a) => a.monster?.id === 'grey-drone')!;
    const trooper = world.actors.find((a) => a.monster?.id === 'grey-trooper')!;
    world.actors.filter((a) => a.type === 'monster' && a !== drone && a !== trooper).forEach((a) => (a.alive = false));
    trooper.x = hero.x;
    trooper.y = hero.y + 2;
    trooper.discovered = true;
    trooper.mood = 'asleep';
    drone.x = hero.x + 2;
    drone.y = hero.y;
    drone.discovered = true;
    drone.mood = 'engaged';
    for (const id of mindless) {
      // The same actor wearing each mindless kind in turn.
      drone.monster = MONSTERS[id];
      drone.name = MONSTERS[id].name;
      expect(world.validTargets(hero, waves.uid)).toEqual([trooper.id]);
      expect(world.whyNot(hero, waves.uid, drone.id)).toEqual({ text: `The ${MONSTERS[id].name} has no mind.  The Zeta Waves does nothing to it.`, at: null });
      expect(world.useCard(hero, waves.uid, drone.id)).toEqual([]);
      expect(waves.wait).toBe(0);
      expect(drone.mood).toBe('engaged');
      expect(drone.effects).toEqual([]);
      // A card that does not work on the mind still lands.
      expect(world.validTargets(hero, blast.uid)).toContain(drone.id);
      // And sleep from anywhere else, a trap or a cloud, slides off as well.
      world.applyEffect(drone, 'zeta-sleep', 2);
      expect(drone.effects).toEqual([]);
      expect(drone.mood).toBe('engaged');
    }
    // Something with a mind still sleeps, and a Grey Drone has one.
    expect(world.whyNot(hero, waves.uid, trooper.id)).toBeNull();
    drone.monster = MONSTERS['grey-drone'];
    drone.name = MONSTERS['grey-drone'].name;
    expect(world.validTargets(hero, waves.uid)).toEqual(expect.arrayContaining([drone.id, trooper.id]));
    world.useCard(hero, waves.uid, drone.id);
    expect(drone.mood).toBe('asleep');
  });

  test('a hit wakes a sleeper, and it is back in the fight', () => {
    const world = new World(WEB_TEST, ['ermess'], 2);
    world.start();
    const hero = world.hero;
    // A Trooper: it has a mind to put to sleep.  A drone has none.
    const drone = world.actors.find((a) => a.monster?.id === 'grey-trooper')!;
    world.actors.filter((a) => a.type === 'monster' && a !== drone).forEach((a) => (a.alive = false));
    drone.body = drone.maxBody = 80;
    drone.x = hero.x + 1;
    drone.y = hero.y;
    drone.discovered = true;
    world.applyEffect(drone, 'zeta-sleep', null);
    expect(drone.mood).toBe('asleep');
    for (let i = 0; i < 30 && (drone.mood as string) === 'asleep'; i += 1) {
      world.step(hero, 1, 0);
    }
    expect(drone.mood as string).toBe('engaged');
    expect(drone.effects).toEqual([]);
  });

  test('an effect that hurts goes off once for each step the player takes, and never on the tick', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    world.actors.filter((a) => a.type === 'monster').forEach((a) => (a.mood = 'asleep'));
    // No timer, like standing in a cloud.
    world.applyEffect(hero, 'burning', null);
    const before = hero.body;
    // The step it lands on is free.
    world.wait(hero);
    expect(hero.body).toBe(before);
    world.tick();
    world.tick();
    expect(hero.body).toBe(before);
    const hurt = world.step(hero, 0, -1);
    expect(hurt.filter((event) => event.type === 'effect-damage')).toEqual([{ type: 'effect-damage', actor: hero.id, effect: 'burning', amount: 2, body: before - 2 }]);
    world.wait(hero);
    expect(hero.body).toBe(before - 4);
    // It can kill.
    hero.body = 2;
    const last = world.wait(hero);
    // Since step 6 a death is a clone, not the end.  The clone is not burning.
    expect(types(last)).toContain('respawn');
    expect(world.over).toBeNull();
    expect(hero.alive).toBe(true);
    expect(hero.effects).toEqual([]);
  });

  // --- WO-002, step 3: the interact key, doors, and Mind --------------------------------------

  test('R next to a door opens it and closes it, and each is a turn', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    // One Drone is left, fast asleep, so the game is not won.
    world.actors.filter((a) => a.type === 'monster').forEach((a, n) => (n === 0 ? (a.mood = 'asleep') : (a.alive = false)));
    const door = world.grid.doorOn(6, 4)!;
    // Nothing in reach from the tube.
    expect(world.interactTargets(hero)).toEqual([]);
    expect(world.interact(hero)).toEqual([]);
    hero.x = 6;
    hero.y = 5;
    expect(world.interactTargets(hero).map((target) => [target.kind, target.id])).toEqual([['door', door.id]]);
    const turn = world.turn;
    const opened = world.interact(hero);
    expect(opened.filter((event) => event.type === 'door')).toEqual([{ type: 'door', door: door.id, open: true }]);
    expect(door.open).toBe(true);
    expect(world.turn).toBe(turn + 1);
    // The corridor past it comes into view.
    expect(world.visible[world.grid.index(6, 2)]).toBe(1);
    const closed = world.interact(hero);
    expect(closed.filter((event) => event.type === 'door')).toEqual([{ type: 'door', door: door.id, open: false }]);
    expect(door.open).toBe(false);
    expect(world.visible[world.grid.index(6, 2)]).toBe(0);
    // A direction picks.  There is no door to the south.
    expect(world.interact(hero, 0, 1)).toEqual([]);
    expect(types(world.interact(hero, 0, -1))).toContain('door');
  });

  test('a door does not close on someone standing in it', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    const [drone, ...others] = world.actors.filter((a) => a.type === 'monster');
    others.forEach((a) => (a.alive = false));
    const door = world.grid.doorOn(6, 4)!;
    door.open = true;
    hero.x = 6;
    hero.y = 5;
    drone.x = 5;
    drone.y = 4;
    drone.mood = 'asleep';
    const turn = world.turn;
    expect(types(world.interact(hero))).toEqual(['log']);
    expect(door.open).toBe(true);
    expect(world.turn).toBe(turn);
    // The hero's own doorway is not something to use.
    hero.y = 4;
    expect(world.interactTargets(hero)).toEqual([]);
  });

  test('close a door on a Toaster Drone and it stays out; Grey Drones and Troopers open it', () => {
    const chased = (kind: string): { opened: boolean; got: boolean } => {
      const world = new World(LIVE_LEVEL, ['ermess'], 4);
      world.start();
      const hero = world.hero;
      const [chaser, ...others] = world.actors.filter((a) => a.monster?.id === kind);
      world.actors.filter((a) => a.type === 'monster' && a !== chaser).forEach((a) => (a.alive = false));
      void others;
      const door = world.grid.doorOn(6, 4)!;
      door.open = true;
      // The hero is in the corridor, just past the door.  The enemy is in the room and after them.
      hero.x = 6;
      hero.y = 3;
      hero.body = hero.maxBody = 500;
      chaser.x = 6;
      chaser.y = 8;
      chaser.route = null;
      chaser.discovered = true;
      chaser.mood = 'engaged';
      chaser.spotted = true;
      expect(types(world.interact(hero))).toContain('door');
      expect(door.open).toBe(false);
      let opened = false;
      for (let i = 0; i < 12; i += 1) {
        for (const event of world.wait(hero)) {
          if (event.type === 'door' && event.open) {
            opened = true;
          }
        }
      }
      return { opened, got: chaser.y < 4 || world.adjacent(chaser.x, chaser.y, hero.x, hero.y) };
    };
    // A Toaster Drone has Mind 0.  It stands at the door and never gets through.
    expect(chased('toaster-drone')).toEqual({ opened: false, got: false });
    // A Grey Drone and a Trooper have Mind 2.  They open the door and come on.
    expect(chased('grey-drone').opened).toBe(true);
    expect(chased('grey-trooper').opened).toBe(true);
  });

  test('shut out of line of sight for 10 ticks, an enemy loses engagement; in sight it never does', () => {
    const world = new World(LIVE_LEVEL, ['ermess'], 4);
    world.start();
    const hero = world.hero;
    // The Toaster Drone: Mind 0, so a shut door holds it.  Anything with Mind 2 would open it.
    const [drone] = world.actors.filter((a) => a.monster?.id === 'toaster-drone');
    world.actors.filter((a) => a.type === 'monster' && a !== drone).forEach((a) => (a.alive = false));
    const door = world.grid.doorOn(6, 4)!;
    door.open = true;
    hero.x = 6;
    hero.y = 3;
    hero.body = hero.maxBody = 500;
    drone.x = 6;
    drone.y = 8;
    // Its post is in the hall, past the door it cannot open.  Post it in the room for this check.
    drone.home = { x: 6, y: 6 };
    drone.discovered = true;
    drone.mood = 'engaged';
    drone.spotted = true;
    // In plain sight through the open door, the count never starts.
    world.wait(hero);
    expect(drone.unseenTicks).toBe(0);
    world.interact(hero);
    expect(door.open).toBe(false);
    // Nine more turns behind the door and it is still a fight.
    for (let i = 0; i < LOSE_TICKS - 2; i += 1) {
      world.wait(hero);
    }
    expect(drone.mood).toBe('engaged');
    expect(world.engaged).toBe(true);
    // The tenth ends it.  The Drone looks around, and the clock runs again.
    world.wait(hero);
    expect(drone.mood).toBe('searching');
    expect(world.engaged).toBe(false);
    for (let i = 0; i < 30; i += 1) {
      world.tick();
    }
    expect(drone.mood).toBe('calm');
  });

  test('a Trooper that has not spotted the hero leaves a closed door alone', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const door = world.grid.doorOn(6, 4)!;
    // The patrol walks its laps past the closed door.
    for (let i = 0; i < 40; i += 1) {
      world.tick();
    }
    expect(door.open).toBe(false);
  });

  test('a locked door needs a key: running into it does nothing, and R spends the key', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    // One Drone is left, fast asleep, so the game is not won.
    world.actors.filter((a) => a.type === 'monster').forEach((a, n) => (n === 0 ? (a.mood = 'asleep') : (a.alive = false)));
    const door = world.grid.doorOn(16, 2)!;
    expect(door.locked).toBe(true);
    hero.x = 15;
    hero.y = 2;
    const turn = world.turn;
    // A bump does not open it.
    expect(types(world.step(hero, 1, 0))).toEqual(['blocked', 'log']);
    // R without a key does not either.
    expect(types(world.interact(hero))).toEqual(['log']);
    expect(door.open).toBe(false);
    expect(world.turn).toBe(turn);

    // The key is in the cargo case at the far end of the corridor.
    hero.x = 3;
    hero.y = 1;
    const loot = world.interact(hero).filter((event) => event.type === 'card-gained');
    expect(loot.map((event) => (event.type === 'card-gained' ? event.card.gear.id : ''))).toEqual(['door-key']);
    const key = hero.hand.find((card) => card.gear.id === 'door-key')!;
    // A key is not used on a target.
    expect(world.validTargets(hero, key.uid)).toEqual([]);

    hero.x = 15;
    hero.y = 2;
    const opened = world.interact(hero);
    expect(opened.filter((event) => event.type === 'card-used')).toEqual([{ type: 'card-used', actor: hero.id, card: key.uid, kept: false }]);
    expect(opened.filter((event) => event.type === 'door')).toEqual([{ type: 'door', door: door.id, open: true }]);
    expect(hero.hand).not.toContain(key);
    expect(door.locked).toBe(false);
    // It closes and opens freely from here on.
    world.interact(hero);
    expect(door.open).toBe(false);
    world.step(hero, 1, 0);
    expect(door.open).toBe(true);
    expect([hero.x, hero.y]).toEqual([16, 2]);
  });

  test('monsters have Mind: a Grey Drone 2, a Trooper 2, a Toaster Drone 0', () => {
    const world = new World(LIVE_LEVEL, ['ermess'], 1);
    const minds = Object.fromEntries(world.actors.filter((a) => a.monster).map((a) => [a.monster!.id, a.monster!.mind]));
    expect(minds).toEqual({ 'grey-drone': 2, 'grey-trooper': 2, 'toaster-drone': 0 });
  });

  // --- WO-002, step 5: containers, traps, and credits -----------------------------------------

  /** A quiet level: one Drone left, asleep in a far corner, so nothing is won and nothing interferes. */
  function quiet(seed = 1): World {
    const world = new World(WEB_TEST, ['ermess'], seed);
    world.start();
    world.actors.filter((a) => a.type === 'monster').forEach((a, n) => {
      if (n === 0) {
        a.mood = 'asleep';
        a.x = 1;
        a.y = 5;
      } else {
        a.alive = false;
      }
    });
    world.grid.doors.forEach((door) => {
      door.open = true;
      door.locked = false;
    });
    return world;
  }

  test('running into a container does nothing, and R opens it', () => {
    const world = quiet();
    const hero = world.hero;
    hero.x = 3;
    hero.y = 1;
    const turn = world.turn;
    const bump = world.step(hero, -1, 0);
    expect(types(bump)).toEqual(['blocked', 'log']);
    expect(world.turn).toBe(turn);
    expect(world.grid.propOn(2, 1)!.opened).toBe(false);
    const opened = world.interact(hero);
    expect(types(opened)).toContain('prop-opened');
    expect(opened.filter((event) => event.type === 'card-gained')).toMatchObject([{ x: 2, y: 1 }]);
    expect(world.turn).toBe(turn + 1);
    // It opens once.
    expect(world.interactTargets(hero)).toEqual([]);
  });

  test('a trapped locker opens and the trap goes off: the damage trap hurts', () => {
    const world = quiet();
    const hero = world.hero;
    hero.x = 5;
    hero.y = 9;
    const before = hero.body;
    const opened = world.interact(hero);
    expect(opened.filter((event) => event.type === 'trap')).toEqual([{ type: 'trap', kind: 'damage', x: 6, y: 9, disarmed: false }]);
    expect(hero.body).toBe(before - 2);
    // The hero still gets what was inside: a key and ten credits.
    expect(hero.hand.filter((card) => card.gear.id === 'door-key')).toHaveLength(1);
    expect(world.credits).toBe(10);
  });

  test('with the right gear, the trap is found and does nothing', () => {
    const world = quiet();
    const hero = world.hero;
    // The Tool Kit lies on the floor at the back of the storeroom.  Stepping on it picks it up.
    expect(world.pileAt(20, 2)!.cards.map((card) => card.gear.id)).toEqual(['tool-kit']);
    hero.x = 19;
    hero.y = 2;
    const step = world.step(hero, 1, 0);
    expect(step.filter((event) => event.type === 'card-gained')).toMatchObject([{ x: 20, y: 2 }]);
    expect(step.filter((event) => event.type === 'pile')).toMatchObject([{ x: 20, y: 2, count: 0 }]);
    expect(world.pileAt(20, 2)).toBeNull();
    expect(world.hasTrapGear(hero)).toBe(true);

    hero.x = 5;
    hero.y = 9;
    const before = hero.body;
    const opened = world.interact(hero);
    expect(opened.filter((event) => event.type === 'trap')).toEqual([{ type: 'trap', kind: 'damage', x: 6, y: 9, disarmed: true }]);
    expect(hero.body).toBe(before);
  });

  test('between two containers, R alone does nothing and R with a direction picks', () => {
    const world = quiet();
    const hero = world.hero;
    hero.x = 18;
    hero.y = 2;
    expect(world.interactTargets(hero).map((target) => target.name).sort()).toEqual(['strongbox', 'supply case']);
    expect(world.interact(hero)).toEqual([]);
    // Straight up is the supply case.  Up and to the right is the strongbox.
    const supply = world.interact(hero, 0, -1);
    expect(types(supply)).toContain('prop-opened');
    expect(world.grid.propOn(18, 1)!.opened).toBe(true);
    expect(world.grid.propOn(19, 1)!.opened).toBe(false);
  });

  test('a locked container does not open without a key', () => {
    const world = quiet();
    const hero = world.hero;
    hero.x = 19;
    hero.y = 2;
    const strongbox = world.grid.propOn(19, 1)!;
    const turn = world.turn;
    expect(types(world.interact(hero, 0, -1))).toEqual(['log']);
    expect(strongbox.opened).toBe(false);
    expect(world.turn).toBe(turn);
    // With a key it opens, and the key is spent.
    world.grid.propOn(2, 1)!.opened = false;
    hero.x = 3;
    hero.y = 1;
    world.interact(hero);
    const key = hero.hand.find((card) => card.gear.id === 'door-key')!;
    hero.x = 19;
    hero.y = 2;
    const opened = world.interact(hero, 0, -1);
    expect(opened.filter((event) => event.type === 'card-used')).toEqual([{ type: 'card-used', actor: hero.id, card: key.uid, kept: false }]);
    expect(strongbox.opened).toBe(true);
  });

  test('the teleport trap sends the hero to a random spot, and breaks a fight off', () => {
    const world = quiet(9);
    const hero = world.hero;
    const drone = world.actors.find((a) => a.type === 'monster' && a.alive)!;
    drone.mood = 'engaged';
    hero.x = 19;
    hero.y = 2;
    const strongbox = world.grid.propOn(19, 1)!;
    strongbox.locked = false;
    const opened = world.interact(hero, 0, -1);
    const jump = opened.find((event) => event.type === 'teleport');
    expect(jump).toMatchObject({ actor: hero.id, fromX: 19, fromY: 2 });
    expect([hero.x, hero.y]).not.toEqual([19, 2]);
    expect(world.grid.walkable(hero.x, hero.y)).toBe(true);
    // The hero keeps what was inside.
    expect(hero.hand.filter((card) => card.gear.id === 'health-canister')).toHaveLength(2);
    // Nobody is "!" any more.
    expect(world.actors.some((a) => a.alive && a.mood === 'engaged' && !world.adjacent(a.x, a.y, hero.x, hero.y))).toBe(false);
  });

  test('the alert trap brings nearby enemies, and with none near it spawns some in the fog', () => {
    // Nearby: a Trooper on patrol, seven cells off.
    const near = new World(WEB_TEST, ['ermess'], 1);
    near.start();
    near.grid.doors.forEach((door) => {
      door.open = true;
      door.locked = false;
    });
    const [trooper, other] = near.actors.filter((a) => a.monster?.id === 'grey-trooper');
    other.alive = false;
    trooper.x = 11;
    trooper.y = 2;
    near.hero.x = 18;
    near.hero.y = 2;
    const count = near.actors.length;
    const rang = near.interact(near.hero, 0, -1);
    expect(rang.filter((event) => event.type === 'trap')).toMatchObject([{ kind: 'alert', disarmed: false }]);
    expect(near.credits).toBe(25);
    expect(near.actors).toHaveLength(count);
    expect(trooper.mood).toBe('alerted');
    expect(near.markOf(trooper)).toBe('?');
    // It heads that way on the tick.
    const before = Math.hypot(trooper.x - 18, trooper.y - 2);
    near.hero.x = 20;
    near.hero.y = 2;
    near.tick();
    expect(Math.hypot(trooper.x - 18, trooper.y - 2)).toBeLessThan(before);

    // Nobody near: two Drones start somewhere the crew has never seen.
    const far = quiet();
    far.hero.x = 18;
    far.hero.y = 2;
    const had = far.actors.length;
    far.interact(far.hero, 0, -1);
    const fresh = far.actors.slice(had);
    expect(fresh.map((a) => a.monster!.id)).toEqual(['grey-drone', 'grey-drone']);
    expect(fresh.every((a) => a.mood === 'alerted' && !a.discovered)).toBe(true);
  });

  test('the hero gets credits for each monster killed, with nothing to pick up', () => {
    const world = quiet(3);
    const hero = world.hero;
    const drone = world.actors.find((a) => a.type === 'monster' && a.alive)!;
    drone.x = hero.x + 1;
    drone.y = hero.y;
    drone.discovered = true;
    let paid: GameEvent[] = [];
    for (let i = 0; i < 40 && drone.alive; i += 1) {
      paid = world.step(hero, 1, 0);
    }
    expect(drone.alive).toBe(false);
    expect(paid.filter((event) => event.type === 'credits')).toEqual([{ type: 'credits', amount: 5, total: 5, x: drone.x, y: drone.y }]);
    expect(world.credits).toBe(5);
    expect(world.piles.filter((pile) => pile.x === drone.x && pile.y === drone.y)).toEqual([]);
  });

  test('with a full stack, what does not fit stays on the floor', () => {
    const world = quiet();
    const hero = world.hero;
    // Fill the stack to the limit.
    while (hero.hand.length < HAND_MAX) {
      hero.hand.push({ ...hero.hand[0], uid: 900 + hero.hand.length });
    }
    hero.x = 19;
    hero.y = 2;
    const step = world.step(hero, 1, 0);
    expect(step.filter((event) => event.type === 'card-gained')).toEqual([]);
    expect(world.pileAt(20, 2)!.cards.map((card) => card.gear.id)).toEqual(['tool-kit']);
    expect(hero.hand).toHaveLength(HAND_MAX);
  });

  // --- WO-002, step 4: noticed, engaged, and the tick -----------------------------------------

  /** A corridor with the door open, the room cleared, and the hero put where the test wants. */
  function corridor(heroX: number, heroY: number): { world: World; near: Actor; far: Actor } {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    world.grid.doorOn(6, 4)!.open = true;
    world.actors.filter((a) => a.monster?.id === 'grey-drone').forEach((a) => (a.alive = false));
    world.hero.x = heroX;
    world.hero.y = heroY;
    const [near, far] = world.actors.filter((a) => a.monster?.id === 'grey-trooper');
    return { world, near, far };
  }

  test('outside a fight, a hero\'s step moves no enemy, and the tick walks the patrol', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const [near, far] = world.actors.filter((a) => a.monster?.id === 'grey-trooper');
    const spots = (): number[] => [near.x, near.y, far.x, far.y];
    const before = spots();
    // Steps and waits in the room, far from every Drone.
    world.step(world.hero, -1, 0);
    world.wait(world.hero);
    expect(spots()).toEqual(before);
    expect(world.actors.every((a) => a.type === 'hero' || (a.x === a.home.x && a.y === a.home.y))).toBe(true);

    // The patrol walks in the fog, behind a closed door, one step a tick.
    const tick = world.tick();
    expect(tick.filter((event) => event.type === 'move')).toHaveLength(2);
    expect(world.ticks).toBe(1);
    // Nine ticks take both to the far end of their route, and nine more bring them back.
    for (let i = 1; i < 9; i += 1) {
      world.tick();
    }
    expect([near.x, near.y]).toEqual([3, 2]);
    expect([far.x, far.y]).toEqual([5, 2]);
    for (let i = 0; i < 9; i += 1) {
      world.tick();
    }
    expect([near.x, near.y]).toEqual([12, 2]);
    expect([far.x, far.y]).toEqual([14, 2]);
    expect(world.engaged).toBe(false);
    // The Drones have no route.  They stand where they are.
    expect(world.actors.filter((a) => a.monster?.id === 'grey-drone').every((a) => a.x === a.home.x && a.y === a.home.y)).toBe(true);
  });

  test('step into view and it is a "?", step back out in one turn and nobody comes', () => {
    // The hero stands in the doorway.  The Troopers stand east, out of the line.
    const { world, near, far } = corridor(6, 4);
    near.x = 9;
    near.y = 2;
    far.x = 11;
    far.y = 2;
    near.route = far.route = null;
    near.home = { x: 9, y: 2 };
    far.home = { x: 11, y: 2 };
    world.wait(world.hero);
    expect(near.mood).toBe('calm');

    // Out past the door: the near Trooper sees the hero.  The corner is one step back, so it is a "?".
    const out = world.step(world.hero, 0, -1);
    expect(out.filter((event) => event.type === 'mark')).toEqual([{ type: 'mark', actor: near.id, mark: '?' }]);
    expect(world.engaged).toBe(false);
    expect(out.some((event) => event.type === 'attack')).toBe(false);
    // A patrol stops once it sees the player.
    near.route = [{ x: 3, y: 2 }];
    world.tick();
    expect([near.x, near.y]).toEqual([9, 2]);
    near.route = null;

    // Back behind the corner, on the next turn.
    const back = world.step(world.hero, 0, 1);
    expect(back.filter((event) => event.type === 'mark')).toEqual([{ type: 'mark', actor: near.id, mark: null }]);
    expect([near.mood, far.mood]).toEqual(['calm', 'calm']);
    expect(world.engaged).toBe(false);
  });

  test('stay in view for a turn and it is a "!": engaged, and the fight is step by step', () => {
    const { world, near, far } = corridor(6, 4);
    near.x = 9;
    near.y = 2;
    far.x = 11;
    far.y = 2;
    near.route = far.route = null;
    world.step(world.hero, 0, -1);
    expect(near.mood).toBe('noticed');

    const stay = world.wait(world.hero);
    // The near one goes to "!", and the far one sees it go and joins.
    expect(stay.filter((event) => event.type === 'mark').map((event) => (event.type === 'mark' ? event.mark : ''))).toEqual(['!', '!']);
    expect(stay.filter((event) => event.type === 'engaged')).toEqual([{ type: 'engaged', on: true }]);
    expect(world.engaged).toBe(true);
    // Going to "!" was their move.  Nobody has fired yet.
    expect(stay.some((event) => event.type === 'attack')).toBe(false);
    // The tick does nothing in a fight.
    expect(world.tick()).toEqual([]);
    // From here the enemies answer every move the hero makes.
    const next = world.wait(world.hero);
    expect(next.filter((event) => event.type === 'attack' && event.attacker !== world.hero.id).length).toBeGreaterThan(0);
  });

  test('a noticed hero who takes no turn is engaged when the notice runs out', () => {
    const { world, near, far } = corridor(6, 4);
    near.x = 9;
    near.y = 2;
    far.alive = false;
    near.route = null;
    world.step(world.hero, 0, -1);
    expect(near.mood).toBe('noticed');
    world.tick();
    world.tick();
    expect(near.mood).toBe('noticed');
    world.tick();
    expect(near.mood).toBe('engaged');
  });

  test('with no way out of sight in one step, it is a "!" at once', () => {
    // The middle of the corridor, with a Trooper looking down it.  No cell next to the hero is hidden.
    const { world, near, far } = corridor(4, 2);
    far.alive = false;
    near.route = null;
    near.x = 12;
    near.y = 2;
    // The hero has moved since the tube, so nothing hides them.
    world.hero.hidden = false;
    world.wait(world.hero);
    expect(near.mood).toBe('calm');
    near.x = 8;
    const seen = world.wait(world.hero);
    expect(seen.filter((event) => event.type === 'mark')).toEqual([{ type: 'mark', actor: near.id, mark: '!' }]);
    expect(world.engaged).toBe(true);
  });

  test('the hero sees farther than a Trooper, and can watch the patrol without being noticed', () => {
    const { world, near, far } = corridor(3, 2);
    near.x = 11;
    near.y = 2;
    far.x = 12;
    far.y = 2;
    near.route = far.route = null;
    const events = world.wait(world.hero);
    expect(events.filter((event) => event.type === 'discover')).toHaveLength(2);
    expect([near.mood, far.mood]).toEqual(['calm', 'calm']);
    expect(world.engaged).toBe(false);
  });

  test('a shot starts the fight, and a Trooper who sees it joins', () => {
    const { world, near, far } = corridor(4, 2);
    near.x = 10;
    near.y = 2;
    far.x = 12;
    far.y = 2;
    near.route = far.route = null;
    world.wait(world.hero);
    expect(world.engaged).toBe(false);
    const pistol = world.hero.hand.find((card) => card.gear.id === 'ray-pistol')!;
    world.useCard(world.hero, pistol.uid, near.id);
    expect(world.engaged).toBe(true);
    expect(far.mood).toBe('engaged');
  });

  test('when the fight breaks off, the enemies search with a "?", then walk back to their spots', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const [drone, ...others] = world.actors.filter((a) => a.monster?.id === 'grey-drone');
    others.forEach((a) => (a.alive = false));
    // The Drone has chased the hero to the far corner of the room.
    drone.mood = 'engaged';
    drone.x = 4;
    drone.y = 9;
    // The hero is gone from its sight, as after a teleport.
    world.hero.x = 9;
    world.hero.y = 11;
    const broke = world.breakOff();
    expect(broke.filter((event) => event.type === 'mark')).toEqual([{ type: 'mark', actor: drone.id, mark: '?' }]);
    expect(world.engaged).toBe(false);
    expect(drone.mood as string).toBe('searching');
    // It hangs for a moment.
    world.tick();
    expect([drone.x, drone.y]).toEqual([4, 9]);
    world.tick();
    expect(drone.mood as string).toBe('returning');
    // And walks home, a step a tick.
    for (let i = 0; i < 12 && (drone.mood as string) !== 'calm'; i += 1) {
      world.tick();
    }
    expect([drone.x, drone.y]).toEqual([drone.home.x, drone.home.y]);
    expect(drone.mood as string).toBe('calm');
    expect(world.engaged).toBe(false);
  });

  // --- WO-002, step 6: death -----------------------------------------------------------------

  /** A quiet room: one Drone left, asleep in its corner, so the game is neither won nor a fight. */
  const afterlife = (): World => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    world.actors.filter((a) => a.type === 'monster').forEach((a, n) => (n === 0 ? (a.mood = 'asleep') : (a.alive = false)));
    return world;
  };
  /** Kills the hero where they stand, the way a burn does. */
  const die = (world: World): GameEvent[] => {
    world.applyEffect(world.hero, 'burning', null);
    world.wait(world.hero);
    world.hero.body = 1;
    return world.wait(world.hero);
  };

  test('a death leaves a hostile skeleton and a gear pile, and a clone with base gear steps out of the tube', () => {
    const world = afterlife();
    const hero = world.hero;
    hero.x = 4;
    hero.y = 9;
    const carried = hero.hand.map((card) => card.gear.id);
    const events = die(world);
    expect(world.over).toBeNull();
    expect(world.deaths).toBe(1);
    // The clone: at the tube, whole, with the base gear and nothing else.
    expect([hero.x, hero.y]).toEqual([WEB_TEST.heroStart.x, WEB_TEST.heroStart.y]);
    expect(hero.alive).toBe(true);
    expect(hero.body).toBe(hero.maxBody);
    expect(hero.hand.map((card) => card.gear.id)).toEqual(['power-fist', 'ray-pistol']);
    // The pile: everything else, where the hero fell.
    const pile = world.pileAt(4, 9)!;
    expect(pile.kind).toBe('gear');
    expect(pile.cards.map((card) => card.gear.id)).toEqual(carried.filter((id) => id !== 'power-fist' && id !== 'ray-pistol'));
    // The skeleton: an enemy, on the pile, holding nothing.
    const skeleton = world.actors.find((a) => a.corpse)!;
    expect([skeleton.x, skeleton.y, skeleton.alive, skeleton.side]).toEqual([4, 9, true, 'horde']);
    expect(skeleton.hand).toEqual([]);
    expect(types(events)).toEqual(expect.arrayContaining(['death', 'card-lost', 'pile', 'respawn']));
  });

  test('a fresh clone is unseen: waiting keeps it so, and the first move ends it', () => {
    const world = afterlife();
    const hero = world.hero;
    // A new game starts the same way.
    expect(hero.hidden).toBe(true);
    // Dies two cells from the tube, in plain view of it.
    hero.x = 4;
    hero.y = 9;
    hero.hidden = false;
    const events = die(world);
    expect(events).toContainEqual({ type: 'hidden', actor: hero.id, on: true });
    expect(hero.hidden).toBe(true);
    const skeleton = world.actors.find((a) => a.corpse)!;
    // Waiting, and the clock, give nothing away.  The skeleton stays where it is.
    for (let i = 0; i < 5; i += 1) {
      world.wait(hero);
      world.tick();
    }
    expect(hero.hidden).toBe(true);
    expect(skeleton.mood).toBe('calm');
    expect(world.engaged).toBe(false);
    // The first step ends it, and now the skeleton sees.
    const step = world.step(hero, 1, 0);
    expect(step).toContainEqual({ type: 'hidden', actor: hero.id, on: false });
    expect(hero.hidden).toBe(false);
    expect(skeleton.mood).not.toBe('calm');
  });

  test('enemies that killed the hero at the tube go home while the clone waits', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    const [drone] = world.actors.filter((a) => a.monster?.id === 'grey-drone');
    world.actors.filter((a) => a.type === 'monster' && a !== drone).forEach((a) => (a.alive = false));
    // A Drone has the hero cornered right at the tube.
    drone.x = 3;
    drone.y = 10;
    drone.discovered = true;
    drone.mood = 'engaged';
    hero.hidden = false;
    hero.body = 1;
    for (let i = 0; i < 40 && world.deaths === 0; i += 1) {
      world.wait(hero);
    }
    expect(world.deaths).toBe(1);
    expect(hero.hidden).toBe(true);
    // The clone stands still.  Nobody attacks, and the Drone ends up back where it lives.
    for (let i = 0; i < 30; i += 1) {
      world.wait(hero);
      world.tick();
    }
    expect(hero.body).toBe(hero.maxBody);
    expect(world.deaths).toBe(1);
    expect(drone.mood).toBe('calm');
    expect([drone.x, drone.y]).toEqual([drone.home.x, drone.home.y]);
  });

  test('the skeleton on a first floor is fresh, each death adds one, and no more than two walk at once', () => {
    const world = afterlife();
    const hero = world.hero;
    const spots: [number, number][] = [[4, 9], [8, 10], [2, 6]];
    for (const [x, y] of spots) {
      hero.x = x;
      hero.y = y;
      world.actors.filter((a) => a.corpse).forEach((a) => (a.mood = 'asleep'));
      die(world);
    }
    expect(world.deaths).toBe(3);
    const skeletons = world.actors.filter((a) => a.corpse && a.alive);
    expect(skeletons).toHaveLength(MAX_PLAYER_SKELETONS);
    expect(skeletons.map((a) => [a.x, a.y])).toEqual([[4, 9], [8, 10]]);
    // Fresh: very weak.  3 body, 2 attack dice and 1 defend die become 1, 1 and 1.  No tag
    // takes a number to 0.
    const def = skeletons[0].monster!;
    expect([def.id, def.name, def.tier]).toEqual(['skeleton@fresh', 'Fresh Skeleton Spacer', 'fresh']);
    expect([skeletons[0].maxBody, def.attackDice, def.defendDice]).toEqual([1, 1, 1]);
    // With one put down, the next death raises a new one.
    skeletons[0].alive = false;
    hero.x = 6;
    hero.y = 6;
    world.actors.filter((a) => a.corpse).forEach((a) => (a.mood = 'asleep'));
    die(world);
    expect(world.corpsesUp()).toBe(2);
  });

  test('a toughness tag goes on any monster and shifts its numbers, from fresh to ancient', () => {
    const drone = MONSTERS['grey-drone'];
    const trooper = MONSTERS['grey-trooper'];
    // No tag: the monster as written.
    expect(withTier(drone, 'standard')).toBe(drone);
    // Each tag is at least as tough as the one before it, on every number, for every monster.
    for (const def of Object.values(MONSTERS)) {
      const ladder = TIER_ORDER.map((tier) => withTier(def, tier));
      for (let i = 1; i < ladder.length; i += 1) {
        for (const stat of ['body', 'attackDice', 'defendDice', 'sight', 'credits'] as const) {
          expect(ladder[i][stat], `${ladder[i].name} ${stat}`).toBeGreaterThanOrEqual(ladder[i - 1][stat]);
        }
      }
      // Nathan: "No tag can lower a monster to 0."  Whatever starts above 0 stays at 1 or more.
      for (const stat of ['body', 'attackDice', 'defendDice', 'sight', 'credits'] as const) {
        if (def[stat] > 0) {
          expect(ladder[0][stat], `${ladder[0].name} ${stat}`).toBeGreaterThanOrEqual(1);
        }
      }
      // What starts at 0 is not pushed under it, and Mind is never touched.
      expect(withTier({ ...def, defendDice: 0 }, 'fresh').defendDice).toBe(0);
      expect(ladder[0].mind).toBe(def.mind);
    }
    const ancient = withTier(trooper, 'ancient');
    expect([ancient.name, ancient.body, ancient.attackDice, ancient.defendDice, ancient.reach, ancient.mind]).toEqual([
      'Ancient Grey Trooper', 7, 5, 4, trooper.reach, trooper.mind,
    ]);
    // A level can tag any spawn.
    const level = { ...WEB_TEST, monsters: WEB_TEST.monsters.map((spawn, n) => (n === 0 ? { ...spawn, tier: 'hardened' as const } : spawn)) };
    const world = new World(level, ['ermess'], 1);
    const tagged = world.actors.find((a) => a.monster?.tier === 'hardened')!;
    expect([tagged.name, tagged.maxBody]).toEqual(['Hardened Grey Drone', drone.body + 2]);
  });

  test('credits are kept through a death', () => {
    const world = afterlife();
    const hero = world.hero;
    hero.x = 5;
    hero.y = 10;
    world.interact(hero);
    const credits = world.credits;
    expect(credits).toBeGreaterThan(0);
    hero.body = hero.maxBody;
    die(world);
    expect(world.deaths).toBe(1);
    expect(world.credits).toBe(credits);
  });

  test('the skeleton can be led off the pile, and stepping on the pile takes the gear back', () => {
    const world = afterlife();
    const hero = world.hero;
    hero.x = 4;
    hero.y = 9;
    die(world);
    const skeleton = world.actors.find((a) => a.corpse)!;
    // It comes for the hero like any enemy, once the clone has moved.
    hero.x = 4;
    hero.y = 11;
    hero.hidden = false;
    world.wait(hero);
    world.wait(hero);
    expect(skeleton.mood).toBe('engaged');
    // Led away, and put to sleep so the test stays still.
    skeleton.x = 9;
    skeleton.y = 11;
    skeleton.mood = 'asleep';
    hero.x = 3;
    hero.y = 9;
    const events = world.step(hero, 1, 0);
    expect(types(events)).toContain('card-gained');
    expect(world.pileAt(4, 9)).toBeNull();
    expect(hero.hand.map((card) => card.gear.id)).toEqual([
      'power-fist', 'ray-pistol', 'electrical-discharge', 'personal-shield', 'zeta-waves', 'health-canister',
    ]);
  });

  test('each death leaves its own pile, and a death with recovered gear leaves one pile holding all of it', () => {
    const world = afterlife();
    const hero = world.hero;
    hero.x = 4;
    hero.y = 9;
    die(world);
    // The second death, somewhere else, with only the base gear: nothing to drop, a second skeleton.
    hero.x = 8;
    hero.y = 10;
    world.actors.filter((a) => a.corpse).forEach((a) => (a.mood = 'asleep'));
    die(world);
    expect(world.deaths).toBe(2);
    expect(world.actors.filter((a) => a.corpse && a.alive)).toHaveLength(2);
    expect(world.piles.filter((pile) => pile.kind === 'gear')).toHaveLength(1);
    // The clone gets the first pile back, picks up one more thing, and dies a third time elsewhere.
    world.actors.filter((a) => a.corpse).forEach((a) => {
      a.mood = 'asleep';
      a.x = 9;
      a.y = a.id % 2 === 0 ? 6 : 7;
    });
    hero.x = 3;
    hero.y = 9;
    world.step(hero, 1, 0);
    expect(hero.hand).toHaveLength(6);
    hero.x = 2;
    hero.y = 6;
    die(world);
    const piles = world.piles.filter((pile) => pile.kind === 'gear');
    expect(piles).toHaveLength(1);
    expect([piles[0].x, piles[0].y]).toEqual([2, 6]);
    expect(piles[0].cards.map((card) => card.gear.id)).toEqual(['electrical-discharge', 'personal-shield', 'zeta-waves', 'health-canister']);
  });

  test('with a full stack, what does not fit stays in the pile and R switches things out, but never base gear', () => {
    const world = afterlife();
    const hero = world.hero;
    // A full stack of eight: the six it starts with, and two keys from the cases.
    hero.x = 5;
    hero.y = 10;
    world.interact(hero);
    hero.x = 3;
    hero.y = 1;
    world.interact(hero);
    hero.body = hero.maxBody;
    expect(hero.hand).toHaveLength(8);
    hero.x = 4;
    hero.y = 9;
    die(world);
    world.actors.filter((a) => a.corpse).forEach((a) => {
      a.mood = 'asleep';
      a.x = 9;
      a.y = 6;
    });
    // Back with a stack that has room for all but one: the Tool Kit takes a slot first.
    hero.x = 19;
    hero.y = 2;
    world.step(hero, 1, 0);
    expect(hero.hand.map((card) => card.gear.id)).toContain('tool-kit');
    hero.x = 3;
    hero.y = 9;
    world.step(hero, 1, 0);
    // Three held, six in the pile, room for five.
    expect(hero.hand).toHaveLength(8);
    const pile = world.pileUnder(hero)!;
    expect(pile.cards).toHaveLength(1);
    const left = pile.cards[0];
    // Base gear will not go down.
    const fist = hero.hand.find((card) => card.gear.id === 'power-fist')!;
    world.switchOut(hero, fist.uid, left.uid);
    expect(hero.hand).toContain(fist);
    // The Tool Kit will.
    const kit = hero.hand.find((card) => card.gear.id === 'tool-kit')!;
    const turn = world.turn;
    const events = world.switchOut(hero, kit.uid, left.uid);
    expect(types(events)).toEqual(expect.arrayContaining(['card-lost', 'card-gained', 'pile']));
    expect(world.turn).toBe(turn + 1);
    expect(hero.hand).toContain(left);
    expect(hero.hand).not.toContain(kit);
    expect(world.pileUnder(hero)!.cards).toEqual([kit]);
  });

  test('the hall has a Toaster Drone: Mind 0, a ranged attack, and a shut door stops it', () => {
    const world = new World(LIVE_LEVEL, ['ermess'], 1);
    world.start();
    const toaster = world.actors.find((a) => a.monster?.id === 'toaster-drone')!;
    expect(toaster).toBeDefined();
    expect(world.grid.tileAt(toaster.x, toaster.y)).toBe('floor');
    expect(toaster.y).toBeLessThan(3);
    expect(toaster.monster!.mind).toBe(0);
    expect(toaster.monster!.reach).toBeGreaterThan(1);
    // In a fight, with the hero in the room and the door shut, it never opens the door.
    world.actors.filter((a) => a.type === 'monster' && a !== toaster).forEach((a) => (a.alive = false));
    const hero = world.hero;
    hero.x = 6;
    hero.y = 6;
    hero.hidden = false;
    toaster.mood = 'engaged';
    toaster.spotted = true;
    const door = world.grid.doorOn(6, 4)!;
    for (let i = 0; i < LOSE_TICKS - 1; i += 1) {
      world.wait(hero);
    }
    expect(door.open).toBe(false);
    expect(toaster.mood).toBe('engaged');
    // And ten ticks out of its sight, it gives up.
    world.wait(hero);
    expect(toaster.mood).toBe('searching');
  });

  test('after the all clear the game can be played on, and it is not called again', () => {
    const world = new World(WEB_TEST, ['ermess'], 1);
    world.start();
    const hero = world.hero;
    // Not before the all clear.
    expect(world.keepPlaying()).toEqual([]);
    world.actors.filter((a) => a.type === 'monster').forEach((a) => (a.alive = false));
    expect(types(world.wait(hero))).toContain('over');
    expect(world.over).toBe('won');
    expect(world.wait(hero)).toEqual([]);
    world.keepPlaying();
    expect(world.over).toBeNull();
    // Steps, the clock and R all work again, and there is no second all clear.
    const moved = world.step(hero, 0, -1);
    expect(types(moved)).toContain('move');
    expect(types(moved)).not.toContain('over');
    world.tick();
    hero.x = 5;
    hero.y = 10;
    expect(types(world.interact(hero))).toContain('prop-opened');
    expect(world.over).toBeNull();
  });

  test('what floats up when something does not work is one of the set, and never the same twice running', () => {
    expect(NOPE).toEqual(expect.arrayContaining(['Ineffective', 'Nope', 'No', 'Nuh uh', 'Not cool', 'No bueno']));
    let before = '';
    for (let i = 0; i < 200; i += 1) {
      const line = nope((i * 7919) % 100 / 100);
      expect(NOPE).toContain(line);
      expect(line).not.toBe(before);
      before = line;
    }
    // The same roll twice still gives two different lines.
    expect(nope(0.5)).not.toBe(nope(0.5));
  });

  test('the healing fountain gives 1 body a step to anyone next to it, enemies too, and never on the clock', () => {
    const world = afterlife();
    const hero = world.hero;
    const [fountain] = world.fountains();
    expect(fountain.prop.def.name).toBe('healing fountain');
    // The eight cells around the pillar.
    expect(fountain.cells).toHaveLength(8);
    expect(fountain.cells).toContainEqual({ x: 2, y: 6 });
    expect(fountain.cells).toContainEqual({ x: 4, y: 8 });
    hero.hidden = false;
    hero.body = 3;
    // Two cells away: nothing.
    hero.x = 5;
    hero.y = 7;
    world.wait(hero);
    expect(hero.body).toBe(3);
    // Stepping next to it heals on that step, and each step or wait after.
    const events = world.step(hero, -1, 0);
    expect(events).toContainEqual({ type: 'fountain', target: hero.id, prop: fountain.prop.id, amount: 1, body: 4 });
    world.wait(hero);
    expect(hero.body).toBe(5);
    // The clock does not heal.
    world.tick();
    world.tick();
    expect(hero.body).toBe(5);
    // It stops at full body.
    for (let i = 0; i < 10; i += 1) {
      world.wait(hero);
    }
    expect(hero.body).toBe(hero.maxBody);
    // An enemy next to it heals the same way.
    const drone = world.actors.find((a) => a.type === 'monster' && a.alive)!;
    drone.x = 2;
    drone.y = 8;
    drone.maxBody = 2;
    drone.body = 1;
    world.wait(hero);
    expect(drone.body).toBe(2);
  });

  test('a bot can play 400 games to the end, under each fog rule', () => {
    const games = 400;
    const play = (fog: FogMode): number => {
      let wins = 0;
      let turns = 0;
      let bodyLeft = 0;
      let deaths = 0;
      for (let seed = 1; seed <= games; seed += 1) {
        const world = new World(LIVE_LEVEL, ['ermess'], seed, fog);
        world.start();
        for (let i = 0; i < 3000 && !world.over; i += 1) {
          botTurn(world);
          // Outside a fight the clock runs on its own.  The bot gets three moves to a tick.
          if (i % 3 === 2) {
            world.tick();
          }
        }
        expect(world.over, `seed ${seed} did not finish with fog by ${fog}`).toBe('won');
        turns += world.turn;
        deaths += world.deaths;
        // Since step 6 a death is a clone, so every game ends in a win.  A win with no death is
        // the measure that carries on from the old win rate.
        if (world.deaths === 0) {
          wins += 1;
          bodyLeft += world.hero.body;
        }
      }
      const rate = wins / games;
      console.log(
        `bot, fog by ${fog}: won with no death ${wins} of ${games} (${Math.round(rate * 100)}%), ${(turns / games).toFixed(1)} turns a game, ` +
          `${(bodyLeft / Math.max(1, wins)).toFixed(1)} body left on a win with no death, ${(deaths / games).toFixed(2)} deaths a game`,
      );
      return rate;
    };
    // The numbers are placeholders.  This only guards against a game nobody can win or lose.
    for (const fog of ['sight', 'room'] as const) {
      const rate = play(fog);
      expect(rate).toBeGreaterThan(0.2);
      expect(rate).toBeLessThan(0.99);
    }
  });
});
