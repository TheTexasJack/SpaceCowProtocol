import { GEAR } from '../data/gear';
import { HEROES } from '../data/heroes';
import { MONSTERS } from '../data/monsters';
import type { GearDef, HeroDef, LevelDef, MonsterDef, Side } from '../data/types';
import { Grid, STEPS_4, STEPS_8 } from './grid';
import { Rng } from './rng';

/*
 * The rules of the game, with no drawing and no sound.
 *
 * The screen asks the world to do one thing for a hero (step, wait, or use a card).
 * The world does it, lets every enemy move, and hands back a list of events that say
 * what happened, in order.  The screen plays those events back as motion and sound.
 *
 * Nothing in here names a specific hero, monster, or item.  Those live in src/data/.
 */

/** An attack die hits on this number or higher.  PLACEHOLDER from WO-001. */
export const HIT_ON = 4;

/**
 * How many moves a diagonal step costs.  Set by Nathan, 2026-12-06: "we'll do 1 move, but note
 * enemies can use it too.  that means bump attacking around corners is a decent melee tactic."
 * So a diagonal step is one move for the hero and for every enemy, and nothing stops a step or
 * a bump on the diagonal past a corner.  At 2, a hero's diagonal step would take two turns.
 */
export const DIAGONAL_COST = 1;

/**
 * How fog of war lifts.
 *   'sight'  The fog lifts by line of sight, and a cell has one of three states.  Never seen: under
 *            the fog.  In view from where the hero stands now: fully lit.  Seen before and out of
 *            view now: shown under a shade.  This is the game's rule.
 *   'room'   A whole room shows when its door opens, and nothing is ever shaded.  Kept as a test
 *            switch for comparing the two.
 */
export type FogMode = 'room' | 'sight';

/**
 * The fog rule a game starts with.  Nathan, 2026-12-06: "We'll want a LOS that had a FOG reveal,
 * but then a shaded area for areas that are revealed but no LOS."
 */
export const DEFAULT_FOG: FogMode = 'sight';

/** One gear card in a hero's stack. */
export interface Card {
  uid: number;
  gear: GearDef;
}

export interface Actor {
  id: number;
  type: 'hero' | 'monster';
  side: Side;
  hero: HeroDef | null;
  monster: MonsterDef | null;
  /** Short name for the message log. */
  name: string;
  x: number;
  y: number;
  body: number;
  maxBody: number;
  alive: boolean;
  /** Monsters sleep until a hero can see them: until their room shows, or until they are in line of sight. */
  awake: boolean;
  /** True once a hero has seen it.  Heroes are always discovered. */
  discovered: boolean;
  /**
   * True while the crew knows something is there and has not seen it: an enemy that stands in
   * the room the hero is in, out of sight.  The enemy row holds a face-down card for it.
   */
  unknown: boolean;
  /** The stack of gear cards.  The card nearest the hero comes first.  Monsters hold none. */
  hand: Card[];
}

export type Tone = 'info' | 'hit' | 'block' | 'miss' | 'death' | 'good' | 'bad' | 'system';

export type GameEvent =
  | { type: 'log'; text: string; tone: Tone }
  | { type: 'blocked'; actor: number }
  | { type: 'wait'; actor: number }
  | { type: 'move'; actor: number; fromX: number; fromY: number; toX: number; toY: number }
  | { type: 'door'; door: number }
  | { type: 'reveal'; cells: number[] }
  /** Fog settles back over cells.  Only the fog switch does this. */
  | { type: 'shroud'; cells: number[] }
  /** `wasUnknown`: the enemy already had a face-down card in the row, and that card turns over. */
  | { type: 'discover'; actor: number; kind: string; x: number; y: number; newKind: boolean; count: number; wasUnknown: boolean }
  /** An enemy nobody has seen is in the hero's room.  A face-down card joins the enemy row. */
  | { type: 'unknown'; actor: number }
  /** A face-down card leaves the row unturned: its enemy is no longer in the hero's room. */
  | { type: 'unknown-gone'; actor: number }
  | {
      type: 'attack';
      attacker: number;
      target: number;
      via: string;
      /** The gear card used, when a hero's card made the attack. */
      card: number | null;
      ranged: boolean;
      attackRolls: number[];
      hitOn: number;
      defendRolls: number[];
      blockOn: number;
      hits: number;
      blocks: number;
      damage: number;
      /** The target's body points after the attack. */
      body: number;
      killed: boolean;
    }
  | { type: 'death'; actor: number; kind: string | null; count: number }
  | { type: 'heal'; source: number; target: number; card: number; amount: number; body: number }
  | { type: 'card-used'; actor: number; card: number; kept: boolean }
  | { type: 'card-gained'; actor: number; card: Card; prop: number }
  | { type: 'prop-opened'; prop: number }
  | { type: 'turn'; turn: number }
  | { type: 'pot-shot'; actor: number; card: number; via: string; what: string; attackRolls: number[]; hitOn: number; hits: number }
  | { type: 'over'; result: 'won' | 'lost' };

