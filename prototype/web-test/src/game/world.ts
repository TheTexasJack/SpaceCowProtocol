import { EFFECTS } from '../data/effects';
import { GEAR } from '../data/gear';
import { HEROES } from '../data/heroes';
import { MONSTERS } from '../data/monsters';
import { withTier } from '../data/tiers';
import type { EffectDef, GearDef, HeroDef, LevelDef, MonsterDef, Side, TierId, TrapKind } from '../data/types';
import { type Door, Grid, type Prop, STEPS_4, STEPS_8 } from './grid';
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

/*
 * Noticed, engaged, and the tick (WO-002, step 4).  The rules are Nathan's, 2026-12-07.  Every
 * number below is a PLACEHOLDER for the balance pass.
 */

/**
 * How long one tick lasts on the clock, outside a fight.  Nathan: "We should set a universal
 * tick.  Like once a second.  That'll control every movement and speed of anything outside of
 * combat."  The screen calls `tick()` this often while the hero is not engaged.
 */
export const TICK_MS = 1000;

/** A patrol takes one step every this many ticks.  PLACEHOLDER. */
export const PATROL_TICKS_PER_STEP = 1;

/**
 * A noticed hero who does nothing at all is engaged after this many ticks.  Nathan gave the hero
 * one turn to back out of view.  The count is for a hero who takes no turn.  PLACEHOLDER, and
 * Claudia's addition.
 */
export const NOTICE_TICKS = 3;

/** How long an enemy looks around after a fight breaks off, before it heads back.  The default of 2. */
export const SEARCH_TICKS = 2;

/**
 * Nathan, 2026-12-07: "out of LOS for 10 ticks can reset engagement."  An enemy in a fight that
 * has had no line of sight to the hero for this many ticks in a row gives up.
 */
export const LOSE_TICKS = 10;

/*
 * Containers, traps, and credits (WO-002, step 5).  Every number is a PLACEHOLDER.
 */

/**
 * The most gear cards a hero holds.  Nathan: "we already set max to what the cards show."  This
 * is how many fit along the hand strip and stay readable.  What does not fit stays on the floor.
 */
export const HAND_MAX = 8;

/** What a damage trap does.  The default of 2. */
export const TRAP_DAMAGE = 2;

/** How near an enemy has to be to answer an alert trap, in cells. */
export const ALERT_RANGE = 8;
/** What gets up where a hero died. */
const CORPSE_KIND = 'skeleton';

/**
 * The most skeletons of dead heroes that walk at once.  Nathan, 2026-12-07: "default 2 player
 * skeletons but we'll add this to the balance pass later."
 */
export const MAX_PLAYER_SKELETONS = 2;

/**
 * Cards lying on a floor cell.  Stepping on the cell picks them up.  A 'loose' pile is a quick
 * item.  A 'gear' pile is what a hero dropped on dying.
 */
export interface Pile {
  id: number;
  x: number;
  y: number;
  cards: Card[];
  kind: 'loose' | 'gear';
}

/**
 * What an enemy is doing about the hero.
 *   'calm'       At its spot, or walking its route.
 *   'noticed'    It has seen the hero and stopped.  It shows a "?".
 *   'engaged'    It is seeking and attacking the hero.  It shows a "!".
 *   'searching'  The fight broke off.  It looks around for a moment and shows a "?".
 *   'returning'  It walks back to its spot.
 *   'asleep'     An effect has put it to sleep.  It shows a "z".
 *   'alerted'    An alert trap went off.  It heads for the spot and shows a "?".
 */
export type Mood = 'calm' | 'noticed' | 'engaged' | 'searching' | 'returning' | 'asleep' | 'alerted';

/** "z" is an enemy asleep.  PLACEHOLDER mark, drawn in code. */
export type Mark = '?' | '!' | 'z' | null;

/**
 * An active effect on someone.  Nathan: "Active effects are cards that stack near the hero."
 * `stepsLeft` counts the player's steps.  Null is one with no timer, such as an environmental one.
 */
export interface ActiveEffect {
  uid: number;
  def: EffectDef;
  stepsLeft: number | null;
  /** True on the step it was put on.  Its count starts on the next one. */
  fresh: boolean;
}

/** One gear card in a hero's stack. */
export interface Card {
  uid: number;
  gear: GearDef;
  /** Uses left, for a card that runs on uses.  Null for any other card. */
  usesLeft: number | null;
  /** Steps the player still has to take before a recharge card can be used again.  0 is ready. */
  wait: number;
  /** True for base gear: it stays with the hero through a death and cannot be switched out. */
  base: boolean;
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
  /** What a monster is doing about the hero.  A hero is always 'calm'. */
  mood: Mood;
  /** Ticks spent in the mood it is in.  Counts toward the end of a notice or a search. */
  moodTicks: number;
  /**
   * A hero who has just stepped out of the tube.  Nathan, 2026-12-07: "Lets make a person
   * invisible as soon as they spawn, and taking their first step breaks it.  Pressing space is
   * fine."  No enemy sees a hidden hero.  Always false for a monster.
   */
  hidden: boolean;
  /** True for the skeleton of a dead hero.  They count toward MAX_PLAYER_SKELETONS. */
  corpse: boolean;
  /** Ticks in a row an engaged enemy has had no line of sight to the hero.  See LOSE_TICKS. */
  unseenTicks: number;
  /** True on the tick it went to "!".  That is its move for the tick. */
  fresh: boolean;
  /** True once it has been in a fight with the hero.  From then on, one with Mind 2 or more opens doors. */
  spotted: boolean;
  /** Where it stands when nothing is going on. */
  home: { x: number; y: number };
  /** The points it walks between, and which one it is heading for.  Null for one that stands still. */
  route: { x: number; y: number }[] | null;
  leg: number;
  /** Where an alerted enemy is heading. */
  goal: { x: number; y: number } | null;
  /** True once a hero has seen it.  Heroes are always discovered. */
  discovered: boolean;
  /**
   * True while the crew knows something is there and has not seen it: an enemy that stands in
   * the room the hero is in, out of sight.  The enemy row holds a face-down card for it.
   */
  unknown: boolean;
  /** The stack of gear cards.  The card nearest the hero comes first.  Monsters hold none. */
  hand: Card[];
  /** The active effects on this actor, oldest first. */
  effects: ActiveEffect[];
}

export type Tone = 'info' | 'hit' | 'block' | 'miss' | 'death' | 'good' | 'bad' | 'system' | 'voice';