export class World {
  readonly grid: Grid;
  readonly rng: Rng;
  readonly actors: Actor[] = [];
  /** Cells a hero has seen at any time. */
  /**
   * What each fog rule would have lifted so far.  Both are kept up on every look, so the fog
   * switch can change rule in the middle of a game and show the true picture for each.
   */
  private readonly seenBy: Record<FogMode, Uint8Array>;
  /** Cells a hero can see right now. */
  visible: Uint8Array;
  turn = 0;
  over: 'won' | 'lost' | null = null;
  /** Diagonal steps are on, for the hero and for every enemy.  Four-way is a switch for testing. */
  eightWay = true;

  private nextCardUid = 1;
  private events: GameEvent[] = [];

  constructor(
    readonly level: LevelDef,
    heroIds: string[],
    seed: number,
    public fog: FogMode = DEFAULT_FOG,
  ) {
    this.grid = new Grid(level);
    this.rng = new Rng(seed);
    this.seenBy = {
      room: new Uint8Array(this.grid.width * this.grid.height),
      sight: new Uint8Array(this.grid.width * this.grid.height),
    };
    this.visible = new Uint8Array(this.grid.width * this.grid.height);

    heroIds.forEach((heroId, i) => {
      const def = HEROES[heroId];
      if (!def) {
        throw new Error(`No hero called "${heroId}"`);
      }
      this.actors.push({
        id: this.actors.length,
        type: 'hero',
        side: 'crew',
        hero: def,
        monster: null,
        name: def.short,
        // A second hero starts beside the first.  Only one hero is offered for now.
        x: level.heroStart.x + i,
        y: level.heroStart.y,
        body: def.body,
        maxBody: def.body,
        alive: true,
        awake: true,
        discovered: true,
        unknown: false,
        hand: def.startGear.map((gearId) => this.makeCard(gearId)),
      });
    });

    level.monsters.forEach((spawn) => {
      const def = MONSTERS[spawn.kind];
      if (!def) {
        throw new Error(`No monster called "${spawn.kind}"`);
      }
      if (!this.grid.walkable(spawn.x, spawn.y)) {
        throw new Error(`Monster "${spawn.kind}" at ${spawn.x},${spawn.y} is not on open floor`);
      }
      this.actors.push({
        id: this.actors.length,
        type: 'monster',
        side: 'horde',
        hero: null,
        monster: def,
        name: def.name,
        x: spawn.x,
        y: spawn.y,
        body: def.body,
        maxBody: def.body,
        alive: true,
        awake: false,
        discovered: false,
        unknown: false,
        hand: [],
      });
    });
  }

  // --- Reading the world --------------------------------------------------------------------

  /** Every cell the crew has seen so far, under the fog rule in use. */
  get seen(): Uint8Array {
    return this.seenBy[this.fog];
  }

  get heroes(): Actor[] {
    return this.actors.filter((actor) => actor.type === 'hero');
  }

  /** The hero the player controls.  Party size is one for now. */
  get hero(): Actor {
    return this.actors[0];
  }

  actorAt(x: number, y: number): Actor | null {
    return this.actors.find((actor) => actor.alive && actor.x === x && actor.y === y) ?? null;
  }

  /** How many living monsters of a kind the heroes have discovered. */
  kindCount(kind: string): number {
    return this.actors.filter((a) => a.alive && a.discovered && a.monster?.id === kind).length;
  }

  /**
   * Enemies the crew knows are in the room and has not seen.  Nathan, 2026-12-06: "Lets set it
   * so it's who is in the room.  And if they are not visible, there is a unknown card that
   * changes to the correct card when revealed."
   */
  unknowns(): Actor[] {
    return this.actors.filter((actor) => actor.unknown);
  }

  monstersLeft(): number {
    return this.actors.filter((a) => a.alive && a.type === 'monster').length;
  }

  /** The melee card a bump uses: the melee card nearest the hero in the stack.  PROVISIONAL. */
  readiedMelee(hero: Actor): Card | null {
    return hero.hand.find((card) => card.gear.effect.type === 'attack' && card.gear.effect.reach === 1) ?? null;
  }

  /** True when two cells are next to each other for melee, under the current step mode. */
  adjacent(ax: number, ay: number, bx: number, by: number): boolean {
    const dx = Math.abs(ax - bx);
    const dy = Math.abs(ay - by);
    return this.eightWay ? Math.max(dx, dy) === 1 : dx + dy === 1;
  }

  /** True when an attack with this reach, made from one cell, can land on another. */
  inReach(fromX: number, fromY: number, toX: number, toY: number, reach: number): boolean {
    if (reach <= 1) {
      return this.adjacent(fromX, fromY, toX, toY);
    }
    const distance = Math.max(Math.abs(fromX - toX), Math.abs(fromY - toY));
    return distance >= 1 && distance <= reach && this.grid.sees(fromX, fromY, toX, toY);
  }

  /** Can this hero use this card on this target right now? */
  canUse(user: Actor, card: Card, target: Actor): boolean {
    if (this.over || !user.alive || !target.alive || !target.discovered) {
      return false;
    }
    const effect = card.gear.effect;
    if (effect.type === 'attack') {
      return target.side !== user.side && this.inReach(user.x, user.y, target.x, target.y, effect.reach);
    }
    // Healing lands on the user, or on anyone close enough, friend or not.
    const distance = Math.max(Math.abs(user.x - target.x), Math.abs(user.y - target.y));
    return distance <= effect.reach && (distance === 0 || this.grid.sees(user.x, user.y, target.x, target.y));
  }

  /**
   * Why an attack card cannot be used on an enemy the crew has found.  Null when it can, or when
   * the question does not apply.  `at` is the cell that stops the shot, when something does.
   */
  whyNot(user: Actor, cardUid: number, targetId: number): { text: string; at: { x: number; y: number } | null } | null {
    const card = user.hand.find((c) => c.uid === cardUid);
    const target = this.actors[targetId];
    if (!card || !target || card.gear.effect.type !== 'attack') {
      return null;
    }
    if (this.over || !target.alive || !target.discovered || target.side === user.side || this.canUse(user, card, target)) {
      return null;
    }
    const { reach } = card.gear.effect;
    if (reach <= 1) {
      return { text: `The ${card.gear.name} needs the enemy in the next cell.`, at: null };
    }
    const distance = Math.max(Math.abs(user.x - target.x), Math.abs(user.y - target.y));
    if (distance > reach) {
      return { text: `Out of reach.  The ${card.gear.name} reaches ${reach} cells and that is ${distance}.`, at: null };
    }
    const stop = this.grid.blocker(user.x, user.y, target.x, target.y);
    if (!stop) {
      return null;
    }
    // "The lockers are in the way."  "The column is in the way."
    const verb = stop.name.endsWith('s') ? 'are' : 'is';
    return { text: `No clear line.  The ${stop.name} ${verb} in the way.`, at: { x: stop.x, y: stop.y } };
  }

  /** Enemies inside a ranged card's reach whose line is blocked.  The board marks them. */
  blockedTargets(user: Actor, cardUid: number): number[] {
    return this.actors
      .filter((target) => this.whyNot(user, cardUid, target.id)?.at)
      .map((target) => target.id);
  }

  /** Every actor this card can be used on right now. */
  validTargets(user: Actor, cardUid: number): number[] {
    const card = user.hand.find((c) => c.uid === cardUid);
    if (!card) {
      return [];
    }
    return this.actors.filter((target) => this.canUse(user, card, target)).map((target) => target.id);
  }

  // --- Things a hero can do.  Each one returns the events that followed. --------------------

  /** The first look around when the game starts. */
  start(): GameEvent[] {
    this.events = [];
    this.look();
    return this.flush();
  }