export type GameEvent =
  | { type: 'log'; text: string; tone: Tone }
  | { type: 'blocked'; actor: number }
  | { type: 'wait'; actor: number }
  | { type: 'move'; actor: number; fromX: number; fromY: number; toX: number; toY: number }
  /** A door opens or closes. */
  | { type: 'door'; door: number; open: boolean }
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
  /** A healing fountain gives Body back to someone standing next to it. */
  | { type: 'fountain'; target: number; prop: number; amount: number; body: number }
  | { type: 'heal'; source: number; target: number; card: number; amount: number; body: number }
  | { type: 'card-used'; actor: number; card: number; kept: boolean }
  /** A card's charge changed: uses left, or steps to go on a recharge. */
  | { type: 'card-charge'; actor: number; card: number; wait: number; usesLeft: number | null }
  /** A card joins the hero's stack.  It flies in from the cell given. */
  | { type: 'card-gained'; actor: number; card: Card; x: number; y: number }
  /** A card leaves the stack without being used: dropped on death, or switched out onto a pile. */
  | { type: 'card-lost'; actor: number; card: number }
  /** The clone steps out of the tube.  `deaths` counts this one. */
  | { type: 'respawn'; actor: number; x: number; y: number; body: number; deaths: number }
  /** A hero fresh out of the tube goes unseen, or stops being unseen. */
  | { type: 'hidden'; actor: number; on: boolean }
  /** A trap is found.  It goes off, or the right gear disarms it. */
  | { type: 'trap'; kind: TrapKind; x: number; y: number; disarmed: boolean }
  | { type: 'teleport'; actor: number; fromX: number; fromY: number; toX: number; toY: number }
  /** Credits earned.  Nothing is picked up: the hero just gets them. */
  | { type: 'credits'; amount: number; total: number; x: number; y: number }
  /** A pile on the floor appears, changes, or is gone at a count of 0. */
  | { type: 'pile'; id: number; x: number; y: number; count: number; kind: Pile['kind'] }
  | { type: 'prop-opened'; prop: number }
  /** An active effect lands on someone, counts down, or ends. */
  | { type: 'effect-on'; actor: number; uid: number; effect: string; stepsLeft: number | null }
  | { type: 'effect-steps'; actor: number; uid: number; stepsLeft: number }
  | { type: 'effect-off'; actor: number; uid: number; effect: string }
  /** An effect hurts whoever it is on.  No dice are rolled. */
  | { type: 'effect-damage'; actor: number; effect: string; amount: number; body: number }
  | { type: 'turn'; turn: number }
  /** An enemy's mark changes: "?" noticed or searching, "!" engaged, null for none. */
  | { type: 'mark'; actor: number; mark: Mark }
  /** The hero becomes engaged, or stops being engaged.  Steps take over from the tick, or hand back. */
  | { type: 'engaged'; on: boolean }
  | { type: 'pot-shot'; actor: number; card: number; via: string; what: string; attackRolls: number[]; hitOn: number; hits: number }
  /** The level is cleared.  A death is not an end since WO-002, step 6: see `respawn`. */
  | { type: 'over'; result: 'won' };