  /**
   * Changes how the fog lifts, in the middle of a game.  A switch for testing: it costs no turn
   * and the game carries on.  The fog moves to where the other rule would have left it.  Anything
   * the crew has already found stays found, so no enemy is counted twice.
   */
  setFog(mode: FogMode): GameEvent[] {
    this.events = [];
    if (mode === this.fog) {
      return [];
    }
    const before = this.seen;
    this.fog = mode;
    const after = this.seen;
    // An enemy the crew has found stays in the open, whatever the new rule says.
    for (const actor of this.actors) {
      if (actor.alive && (actor.type === 'hero' || actor.discovered)) {
        after[this.grid.index(actor.x, actor.y)] = 1;
      }
    }
    const lifted: number[] = [];
    const settled: number[] = [];
    for (let i = 0; i < after.length; i += 1) {
      if (after[i] && !before[i]) {
        lifted.push(i);
      } else if (!after[i] && before[i]) {
        settled.push(i);
      }
    }
    if (settled.length > 0) {
      this.events.push({ type: 'shroud', cells: settled });
    }
    if (lifted.length > 0) {
      this.events.push({ type: 'reveal', cells: lifted });
    }
    // A look under the new rule finds anything it shows that the old rule kept hidden.
    this.look();
    return this.flush();
  }

  /** Step one cell.  Stepping into an enemy attacks it.  Stepping into a door opens it. */
  step(hero: Actor, dx: number, dy: number): GameEvent[] {
    this.events = [];
    if (this.over || !hero.alive) {
      return [];
    }
    if (dx !== 0 && dy !== 0 && !this.eightWay) {
      return [];
    }
    const x = hero.x + dx;
    const y = hero.y + dy;

    const other = this.actorAt(x, y);
    if (other) {
      if (other.side === hero.side) {
        this.events.push({ type: 'blocked', actor: hero.id });
        return this.flush();
      }
      // Bumping heads is a direct melee exchange: the hero swings now, and the enemy answers on its move.
      const card = this.readiedMelee(hero);
      if (card && card.gear.effect.type === 'attack') {
        this.strike(hero, other, card.gear.name, card.gear.effect.dice, card, false);
      } else {
        this.strike(hero, other, 'bare hands', (hero.hero as HeroDef).unarmedDice, null, false);
      }
      return this.endTurn();
    }

    const prop = this.grid.propOn(x, y);
    if (prop && prop.def.blocksMove) {
      if (prop.def.loot && !prop.opened) {
        prop.opened = true;
        this.events.push({ type: 'prop-opened', prop: prop.id });
        const names: string[] = [];
        for (const gearId of prop.def.loot) {
          const card = this.makeCard(gearId);
          hero.hand.push(card);
          names.push(card.gear.name);
          this.events.push({ type: 'card-gained', actor: hero.id, card, prop: prop.id });
        }
        this.log(`${hero.name} opens the ${prop.def.name ?? 'case'} and takes: ${names.join(', ')}.`, 'good');
        return this.endTurn();
      }
      this.events.push({ type: 'blocked', actor: hero.id });
      return this.flush();
    }

    const door = this.grid.doorOn(x, y);
    if (door && !door.open) {
      door.open = true;
      this.events.push({ type: 'door', door: door.id });
      this.log('The bulkhead door hisses open.', 'system');
    }

    if (!this.grid.walkable(x, y)) {
      this.events.push({ type: 'blocked', actor: hero.id });
      return this.flush();
    }

    this.events.push({ type: 'move', actor: hero.id, fromX: hero.x, fromY: hero.y, toX: x, toY: y });
    hero.x = x;
    hero.y = y;
    return this.endTurn(dx !== 0 && dy !== 0 ? DIAGONAL_COST : 1);
  }

  /** Pass the turn on purpose. */
  wait(hero: Actor): GameEvent[] {
    this.events = [];
    if (this.over || !hero.alive) {
      return [];
    }
    this.events.push({ type: 'wait', actor: hero.id });
    return this.endTurn();
  }

  /** Use a gear card on a target.  Using a card is a turn. */
  /**
   * A shot at something that is no part of the fight, such as the rat on the wall.  It costs a
   * turn like any other card, and the dice decide whether it lands.  PROVISIONAL: a tester
   * wanted to shoot the rat, so the rat can be shot.
   */
  potShot(hero: Actor, cardUid: number, what: string): GameEvent[] {
    this.events = [];
    const card = hero.hand.find((c) => c.uid === cardUid);
    if (this.over || !hero.alive || !card || card.gear.effect.type !== 'attack' || card.gear.effect.reach <= 1) {
      return [];
    }
    const kept = card.gear.uses === 'keep';
    if (!kept) {
      hero.hand.splice(hero.hand.indexOf(card), 1);
    }
    this.events.push({ type: 'card-used', actor: hero.id, card: card.uid, kept });
    const attackRolls = this.roll(card.gear.effect.dice);
    const hits = attackRolls.filter((n) => n >= HIT_ON).length;
    this.events.push({ type: 'pot-shot', actor: hero.id, card: card.uid, via: card.gear.name, what, attackRolls, hitOn: HIT_ON, hits });
    const rolled = `Attack ${attackRolls.join(' ')}: ${plural(hits, 'hit')}.`;
    if (hits > 0) {
      this.log(`${hero.name} zaps the ${what} with the ${card.gear.name}.  ${rolled}`, 'hit');
    } else {
      this.log(`${hero.name} misses the ${what} with the ${card.gear.name}.  ${rolled}`, 'miss');
    }
    return this.endTurn();
  }

  useCard(hero: Actor, cardUid: number, targetId: number): GameEvent[] {
    this.events = [];
    const card = hero.hand.find((c) => c.uid === cardUid);
    const target = this.actors[targetId];
    if (!card || !target || !this.canUse(hero, card, target)) {
      return [];
    }
    const effect = card.gear.effect;
    const kept = card.gear.uses === 'keep';
    if (!kept) {
      hero.hand.splice(hero.hand.indexOf(card), 1);
    }
    this.events.push({ type: 'card-used', actor: hero.id, card: card.uid, kept });

    if (effect.type === 'attack') {
      this.strike(hero, target, card.gear.name, effect.dice, card, effect.reach > 1);
    } else {
      const before = target.body;
      target.body = Math.min(target.maxBody, target.body + effect.amount);
      const amount = target.body - before;
      this.events.push({ type: 'heal', source: hero.id, target: target.id, card: card.uid, amount, body: target.body });
      const who = target === hero ? hero.name : `the ${target.name}`;
      this.log(`${hero.name} uses the ${card.gear.name} on ${who}: ${amount} body restored.`, 'good');
    }
    return this.endTurn();
  }

  // --- What happens after a hero acts -------------------------------------------------------

  /** The enemies answer.  `moves` is how many moves the hero's action cost: one, unless DIAGONAL_COST says more. */
  private endTurn(moves = 1): GameEvent[] {
    for (let i = 0; i < moves && !this.over; i += 1) {
      this.look();
      if (this.monstersLeft() === 0) {
        this.finish('won');
        break;
      }
      this.hordeTurn();
      this.turn += 1;
      this.events.push({ type: 'turn', turn: this.turn });
    }
    return this.flush();
  }

  private finish(result: 'won' | 'lost'): void {
    if (this.over) {
      return;
    }
    this.over = result;
    this.events.push({ type: 'over', result });
    this.log(result === 'won' ? 'All clear.  Every enemy is down.' : 'The crew is down.', result === 'won' ? 'good' : 'bad');
  }