/** One thing the interact key can act on, and the cells of it that are next to the hero. */
export interface InteractTarget {
  kind: 'door' | 'container';
  id: number;
  cells: { x: number; y: number }[];
  name: string;
}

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
  /** Ticks of the clock so far, outside a fight. */
  ticks = 0;
  /** Steps the player has taken.  Recharges count these. */
  steps = 0;
  /** Credits the hero has.  They come from kills and from loot. */
  credits = 0;
  /** Cards lying on the floor. */
  readonly piles: Pile[] = [];
  private nextPileId = 0;
  /** The recharge card used on this step.  Its count starts on the next one. */
  private spentNow = -1;
  /** What the last batch of events told the screen about being engaged. */
  private engagedTold = false;
  over: 'won' | null = null;
  /** How many times the hero has died and been cloned. */
  deaths = 0;
  /** True once the player has chosen to play on past the all clear. */
  freePlay = false;
  /** True from a death until the end of the turn it happened in. */
  private fellThisTurn = false;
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
        mood: 'calm',
        moodTicks: 0,
      unseenTicks: 0,
      hidden: false,
      corpse: false,
        fresh: false,
        spotted: false,
        home: { x: level.heroStart.x + i, y: level.heroStart.y },
        route: null,
        leg: 0,
        goal: null,
        discovered: true,
        unknown: false,
        hand: def.startGear.map((gearId) => this.makeCard(gearId, def.baseGear.includes(gearId))),
        effects: [],
      });
    });

    level.monsters.forEach((spawn) => {
      if (!this.grid.walkable(spawn.x, spawn.y)) {
        throw new Error(`Monster "${spawn.kind}" at ${spawn.x},${spawn.y} is not on open floor`);
      }
      this.addMonster(spawn.kind, spawn.x, spawn.y, spawn.patrol, spawn.tier);
    });

    for (const item of level.items ?? []) {
      if (!this.grid.walkable(item.x, item.y)) {
        throw new Error(`The item "${item.gear}" at ${item.x},${item.y} is not on open floor`);
      }
      this.dropCards(item.x, item.y, [this.makeCard(item.gear)], 'loose');
    }
    // Nothing has been shown yet.  The screen draws the first piles from `piles`.
    this.events = [];
  }

  private addMonster(kind: string, x: number, y: number, patrol?: { x: number; y: number }[], tier: TierId = 'standard'): Actor {
    const base = MONSTERS[kind];
    if (!base) {
      throw new Error(`No monster called "${kind}"`);
    }
    const def = withTier(base, tier);
    const monster: Actor = {
      id: this.actors.length,
      type: 'monster',
      side: 'horde',
      hero: null,
      monster: def,
      name: def.name,
      x,
      y,
      body: def.body,
      maxBody: def.body,
      alive: true,
      mood: 'calm',
      moodTicks: 0,
      unseenTicks: 0,
      hidden: false,
      corpse: false,
      fresh: false,
      spotted: false,
      home: { x, y },
      route: patrol && patrol.length > 0 ? patrol.map((point) => ({ ...point })) : null,
      leg: 0,
      goal: null,
      discovered: false,
      unknown: false,
      hand: [],
      effects: [],
    };
    this.actors.push(monster);
    return monster;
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

  /**
   * Nathan: engaged is when "an enemy is actively seeking and attacking a player."  While this is
   * true the game is step by step.  While it is false the tick drives everything but the hero.
   */
  get engaged(): boolean {
    return this.actors.some((a) => a.alive && a.type === 'monster' && a.mood === 'engaged');
  }

  /** The mark an enemy wears. */
  markOf(actor: Actor): Mark {
    switch (actor.mood) {
      case 'engaged':
        return '!';
      case 'noticed':
      case 'searching':
      case 'alerted':
        return '?';
      case 'asleep':
        return 'z';
      default:
        return null;
    }
  }

  /** True when this monster can see a cell from where it stands: inside its sight range, with a clear line. */
  private monsterSees(monster: Actor, x: number, y: number): boolean {
    if (monster.mood === 'asleep') {
      return false;
    }
    const sight = (monster.monster as MonsterDef).sight;
    return Math.hypot(monster.x - x, monster.y - y) <= sight + 0.5 && this.grid.sees(monster.x, monster.y, x, y);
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

  /**
   * True when the hero has the Mind and the Body a card asks for.  Nathan: "some things need the
   * right level."  PROVISIONAL: Body is read as the hero's full body points.
   */
  meetsNeeds(user: Actor, card: Card): boolean {
    const needs = card.gear.needs;
    if (!needs || !user.hero) {
      return true;
    }
    return (needs.mind ?? 0) <= user.hero.mind && (needs.body ?? 0) <= user.maxBody;
  }

  /**
   * True when an effect works on the mind and the target has none.  Nathan: "the toaster drone has a mind of 0."
   * Nothing that works on the mind does anything to Mind 0.
   */
  mindless(target: Actor, effectId: string): boolean {
    const mind = target.monster?.mind ?? target.hero?.mind ?? 0;
    return EFFECTS[effectId]?.mental === true && mind <= 0;
  }

  /** Why a card cannot be used at all right now, whatever the target.  Null when it can. */
  notReady(user: Actor, card: Card): string | null {
    if (card.wait > 0) {
      return `The ${card.gear.name} is recharging.  ${plural(card.wait, 'more step')}.`;
    }
    if (!this.meetsNeeds(user, card)) {
      const needs = card.gear.needs ?? {};
      const what = [needs.mind ? `Mind ${needs.mind}` : '', needs.body ? `Body ${needs.body}` : ''].filter(Boolean).join(' and ');
      return `The ${card.gear.name} needs ${what}.`;
    }
    return null;
  }

  /** Can this hero use this card on this target right now? */
  canUse(user: Actor, card: Card, target: Actor): boolean {
    if (this.over || !user.alive || !target.alive || !target.discovered || this.notReady(user, card)) {
      return false;
    }
    const effect = card.gear.effect;
    if (effect.type === 'attack') {
      return target.side !== user.side && this.inReach(user.x, user.y, target.x, target.y, effect.reach);
    }
    if (effect.type === 'key' || effect.type === 'tool') {
      // A key is spent at a lock with the interact key, and a tool works by being carried.
      // Neither is used on a target.
      return false;
    }
    if (effect.type === 'effect') {
      if (effect.on === 'self') {
        return target === user;
      }
      if (this.mindless(target, effect.effect)) {
        return false;
      }
      return target.side !== user.side && this.inReach(user.x, user.y, target.x, target.y, Math.max(1, effect.reach));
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
    const effect = card?.gear.effect;
    if (!card || !target || !effect || effect.type === 'heal' || effect.type === 'key' || effect.type === 'tool' || (effect.type === 'effect' && effect.on === 'self')) {
      return null;
    }
    if (this.over || !target.alive || !target.discovered || target.side === user.side || this.canUse(user, card, target)) {
      return null;
    }
    const wait = this.notReady(user, card);
    if (wait) {
      return { text: wait, at: null };
    }
    if (effect.type === 'effect' && this.mindless(target, effect.effect)) {
      return { text: `The ${target.name} has no mind.  The ${card.gear.name} does nothing to it.`, at: null };
    }
    const { reach } = effect;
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
    for (const hero of this.heroes) {
      this.hide(hero);
    }
    this.look();
    this.perceive(false);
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

  /**
   * One tick of the universal clock.  The screen calls this about once a second while the hero is
   * not engaged.  Patrols walk, a search runs down, and whoever comes into view is found.  It does
   * nothing in a fight: there, every move the hero makes is the tick.
   */
  tick(): GameEvent[] {
    this.events = [];
    if (this.over || this.engaged) {
      return [];
    }
    this.ticks += 1;
    for (const monster of this.actors) {
      if (monster.type === 'monster' && monster.alive) {
        this.idle(monster);
      }
    }
    this.look();
    this.perceive(false);
    return this.flush();
  }

  /**
   * The fight breaks off.  Every engaged enemy looks around for a moment, then heads back to its
   * spot or its route.  Nathan: enemies "hang for a moment and return to their respective spot."
   * A teleporter will call this, and so will sleeping the only enemy and running.  Until those
   * exist, a test key calls it.  An enemy that still has the hero in view picks the fight back up.
   */
  breakOff(): GameEvent[] {
    this.events = [];
    if (this.over || !this.engaged) {
      return [];
    }
    for (const monster of this.actors) {
      if (monster.alive && monster.mood === 'engaged') {
        this.setMood(monster, 'searching');
      }
    }
    this.log('The fight breaks off.  The enemies look around.', 'system');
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
      this.events.push({ type: 'blocked', actor: hero.id });
      if (prop.container && !prop.opened) {
        // Running into a container does nothing.  The line is an offer Nathan has not confirmed.
        this.log(`Press R to open the ${prop.def.name ?? 'case'}.`, 'system');
      }
      return this.flush();
    }

    // Nathan: "Running into a door opens it."  A locked one wants the interact key and a door key.
    const door = this.grid.doorOn(x, y);
    if (door && !door.open) {
      if (door.locked) {
        this.events.push({ type: 'blocked', actor: hero.id });
        this.log(this.keyOf(hero) ? 'The door is locked.  Press R to use the key.' : 'The door is locked.  It needs a key.', 'system');
        return this.flush();
      }
      this.openDoor(door, hero);
      if (!hero.alive || hero.x !== x - dx || hero.y !== y - dy) {
        // A trap on the door killed the hero or sent them somewhere else.
        return this.endTurn();
      }
    }

    if (!this.grid.walkable(x, y)) {
      this.events.push({ type: 'blocked', actor: hero.id });
      return this.flush();
    }

    this.events.push({ type: 'move', actor: hero.id, fromX: hero.x, fromY: hero.y, toX: x, toY: y });
    hero.x = x;
    hero.y = y;
    this.pickUp(hero);
    return this.endTurn(dx !== 0 && dy !== 0 ? DIAGONAL_COST : 1);
  }

  // --- The interact key ----------------------------------------------------------------------

  /**
   * What the interact key can act on from where the hero stands: every door with a cell next to
   * the hero.  A door the hero is standing in is left out.  So can every unopened container.
   */
  interactTargets(hero: Actor): InteractTarget[] {
    const out: InteractTarget[] = [];
    for (const door of this.grid.doors) {
      const cells = door.cells.map((cell) => ({ x: this.grid.xOf(cell), y: this.grid.yOf(cell) }));
      if (cells.some((cell) => cell.x === hero.x && cell.y === hero.y)) {
        continue;
      }
      const near = cells.filter((cell) => this.adjacent(hero.x, hero.y, cell.x, cell.y));
      if (near.length > 0) {
        out.push({ kind: 'door', id: door.id, cells: near, name: door.open ? 'open door' : door.locked ? 'locked door' : 'door' });
      }
    }
    for (const prop of this.grid.props) {
      if (!prop.container || prop.opened) {
        continue;
      }
      const near = prop.cells
        .map((cell) => ({ x: this.grid.xOf(cell), y: this.grid.yOf(cell) }))
        .filter((cell) => this.adjacent(hero.x, hero.y, cell.x, cell.y));
      if (near.length > 0) {
        out.push({ kind: 'container', id: prop.id, cells: near, name: prop.def.name ?? 'case' });
      }
    }
    return out;
  }

  /**
   * The interact key.  Nathan: "R next to a door opens and closes it."  With a direction, it acts
   * on the thing in that direction.  With none, it acts when there is only one thing in reach.
   * Doing something is a turn.  Finding nothing to do is not.
   */
  interact(hero: Actor, dx?: number, dy?: number): GameEvent[] {
    this.events = [];
    if (this.over || !hero.alive) {
      return [];
    }
    let targets = this.interactTargets(hero);
    if (dx !== undefined && dy !== undefined) {
      targets = targets.filter((target) => target.cells.some((cell) => cell.x === hero.x + dx && cell.y === hero.y + dy));
    }
    if (targets.length !== 1) {
      return [];
    }
    if (targets[0].kind === 'container') {
      return this.openContainer(hero, this.grid.props[targets[0].id]);
    }
    const door = this.grid.doors[targets[0].id];
    if (door.open) {
      const inWay = door.cells.some((cell) => this.actorAt(this.grid.xOf(cell), this.grid.yOf(cell)));
      if (inWay) {
        this.log('Someone is standing in the doorway.', 'system');
        return this.flush();
      }
      door.open = false;
      this.events.push({ type: 'door', door: door.id, open: false });
      this.log(`${hero.name} closes the door.`, 'system');
      return this.endTurn();
    }
    if (door.locked) {
      const key = this.keyOf(hero);
      if (!key) {
        this.log('The door is locked.  It needs a key.', 'system');
        return this.flush();
      }
      this.spend(hero, key);
      door.locked = false;
      this.log(`${hero.name} uses the ${key.gear.name}.  The lock lets go.`, 'good');
    }
    this.openDoor(door, hero);
    return this.endTurn();
  }

  /**
   * Opens a container.  Nathan: a locked one does not open without a key, and a trapped one
   * opens and the trap goes off.  The hero takes what is inside first, so a trap that moves the
   * hero does not leave it behind.
   */
  private openContainer(hero: Actor, prop: Prop): GameEvent[] {
    const name = prop.def.name ?? 'case';
    if (prop.locked) {
      const key = this.keyOf(hero);
      if (!key) {
        this.log(`The ${name} is locked.  It needs a key.`, 'system');
        return this.flush();
      }
      this.spend(hero, key);
      prop.locked = false;
      this.log(`${hero.name} uses the ${key.gear.name} on the ${name}.`, 'good');
    }
    prop.opened = true;
    this.events.push({ type: 'prop-opened', prop: prop.id });
    const at = { x: prop.def.x, y: prop.def.y };
    const cards = (prop.def.loot ?? []).map((gearId) => this.makeCard(gearId));
    const got: string[] = cards.map((card) => card.gear.name);
    if (prop.def.credits) {
      got.push(`${prop.def.credits} credits`);
    }
    this.log(`${hero.name} opens the ${name} and takes: ${got.join(', ') || 'nothing'}.`, 'good');
    this.give(hero, cards, at);
    if (prop.def.credits) {
      this.addCredits(prop.def.credits, at.x, at.y);
    }
    if (prop.trap) {
      const kind = prop.trap;
      prop.trap = null;
      this.trap(hero, kind, name, at);
    }
    return this.endTurn();
  }

  // --- Traps --------------------------------------------------------------------------------

  /** True when the hero carries the gear that finds and disarms traps.  It is the whole check for now. */
  hasTrapGear(hero: Actor): boolean {
    return hero.hand.some((card) => card.gear.effect.type === 'tool' && card.gear.effect.tool === 'traps');
  }

  /** A trap is met.  With the right gear the hero finds it and it does nothing.  Without, it goes off. */
  private trap(hero: Actor, kind: TrapKind, on: string, at: { x: number; y: number }): void {
    if (this.hasTrapGear(hero)) {
      this.events.push({ type: 'trap', kind, x: at.x, y: at.y, disarmed: true });
      this.log(`${hero.name} finds a trap on the ${on} and disarms it.`, 'good');
      return;
    }
    this.events.push({ type: 'trap', kind, x: at.x, y: at.y, disarmed: false });
    if (kind === 'damage') {
      hero.body = Math.max(0, hero.body - TRAP_DAMAGE);
      this.events.push({ type: 'effect-damage', actor: hero.id, effect: 'trap', amount: TRAP_DAMAGE, body: hero.body });
      this.log(`A trap on the ${on} goes off.  ${hero.name} takes ${TRAP_DAMAGE}.`, 'bad');
      if (hero.body === 0) {
        this.kill(hero);
      }
    } else if (kind === 'alert') {
      this.log(`A trap on the ${on} goes off.  An alarm howls.`, 'bad');
      this.raiseAlarm(hero.x, hero.y);
    } else {
      this.log(`A trap on the ${on} goes off.  The room folds away.`, 'bad');
      this.teleport(hero);
    }
  }

  /**
   * The alert trap.  Nathan: "nearby enemies head that way.  If there are none, some spawn in the
   * fog."  An enemy already in a fight, or asleep, does not come.
   */
  private raiseAlarm(x: number, y: number): void {
    const near = this.actors.filter(
      (a) => a.type === 'monster' && a.alive && Math.hypot(a.x - x, a.y - y) <= ALERT_RANGE + 0.5,
    );
    const comers = near.length > 0 ? near : this.spawnInFog();
    for (const monster of comers) {
      if (monster.mood === 'engaged' || monster.mood === 'asleep') {
        continue;
      }
      monster.goal = { x, y };
      this.setMood(monster, 'alerted');
    }
    this.log(comers.length === 1 ? 'Something is coming to look.' : 'Enemies are coming to look.', 'bad');
  }

  /** New enemies for an alarm nobody was near enough to hear.  They start on floor the crew has never seen. */
  private spawnInFog(): Actor[] {
    const want = this.level.alertSpawn;
    if (!want) {
      return [];
    }
    const { grid } = this;
    const open: number[] = [];
    const shade: number[] = [];
    for (let cell = 0; cell < grid.width * grid.height; cell += 1) {
      const cx = grid.xOf(cell);
      const cy = grid.yOf(cell);
      if (grid.tileAt(cx, cy) !== 'floor' || !grid.walkable(cx, cy) || this.actorAt(cx, cy)) {
        continue;
      }
      if (!this.seen[cell]) {
        open.push(cell);
      } else if (!this.visible[cell]) {
        shade.push(cell);
      }
    }
    // The fog first.  With no fog left on the map, somewhere out of the hero's sight.
    const pool = open.length > 0 ? open : shade;
    const out: Actor[] = [];
    for (let i = 0; i < want.count && pool.length > 0; i += 1) {
      const [cell] = pool.splice(Math.floor(this.rng.next() * pool.length), 1);
      out.push(this.addMonster(want.kind, grid.xOf(cell), grid.yOf(cell), undefined, want.tier));
    }
    return out;
  }

  /**
   * The teleport trap.  Nathan: it "sends the hero to a random spot on the map."  PROVISIONAL:
   * it breaks a fight off, the way he said a teleporter does.
   */
  private teleport(hero: Actor): void {
    const { grid } = this;
    const spots: number[] = [];
    for (let cell = 0; cell < grid.width * grid.height; cell += 1) {
      const cx = grid.xOf(cell);
      const cy = grid.yOf(cell);
      if (grid.tileAt(cx, cy) === 'floor' && grid.walkable(cx, cy) && !this.actorAt(cx, cy)) {
        spots.push(cell);
      }
    }
    if (spots.length === 0) {
      return;
    }
    const cell = this.rng.pick(spots);
    const from = { x: hero.x, y: hero.y };
    hero.x = grid.xOf(cell);
    hero.y = grid.yOf(cell);
    this.events.push({ type: 'teleport', actor: hero.id, fromX: from.x, fromY: from.y, toX: hero.x, toY: hero.y });
    for (const monster of this.actors) {
      if (monster.alive && monster.mood === 'engaged') {
        this.setMood(monster, 'searching');
      }
    }
    this.pickUp(hero);
  }

  // --- Credits and things on the floor --------------------------------------------------------

  private addCredits(amount: number, x: number, y: number): void {
    this.credits += amount;
    this.events.push({ type: 'credits', amount, total: this.credits, x, y });
  }

  pileAt(x: number, y: number): Pile | null {
    return this.piles.find((pile) => pile.x === x && pile.y === y) ?? null;
  }

  /** Puts cards on a floor cell.  They join the pile that is there, if one is. */
  private dropCards(x: number, y: number, cards: Card[], kind: Pile['kind']): void {
    if (cards.length === 0) {
      return;
    }
    let pile = this.pileAt(x, y);
    if (!pile) {
      pile = { id: this.nextPileId, x, y, cards: [], kind };
      this.nextPileId += 1;
      this.piles.push(pile);
    }
    if (kind === 'gear') {
      pile.kind = 'gear';
    }
    pile.cards.push(...cards);
    this.events.push({ type: 'pile', id: pile.id, x, y, count: pile.cards.length, kind: pile.kind });
  }

  /**
   * Hands cards to a hero.  Nathan: with a full inventory, what does not fit "stays on the
   * floor."  The rest goes down where the hero stands.
   */
  private give(hero: Actor, cards: Card[], from: { x: number; y: number }): void {
    const left: Card[] = [];
    for (const card of cards) {
      if (hero.hand.length < HAND_MAX) {
        hero.hand.push(card);
        this.events.push({ type: 'card-gained', actor: hero.id, card, x: from.x, y: from.y });
      } else {
        left.push(card);
      }
    }
    if (left.length > 0) {
      this.log(`No room for: ${left.map((card) => card.gear.name).join(', ')}.  It stays on the floor.`, 'system');
      this.dropCards(hero.x, hero.y, left, 'loose');
    }
  }

  /** Nathan: "Stepping over it picks it up."  The hero takes what fits from the pile underfoot. */
  private pickUp(hero: Actor): void {
    const pile = this.pileAt(hero.x, hero.y);
    if (!pile) {
      return;
    }
    const taken: Card[] = [];
    while (pile.cards.length > 0 && hero.hand.length < HAND_MAX) {
      const card = pile.cards.shift() as Card;
      hero.hand.push(card);
      taken.push(card);
      this.events.push({ type: 'card-gained', actor: hero.id, card, x: pile.x, y: pile.y });
    }
    if (taken.length > 0) {
      this.log(`${hero.name} picks up: ${taken.map((card) => card.gear.name).join(', ')}.`, 'good');
    }
    if (pile.cards.length > 0) {
      this.log(`No room for the rest: ${pile.cards.map((card) => card.gear.name).join(', ')}.  Press R to switch something out.`, 'system');
    } else {
      this.piles.splice(this.piles.indexOf(pile), 1);
    }
    this.events.push({ type: 'pile', id: pile.id, x: pile.x, y: pile.y, count: pile.cards.length, kind: pile.kind });
  }

  /** A key card in the hero's stack, if there is one. */
  private keyOf(hero: Actor): Card | null {
    return hero.hand.find((card) => card.gear.effect.type === 'key') ?? null;
  }

  /** A door opens.  When a hero opens it, a trap on it is met.  An enemy that opens it leaves the trap be. */
  private openDoor(door: Door, by: Actor | null = null): void {
    door.open = true;
    this.events.push({ type: 'door', door: door.id, open: true });
    this.log('The bulkhead door hisses open.', 'system');
    if (by && by.type === 'hero' && door.trap) {
      const kind = door.trap;
      door.trap = null;
      const cell = door.cells[Math.floor(door.cells.length / 2)];
      this.trap(by, kind, 'door', { x: this.grid.xOf(cell), y: this.grid.yOf(cell) });
    }
  }

  /** Pass the turn on purpose. */
  wait(hero: Actor): GameEvent[] {
    this.events = [];
    if (this.over || !hero.alive) {
      return [];
    }
    this.events.push({ type: 'wait', actor: hero.id });
    // Waiting does not give a hidden hero away.
    return this.endTurn(1, true);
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
    if (this.over || !hero.alive || !card || card.gear.effect.type !== 'attack' || card.gear.effect.reach <= 1 || this.notReady(hero, card)) {
      return [];
    }
    this.spend(hero, card);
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
    this.spend(hero, card);

    if (effect.type === 'attack') {
      this.strike(hero, target, card.gear.name, effect.dice, card, effect.reach > 1);
    } else if (effect.type === 'effect') {
      const who = target === hero ? hero.name : `the ${target.name}`;
      this.log(`${hero.name} uses the ${card.gear.name} on ${who}.`, 'good');
      this.applyEffect(target, effect.effect, effect.steps);
    } else if (effect.type === 'heal') {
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

  /**
   * What follows a hero's action.  `moves` is how many moves it cost: one, unless DIAGONAL_COST
   * says more.  In a fight the enemies answer, step by step.  Out of one, nobody answers: the
   * tick moves the enemies, and the hero's step only decides who has seen whom.
   */
  private endTurn(moves = 1, stoodStill = false): GameEvent[] {
    // A hero who died on this very action is a fresh clone, and stays unseen.
    if (!stoodStill && !this.fellThisTurn) {
      this.unhide(this.hero);
    }
    this.fellThisTurn = false;
    for (let i = 0; i < moves && !this.over; i += 1) {
      this.countStep();
      this.radiate();
      this.look();
      if (this.monstersLeft() === 0) {
        this.finish();
        break;
      }
      this.perceive(true);
      if (this.engaged) {
        this.hordeTurn();
        if (!this.over) {
          // The enemies moved.  One may have walked into view, or into sight of the hero.
          this.look();
          this.perceive(false);
        }
      }
      this.turn += 1;
      this.events.push({ type: 'turn', turn: this.turn });
    }
    this.fellThisTurn = false;
    return this.flush();
  }

  /**
   * Nathan, 2026-12-07: "At the end of the all clear add a \\ key to keep playing.  That will
   * allow for some additional testing."  The level stays cleared and the game goes on.  It does
   * not call "all clear" a second time.
   */
  keepPlaying(): GameEvent[] {
    this.events = [];
    if (this.over !== 'won') {
      return [];
    }
    this.over = null;
    this.freePlay = true;
    this.log('Playing on.  The level stays cleared.', 'system');
    return this.flush();
  }

  private finish(): void {
    if (this.over || this.freePlay) {
      return;
    }
    this.over = 'won';
    this.events.push({ type: 'over', result: 'won' });
    this.log('All clear.  Every enemy is down.', 'good');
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
        sight: this.grid.visibleFrom(hero.x, hero.y, (hero.hero as HeroDef).sight),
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
      this.discover(actor);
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

  /** The crew lays eyes on an enemy for the first time.  Its card joins the row. */
  private discover(actor: Actor): void {
    if (actor.discovered) {
      return;
    }
    const def = actor.monster as MonsterDef;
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

  // --- Noticed and engaged ------------------------------------------------------------------

  private setMood(monster: Actor, mood: Mood): void {
    if (monster.mood === mood) {
      return;
    }
    const before = this.markOf(monster);
    monster.mood = mood;
    monster.moodTicks = 0;
    monster.unseenTicks = 0;
    const after = this.markOf(monster);
    if (after !== before) {
      this.events.push({ type: 'mark', actor: monster.id, mark: after });
    }
  }

  /**
   * An enemy goes to "!".  Any other enemy that can see it go joins in: PLACEHOLDER, Claudia's
   * addition, so a patrol answers as a patrol.  `fresh` makes the "!" its move for this tick.
   */
  private alert(monster: Actor, fresh: boolean): void {
    if (!monster.alive || monster.mood === 'engaged') {
      return;
    }
    // An enemy the crew has not seen gives itself away.
    this.discover(monster);
    this.setMood(monster, 'engaged');
    monster.fresh = fresh;
    monster.spotted = true;
    for (const other of this.actors) {
      if (other.type === 'monster' && other.alive && other.mood !== 'engaged' && this.monsterSees(other, monster.x, monster.y)) {
        this.alert(other, true);
      }
    }
  }

  /**
   * True when the hero can step out of view of every enemy in `watchers` in one move.  Nathan:
   * "if they are 2 squares away from any shade, it's an immediate ! because we know they can't
   * get there."  This asks the same question of the board itself: is there a cell one step away
   * that none of them can see.  PROVISIONAL reading, Claudia's.
   */
  private canSlipAway(hero: Actor, watchers: Actor[]): boolean {
    for (const [dx, dy] of this.eightWay ? STEPS_8 : STEPS_4) {
      const x = hero.x + dx;
      const y = hero.y + dy;
      if (!this.grid.walkable(x, y) || this.actorAt(x, y)) {
        continue;
      }
      if (watchers.every((monster) => !this.monsterSees(monster, x, y))) {
        return true;
      }
    }
    return false;
  }

  /**
   * Who has seen the hero.  Nathan: "You step into view, the enemies go ?, you back up."  "You
   * got 1 turn to back up ... Get into the shadows next turn or you are engaged."  `heroActed`
   * is true when the hero has just taken a turn: that turn was the one to back up with.
   */
  private perceive(heroActed: boolean): void {
    const hero = this.hero;
    if (this.over || !hero.alive) {
      return;
    }
    const monsters = this.actors.filter((a) => a.type === 'monster' && a.alive);
    const watchers = hero.hidden ? [] : monsters.filter((monster) => this.monsterSees(monster, hero.x, hero.y));
    const cornered = watchers.length > 0 && !this.canSlipAway(hero, watchers);
    for (const monster of monsters) {
      const sees = watchers.includes(monster);
      if (monster.mood === 'engaged') {
        continue;
      }
      if (monster.mood === 'noticed') {
        if (!sees) {
          // The hero got out of view in time.  It goes back to what it was doing.
          this.setMood(monster, this.atRest(monster) ? 'calm' : 'returning');
          this.log(`The ${monster.name} loses sight of ${hero.name}.`, 'info');
        } else if (heroActed || monster.moodTicks >= NOTICE_TICKS) {
          this.log(`The ${monster.name} has ${hero.name}!`, 'bad');
          this.alert(monster, true);
        }
        continue;
      }
      if (!sees) {
        continue;
      }
      if (cornered) {
        this.log(`The ${monster.name} spots ${hero.name} in the open!`, 'bad');
        this.alert(monster, true);
      } else {
        this.setMood(monster, 'noticed');
        this.log(`The ${monster.name} notices something.  One move to get out of its sight.`, 'info');
      }
    }
  }

  // --- Active effects -----------------------------------------------------------------------

  hasEffect(actor: Actor, kind: EffectDef['kind']): boolean {
    return actor.effects.some((effect) => effect.def.kind === kind);
  }

  /**
   * Puts an active effect on someone for a number of the player's steps.  Null steps is an effect
   * with no timer.  The same effect twice does not stack: the longer count stands.
   */
  applyEffect(target: Actor, effectId: string, steps: number | null): void {
    const def = EFFECTS[effectId];
    if (!def) {
      throw new Error(`No effect called "${effectId}"`);
    }
    if (!target.alive) {
      return;
    }
    if (this.mindless(target, effectId)) {
      // However it got here (a card, a trap, a cloud), there is no mind for it to work on.
      this.log(`The ${def.name} does nothing to the ${target.name}.  It has no mind.`, 'system');
      return;
    }
    const held = target.effects.find((effect) => effect.def === def);
    if (held) {
      if (held.stepsLeft !== null && (steps === null || steps > held.stepsLeft)) {
        held.stepsLeft = steps;
      }
      held.fresh = true;
      if (held.stepsLeft !== null) {
        this.events.push({ type: 'effect-steps', actor: target.id, uid: held.uid, stepsLeft: held.stepsLeft });
      }
      return;
    }
    const effect: ActiveEffect = { uid: this.nextCardUid, def, stepsLeft: steps, fresh: true };
    this.nextCardUid += 1;
    target.effects.push(effect);
    this.events.push({ type: 'effect-on', actor: target.id, uid: effect.uid, effect: def.id, stepsLeft: steps });
    if (def.kind === 'sleep' && target.type === 'monster') {
      // Nathan: "Sleep ends it (if only one)."  A sleeping enemy is not seeking anybody.
      target.fresh = false;
      this.setMood(target, 'asleep');
      this.log(`The ${target.name} falls asleep.`, 'good');
    }
  }

  private removeEffect(target: Actor, effect: ActiveEffect): void {
    const at = target.effects.indexOf(effect);
    if (at < 0) {
      return;
    }
    target.effects.splice(at, 1);
    this.events.push({ type: 'effect-off', actor: target.id, uid: effect.uid, effect: effect.def.id });
    if (effect.def.kind === 'sleep' && target.type === 'monster' && target.alive && target.mood === 'asleep') {
      // It wakes and looks around.  If the hero is still in its sight, it notices all over again.
      this.setMood(target, 'searching');
      this.log(`The ${target.name} wakes up.`, 'info');
      // One that wakes in sight of a fight joins it.
      if (this.actors.some((other) => other.alive && other.mood === 'engaged' && this.monsterSees(target, other.x, other.y))) {
        this.alert(target, true);
      }
    }
  }

  /** The effects answer one step by the player: one that hurts goes off, and every timer runs down. */
  private stepEffects(): void {
    for (const actor of this.actors) {
      for (const effect of [...actor.effects]) {
        if (!actor.alive) {
          break;
        }
        if (effect.fresh) {
          effect.fresh = false;
          continue;
        }
        if (effect.def.kind === 'burn') {
          actor.body = Math.max(0, actor.body - effect.def.amount);
          this.events.push({ type: 'effect-damage', actor: actor.id, effect: effect.def.id, amount: effect.def.amount, body: actor.body });
          const who = actor.type === 'hero' ? actor.name : `The ${actor.name}`;
          this.log(`${who} takes ${effect.def.amount} from ${effect.def.name}.`, actor.type === 'hero' ? 'bad' : 'hit');
          if (actor.body === 0) {
            this.kill(actor);
            break;
          }
        }
        if (effect.stepsLeft !== null) {
          effect.stepsLeft -= 1;
          if (effect.stepsLeft <= 0) {
            this.removeEffect(actor, effect);
          } else {
            this.events.push({ type: 'effect-steps', actor: actor.id, uid: effect.uid, stepsLeft: effect.stepsLeft });
          }
        }
      }
    }
  }

  /** True when a calm monster has nowhere to walk back to: it has a route, or it is on its spot. */
  private atRest(monster: Actor): boolean {
    return monster.route !== null || (monster.x === monster.home.x && monster.y === monster.home.y);
  }

  /** What an enemy that is not in the fight does with one tick. */
  private idle(monster: Actor): void {
    monster.moodTicks += 1;
    switch (monster.mood) {
      case 'asleep':
        return;
      case 'alerted': {
        const goal = monster.goal;
        const before = monster.x * 1000 + monster.y;
        if (goal && !this.adjacent(monster.x, monster.y, goal.x, goal.y) && !(monster.x === goal.x && monster.y === goal.y)) {
          this.walk(monster, goal.x, goal.y);
        }
        if (monster.x * 1000 + monster.y === before) {
          // It is there, or it cannot get any nearer.  It looks around, then heads back.
          monster.goal = null;
          this.setMood(monster, 'searching');
        }
        return;
      }
      case 'noticed':
        // Nathan: "Patrols stop once they see the player."
        return;
      case 'searching':
        if (monster.moodTicks >= SEARCH_TICKS) {
          this.setMood(monster, this.atRest(monster) ? 'calm' : 'returning');
        }
        return;
      case 'returning': {
        this.walk(monster, monster.home.x, monster.home.y);
        if (monster.x === monster.home.x && monster.y === monster.home.y) {
          this.setMood(monster, 'calm');
        }
        return;
      }
      case 'calm': {
        if (!monster.route || monster.moodTicks % PATROL_TICKS_PER_STEP !== 0) {
          return;
        }
        let point = monster.route[monster.leg];
        if (monster.x === point.x && monster.y === point.y) {
          monster.leg = (monster.leg + 1) % monster.route.length;
          point = monster.route[monster.leg];
        }
        this.walk(monster, point.x, point.y);
        return;
      }
      default:
        return;
    }
  }

  /** One step of the shortest walk to a cell.  When someone stands in the way, it waits. */
  private walk(monster: Actor, x: number, y: number): void {
    if (monster.x === x && monster.y === y) {
      return;
    }
    const goal = (cx: number, cy: number): boolean => cx === x && cy === y;
    const next = this.search(monster, goal, true) ?? this.search(monster, goal, false);
    if (next) {
      this.advance(monster, next);
    }
  }

  /**
   * Nathan: "Once spotted, enemies who have a mind of 2 or more can open them."  So a Trooper
   * that has been in a fight with the hero opens doors, and a Toaster Drone (Mind 0) never does.  Nobody opens a
   * locked one.
   */
  private opensDoors(monster: Actor): boolean {
    return monster.spotted && (monster.monster as MonsterDef).mind >= 2;
  }

  private canPass(monster: Actor, x: number, y: number): boolean {
    if (this.grid.walkable(x, y)) {
      return true;
    }
    const door = this.grid.inside(x, y) ? this.grid.doorOn(x, y) : null;
    return Boolean(door && !door.open && !door.locked && this.opensDoors(monster));
  }

  /** A monster takes the step it picked.  When that step is a closed door, opening it is the move. */
  private advance(monster: Actor, next: { x: number; y: number }): void {
    const door = this.grid.doorOn(next.x, next.y);
    if (door && !door.open) {
      this.openDoor(door);
      this.log(`The ${monster.name} opens the door.`, 'bad');
      return;
    }
    this.events.push({ type: 'move', actor: monster.id, fromX: monster.x, fromY: monster.y, toX: next.x, toY: next.y });
    monster.x = next.x;
    monster.y = next.y;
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

  /**
   * One step of a fight.  Every engaged enemy takes one action: attack if it can, otherwise
   * close in.  The rest spend it as a tick: a patrol that has not joined walks on.
   */
  private hordeTurn(): void {
    for (const monster of this.actors) {
      if (this.over) {
        return;
      }
      if (monster.type !== 'monster' || !monster.alive) {
        continue;
      }
      if (monster.fresh) {
        // Going to "!" was its move.
        monster.fresh = false;
        continue;
      }
      if (monster.mood !== 'engaged') {
        this.idle(monster);
        continue;
      }
      const def = monster.monster as MonsterDef;
      const target = this.nearestHero(monster);
      if (!target) {
        return;
      }
      // Nathan: "shutting a door and they are unable to reach you means they lose engagement.
      // I think out of LOS for 10 ticks can reset engagement."  In a fight each of the hero's
      // moves is a tick.  PROVISIONAL: the line is a clear line at any distance, so running in
      // the open never shakes anyone, and the enemy that gives up searches and walks back.
      if (this.grid.sees(monster.x, monster.y, target.x, target.y)) {
        monster.unseenTicks = 0;
      } else {
        monster.unseenTicks += 1;
        if (monster.unseenTicks >= LOSE_TICKS) {
          this.log(`The ${monster.name} loses track of ${target.name}.`, 'system');
          this.setMood(monster, 'searching');
          continue;
        }
      }
      if (this.inReach(monster.x, monster.y, target.x, target.y, def.reach)) {
        this.strike(monster, target, def.attackName, def.attackDice, null, def.reach > 1);
        continue;
      }
      const next = this.stepToward(monster, target, def.reach);
      if (next) {
        this.advance(monster, next);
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
    const goal = (x: number, y: number): boolean => this.inReach(x, y, target.x, target.y, reach);
    return this.search(monster, goal, true) ?? this.search(monster, goal, false);
  }

  private search(monster: Actor, goal: (x: number, y: number) => boolean, aroundActors: boolean): { x: number; y: number } | null {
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
      if (cell !== start && goal(cx, cy)) {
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
        if (!this.canPass(monster, nx, ny)) {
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
    const shield = target.effects.reduce((sum, effect) => sum + (effect.def.kind === 'shield' ? effect.def.amount : 0), 0);
    const defendDice = (target.hero ? target.hero.defendDice : (target.monster as MonsterDef).defendDice) + shield;
    const blockOn = target.hero ? target.hero.blockOn : (target.monster as MonsterDef).blockOn;
    // The defender only rolls when there is something to block.
    const defendRolls = hits > 0 ? this.roll(defendDice) : [];
    const blocks = Math.min(hits, defendRolls.filter((n) => n >= blockOn).length);
    const damage = hits - blocks;
    target.body = Math.max(0, target.body - damage);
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

    if (!killed && target.type === 'monster') {
      // A hit wakes a sleeper.  PLACEHOLDER, Claudia's pick.
      const sleep = target.effects.find((effect) => effect.def.kind === 'sleep');
      if (sleep) {
        this.removeEffect(target, sleep);
      }
      // Being attacked is being engaged.  It answers on this same step.
      this.alert(target, false);
    }

    if (killed) {
      this.kill(target);
    }
  }

  /** Someone drops. */
  private kill(target: Actor): void {
    target.alive = false;
    for (const effect of [...target.effects]) {
      this.removeEffect(target, effect);
    }
    if (target.type === 'monster') {
      this.addCredits((target.monster as MonsterDef).credits, target.x, target.y);
      // One that drops in plain sight of another starts the fight with the other.
      for (const other of this.actors) {
        if (other.type === 'monster' && other.alive && other.mood !== 'engaged' && this.monsterSees(other, target.x, target.y)) {
          this.alert(other, true);
        }
      }
    }
    const kind = target.monster ? target.monster.id : null;
    this.events.push({ type: 'death', actor: target.id, kind, count: kind ? this.kindCount(kind) : 0 });
    const t = target.type === 'hero' ? target.name : `The ${target.name}`;
    this.log(`${t} is down.`, 'death');
    if (target.type === 'hero') {
      this.fall(target);
    }
  }

  // --- Death and the clone ------------------------------------------------------------------

  /**
   * A hero has died.  Nathan: "A skeleton spawns in your place", "It leaves a gear pile", "The
   * skeleton is hostile", and it "doesn't hold any of your gear, it'll be on the ground."  The
   * clone keeps credits and base gear.  There is no base yet, so it steps out of the tube
   * station in the room.  The game does not end.
   */
  private fall(hero: Actor): void {
    this.deaths += 1;
    const at = { x: hero.x, y: hero.y };
    const dropped = hero.hand.filter((card) => !card.base);
    hero.hand = hero.hand.filter((card) => card.base);
    for (const card of dropped) {
      this.events.push({ type: 'card-lost', actor: hero.id, card: card.uid });
    }
    // One pile for this death.  Gear picked up from an older pile is in it with the rest.
    this.dropCards(at.x, at.y, dropped, 'gear');
    if (dropped.length > 0) {
      this.log(`${hero.name}'s gear is on the floor: ${dropped.map((card) => card.gear.name).join(', ')}.`, 'bad');
    }

    // The fight is over for everyone who was in it.  They look around and go back.
    for (const monster of this.actors) {
      if (monster.type === 'monster' && monster.alive && (monster.mood === 'engaged' || monster.mood === 'noticed')) {
        monster.fresh = false;
        this.setMood(monster, 'searching');
      }
    }

    // The body gets up.  It stands where the hero fell, on the pile.  Nathan: "Each death should
    // spawn a new skeleton (so 2 deaths means 2 of them).  We'll set a max right now default 2
    // player skeletons."  Past the cap a death leaves the pile and no skeleton.
    if (this.corpsesUp() < MAX_PLAYER_SKELETONS) {
      this.addMonster(CORPSE_KIND, at.x, at.y, undefined, this.level.corpseTier).corpse = true;
    }

    // The clone.  Full body, base gear ready, at the tube.
    const start = this.cloneSpot();
    hero.x = start.x;
    hero.y = start.y;
    hero.body = hero.maxBody;
    hero.alive = true;
    for (const card of hero.hand) {
      card.wait = 0;
      this.events.push({ type: 'card-charge', actor: hero.id, card: card.uid, wait: 0, usesLeft: card.usesLeft });
    }
    this.events.push({ type: 'respawn', actor: hero.id, x: hero.x, y: hero.y, body: hero.body, deaths: this.deaths });
    this.log(`A new ${hero.name} steps out of the tube.`, 'system');
    this.hide(hero);
    this.fellThisTurn = true;

  }

  /** Fresh out of the tube: nobody sees the hero until they do something other than wait. */
  private hide(hero: Actor): void {
    if (hero.hidden) {
      return;
    }
    hero.hidden = true;
    this.events.push({ type: 'hidden', actor: hero.id, on: true });
    this.log(`Nobody has seen ${hero.name} yet.  The first move ends that.  Waiting does not.`, 'system');
  }

  private unhide(hero: Actor): void {
    if (!hero.hidden) {
      return;
    }
    hero.hidden = false;
    this.events.push({ type: 'hidden', actor: hero.id, on: false });
  }

  /** How many skeletons of dead heroes are still walking. */
  corpsesUp(): number {
    return this.actors.filter((a) => a.alive && a.corpse).length;
  }

  /** Where a clone appears: the level's start, or the open cell nearest to it. */
  private cloneSpot(): { x: number; y: number } {
    const { grid } = this;
    const start = this.level.heroStart;
    let best = start;
    let bestDistance = Infinity;
    for (let cell = 0; cell < grid.width * grid.height; cell += 1) {
      const cx = grid.xOf(cell);
      const cy = grid.yOf(cell);
      if (grid.tileAt(cx, cy) !== 'floor' || !grid.walkable(cx, cy) || this.actorAt(cx, cy)) {
        continue;
      }
      const distance = Math.hypot(cx - start.x, cy - start.y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = { x: cx, y: cy };
      }
    }
    return best;
  }

  /** The pile under the hero, when it still holds something. */
  pileUnder(hero: Actor): Pile | null {
    const pile = this.pileAt(hero.x, hero.y);
    return pile && pile.cards.length > 0 ? pile : null;
  }

  /**
   * Nathan: "If a full inventory, you can press R to switch stuff out."  One card from the stack
   * goes onto the pile underfoot and one card from the pile comes up.  Base gear stays put.
   * PROVISIONAL: a switch is a turn.
   */
  switchOut(hero: Actor, handUid: number, pileUid: number): GameEvent[] {
    this.events = [];
    const pile = this.pileUnder(hero);
    const mine = hero.hand.find((card) => card.uid === handUid);
    const theirs = pile?.cards.find((card) => card.uid === pileUid);
    if (this.over || !pile || !mine || !theirs) {
      return [];
    }
    if (mine.base) {
      this.log(`The ${mine.gear.name} is base gear.  It stays with ${hero.name}.`, 'system');
      return this.flush();
    }
    pile.cards.splice(pile.cards.indexOf(theirs), 1, mine);
    hero.hand.splice(hero.hand.indexOf(mine), 1);
    hero.hand.push(theirs);
    this.events.push({ type: 'card-lost', actor: hero.id, card: mine.uid });
    this.events.push({ type: 'card-gained', actor: hero.id, card: theirs, x: pile.x, y: pile.y });
    this.events.push({ type: 'pile', id: pile.id, x: pile.x, y: pile.y, count: pile.cards.length, kind: pile.kind });
    this.log(`${hero.name} leaves the ${mine.gear.name} and takes the ${theirs.gear.name}.`, 'good');
    return this.endTurn();
  }

  private roll(count: number): number[] {
    const out: number[] = [];
    for (let i = 0; i < count; i += 1) {
      out.push(this.rng.die());
    }
    return out;
  }

  /**
   * Pays for one use of a card.  Gear costs nothing.  A card on uses loses one, and leaves the
   * stack at none.  A card on a recharge starts its count.
   */
  private spend(hero: Actor, card: Card): void {
    const { charge } = card.gear;
    let kept = true;
    if (charge.type === 'uses') {
      card.usesLeft = (card.usesLeft ?? charge.uses) - 1;
      kept = card.usesLeft > 0;
      if (!kept) {
        hero.hand.splice(hero.hand.indexOf(card), 1);
      }
    } else if (charge.type === 'recharge') {
      card.wait = charge.steps;
      this.spentNow = card.uid;
    }
    this.events.push({ type: 'card-used', actor: hero.id, card: card.uid, kept });
    if (kept && charge.type !== 'none') {
      this.events.push({ type: 'card-charge', actor: hero.id, card: card.uid, wait: card.wait, usesLeft: card.usesLeft });
    }
  }

  /**
   * One step by the player.  Nathan: "recharges and effects are still based on the player's
   * movement."  A recharge counts these, in a fight and out of one.  PROVISIONAL: every turn the
   * hero takes is a step, so a step, a wait, a bump and a card all count.  The use that started
   * a recharge does not count toward it.
   */
  /** The props that heal, and the cells touching each one. */
  fountains(): { prop: Prop; cells: { x: number; y: number }[] }[] {
    const out: { prop: Prop; cells: { x: number; y: number }[] }[] = [];
    for (const prop of this.grid.props) {
      if (!prop.def.heals) {
        continue;
      }
      const own = new Set(prop.cells);
      const seen = new Set<number>();
      const cells: { x: number; y: number }[] = [];
      for (const cell of prop.cells) {
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const x = this.grid.xOf(cell) + dx;
            const y = this.grid.yOf(cell) + dy;
            if (!this.grid.inside(x, y) || this.grid.tileAt(x, y) !== 'floor') {
              continue;
            }
            const index = this.grid.index(x, y);
            if (!own.has(index) && !seen.has(index)) {
              seen.add(index);
              cells.push({ x, y });
            }
          }
        }
      }
      out.push({ prop, cells });
    }
    return out;
  }

  /**
   * Healing fountains.  Nathan: "Something that radiates healing each round."  On each step the
   * player takes, everyone standing next to a fountain gets Body back, up to their full Body.
   * Like any effect it counts the player's steps and never the clock.  PROVISIONAL, picked for
   * him and not by him: it heals 1, it heals enemies too, and it never runs dry.
   */
  private radiate(): void {
    for (const { prop, cells } of this.fountains()) {
      for (const cell of cells) {
        const actor = this.actorAt(cell.x, cell.y);
        if (!actor || actor.body >= actor.maxBody) {
          continue;
        }
        const amount = Math.min(prop.def.heals as number, actor.maxBody - actor.body);
        actor.body += amount;
        this.events.push({ type: 'fountain', target: actor.id, prop: prop.id, amount, body: actor.body });
        if (actor.type === 'hero' || this.visible[this.grid.index(actor.x, actor.y)]) {
          const who = actor.type === 'hero' ? actor.name : `The ${actor.name}`;
          this.log(`${who} gets ${amount} body back from the ${prop.def.name ?? 'fountain'}.`, actor.type === 'hero' ? 'good' : 'info');
        }
      }
    }
  }

  private countStep(): void {
    this.steps += 1;
    for (const hero of this.heroes) {
      for (const card of hero.hand) {
        if (card.wait > 0 && card.uid !== this.spentNow) {
          card.wait -= 1;
          this.events.push({ type: 'card-charge', actor: hero.id, card: card.uid, wait: card.wait, usesLeft: card.usesLeft });
          if (card.wait === 0) {
            this.log(`The ${card.gear.name} is ready again.`, 'good');
          }
        }
      }
    }
    this.spentNow = -1;
    this.stepEffects();
  }

  private makeCard(gearId: string, base = false): Card {
    const gear = GEAR[gearId];
    if (!gear) {
      throw new Error(`No gear called "${gearId}"`);
    }
    const card: Card = { uid: this.nextCardUid, gear, usesLeft: gear.charge.type === 'uses' ? gear.charge.uses : null, wait: 0, base };
    this.nextCardUid += 1;
    return card;
  }

  private log(text: string, tone: Tone): void {
    this.events.push({ type: 'log', text, tone });
  }

  private flush(): GameEvent[] {
    const engaged = !this.over && this.engaged;
    if (engaged !== this.engagedTold) {
      this.engagedTold = engaged;
      this.events.push({ type: 'engaged', on: engaged });
      this.log(engaged ? 'Engaged.  The fight goes step by step.' : 'No longer engaged.', engaged ? 'bad' : 'good');
    }
    const out = this.events;
    this.events = [];
    return out;
  }
}

function plural(count: number, word: string): string {
  return count === 1 ? `1 ${word}` : `${count === 0 ? 'no' : count} ${word}s`;
}