  /** Works out what the heroes can see, and wakes anything they have just laid eyes on. */
  private look(): void {
    const visible = new Uint8Array(this.grid.width * this.grid.height);
    const inRoom = new Uint8Array(this.grid.width * this.grid.height);
    for (const hero of this.heroes) {
      if (!hero.alive) {
        continue;
      }
      const views: Record<FogMode, Uint8Array> = {
        room: this.roomAround(hero.x, hero.y),
        sight: this.grid.visibleFrom(hero.x, hero.y),
      };
      const sight = views[this.fog];
      const other: FogMode = this.fog === 'room' ? 'sight' : 'room';
      for (let i = 0; i < sight.length; i += 1) {
        if (sight[i]) {
          visible[i] = 1;
        }
        // The rule that is switched off keeps its own record, ready for the fog switch.
        if (views[other][i]) {
          this.seenBy[other][i] = 1;
        }
        if (views.room[i]) {
          inRoom[i] = 1;
        }
      }
    }
    this.visible = visible;

    const seen = this.seenBy[this.fog];
    const fresh: number[] = [];
    for (let i = 0; i < visible.length; i += 1) {
      if (visible[i] && !seen[i]) {
        seen[i] = 1;
        fresh.push(i);
      }
    }
    if (fresh.length > 0) {
      this.events.push({ type: 'reveal', cells: fresh });
    }

    for (const actor of this.actors) {
      if (actor.type !== 'monster' || !actor.alive || !visible[this.grid.index(actor.x, actor.y)]) {
        continue;
      }
      const def = actor.monster as MonsterDef;
      if (!actor.discovered) {
        const newKind = this.kindCount(def.id) === 0;
        const wasUnknown = actor.unknown;
        actor.discovered = true;
        actor.unknown = false;
        this.events.push({
          type: 'discover',
          actor: actor.id,
          kind: def.id,
          x: actor.x,
          y: actor.y,
          newKind,
          count: this.kindCount(def.id),
          wasUnknown,
        });
        this.log(`A ${def.name} comes into view.`, 'info');
      }
      actor.awake = true;
    }

    // Who else is in the room.  The room is every cell a hero could walk to without opening a
    // door.  An enemy in it that nobody has seen is known to be there, and nothing more is known.
    let dealt = 0;
    for (const actor of this.actors) {
      if (actor.type !== 'monster') {
        continue;
      }
      const here = actor.alive && !actor.discovered && inRoom[this.grid.index(actor.x, actor.y)] === 1;
      if (here && !actor.unknown) {
        actor.unknown = true;
        dealt += 1;
        this.events.push({ type: 'unknown', actor: actor.id });
      } else if (!here && actor.unknown) {
        actor.unknown = false;
        this.events.push({ type: 'unknown-gone', actor: actor.id });
      }
    }
    if (dealt > 0) {
      this.log(dealt === 1 ? 'Something is close by, out of sight.' : `${dealt} things are close by, out of sight.`, 'info');
    }
  }

  /** Every cell of the room a hero stands in: the floor up to its closed doors, and the walls around it. */
  private roomAround(x: number, y: number): Uint8Array {
    const { grid } = this;
    const floor = grid.reachableFrom(x, y);
    const out = new Uint8Array(floor);
    for (let i = 0; i < floor.length; i += 1) {
      if (!floor[i]) {
        continue;
      }
      for (const [dx, dy] of STEPS_8) {
        const nx = grid.xOf(i) + dx;
        const ny = grid.yOf(i) + dy;
        if (grid.inside(nx, ny) && grid.tileAt(nx, ny) !== 'void') {
          out[grid.index(nx, ny)] = 1;
        }
      }
    }
    return out;
  }

  /** Every awake enemy takes one action: attack if it can, otherwise close in. */
  private hordeTurn(): void {
    for (const monster of this.actors) {
      if (this.over) {
        return;
      }
      if (monster.type !== 'monster' || !monster.alive || !monster.awake) {
        continue;
      }
      const def = monster.monster as MonsterDef;
      const target = this.nearestHero(monster);
      if (!target) {
        return;
      }
      if (this.inReach(monster.x, monster.y, target.x, target.y, def.reach)) {
        this.strike(monster, target, def.attackName, def.attackDice, null, def.reach > 1);
        continue;
      }
      const next = this.stepToward(monster, target, def.reach);
      if (next) {
        this.events.push({ type: 'move', actor: monster.id, fromX: monster.x, fromY: monster.y, toX: next.x, toY: next.y });
        monster.x = next.x;
        monster.y = next.y;
      }
    }
  }

  private nearestHero(from: Actor): Actor | null {
    let best: Actor | null = null;
    let bestDistance = Infinity;
    for (const hero of this.heroes) {
      if (!hero.alive) {
        continue;
      }
      const distance = Math.abs(hero.x - from.x) + Math.abs(hero.y - from.y);
      if (distance < bestDistance) {
        best = hero;
        bestDistance = distance;
      }
    }
    return best;
  }

  /**
   * The first step of the shortest walk to a cell this monster can attack from.
   * It walks around other actors.  When they block every way, it lines up behind them.
   */
  private stepToward(monster: Actor, target: Actor, reach: number): { x: number; y: number } | null {
    return this.search(monster, target, reach, true) ?? this.search(monster, target, reach, false);
  }

  private search(monster: Actor, target: Actor, reach: number, aroundActors: boolean): { x: number; y: number } | null {
    const { grid } = this;
    const steps = this.eightWay ? STEPS_8 : STEPS_4;
    const from = new Int32Array(grid.width * grid.height).fill(-1);
    const start = grid.index(monster.x, monster.y);
    from[start] = start;
    const queue = [start];
    while (queue.length > 0) {
      const cell = queue.shift() as number;
      const cx = grid.xOf(cell);
      const cy = grid.yOf(cell);
      if (cell !== start && this.inReach(cx, cy, target.x, target.y, reach)) {
        // Walk back to the first step.
        let step = cell;
        while (from[step] !== start) {
          step = from[step];
        }
        const sx = grid.xOf(step);
        const sy = grid.yOf(step);
        return this.actorAt(sx, sy) ? null : { x: sx, y: sy };
      }
      for (const [dx, dy] of steps) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (!grid.walkable(nx, ny)) {
          continue;
        }
        const n = grid.index(nx, ny);
        if (from[n] >= 0) {
          continue;
        }
        const occupant = this.actorAt(nx, ny);
        if (occupant && (aroundActors || occupant.type === 'hero')) {
          continue;
        }
        from[n] = cell;
        queue.push(n);
      }
    }
    return null;
  }

  /** One attack: attack dice against defend dice. */
  private strike(attacker: Actor, target: Actor, via: string, dice: number, card: Card | null, ranged: boolean): void {
    const attackRolls = this.roll(dice);
    const hits = attackRolls.filter((n) => n >= HIT_ON).length;
    const defendDice = target.hero ? target.hero.defendDice : (target.monster as MonsterDef).defendDice;
    const blockOn = target.hero ? target.hero.blockOn : (target.monster as MonsterDef).blockOn;
    // The defender only rolls when there is something to block.
    const defendRolls = hits > 0 ? this.roll(defendDice) : [];
    const blocks = Math.min(hits, defendRolls.filter((n) => n >= blockOn).length);
    const damage = hits - blocks;
    target.body = Math.max(0, target.body - damage);
    target.awake = true;
    const killed = target.body === 0;

    this.events.push({
      type: 'attack',
      attacker: attacker.id,
      target: target.id,
      via,
      card: card ? card.uid : null,
      ranged,
      attackRolls,
      hitOn: HIT_ON,
      defendRolls,
      blockOn,
      hits,
      blocks,
      damage,
      body: target.body,
      killed,
    });

    const a = attacker.type === 'hero' ? attacker.name : `The ${attacker.name}`;
    const t = target.type === 'hero' ? target.name : `the ${target.name}`;
    const rolled = `Attack ${attackRolls.join(' ')}: ${plural(hits, 'hit')}.`;
    if (hits === 0) {
      this.log(`${a} misses ${t} with the ${via}.  ${rolled}`, 'miss');
    } else {
      const defended = `Defend ${defendRolls.join(' ') || 'none'}: ${blocks} blocked.`;
      if (damage === 0) {
        this.log(`${t.charAt(0).toUpperCase()}${t.slice(1)} blocks the ${via}.  ${rolled}  ${defended}`, 'block');
      } else {
        this.log(`${a} hits ${t} with the ${via}.  ${rolled}  ${defended}  ${damage} damage.`, attacker.type === 'hero' ? 'hit' : 'bad');
      }
    }

    if (killed) {
      target.alive = false;
      const kind = target.monster ? target.monster.id : null;
      this.events.push({ type: 'death', actor: target.id, kind, count: kind ? this.kindCount(kind) : 0 });
      this.log(`${t.charAt(0).toUpperCase()}${t.slice(1)} is down.`, 'death');
      if (target.type === 'hero' && this.heroes.every((hero) => !hero.alive)) {
        this.finish('lost');
      }
    }
  }

  private roll(count: number): number[] {
    const out: number[] = [];
    for (let i = 0; i < count; i += 1) {
      out.push(this.rng.die());
    }
    return out;
  }

  private makeCard(gearId: string): Card {
    const gear = GEAR[gearId];
    if (!gear) {
      throw new Error(`No gear called "${gearId}"`);
    }
    const card = { uid: this.nextCardUid, gear };
    this.nextCardUid += 1;
    return card;
  }

  private log(text: string, tone: Tone): void {
    this.events.push({ type: 'log', text, tone });
  }

  private flush(): GameEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }
}

function plural(count: number, word: string): string {
  return count === 1 ? `1 ${word}` : `${count === 0 ? 'no' : count} ${word}s`;
}
