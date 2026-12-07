/*
 * The shapes of the game's data.
 *
 * Heroes, monsters, gear, and levels are plain data.  The rules in src/game/ read
 * these tables and never name a specific hero, monster, or item, so adding more
 * of anything is adding rows.
 */

/** Which side an actor fights for.  Actors on different sides are hostile. */
export type Side = 'crew' | 'horde';

/** What a gear card does when it is used on a target. */
export type GearEffect =
  | {
      type: 'attack';
      /** Attack dice rolled. */
      dice: number;
      /** How far it reaches, in cells.  1 is melee. */
      reach: number;
    }
  | {
      type: 'heal';
      /** Body points restored. */
      amount: number;
      /** How far it reaches, in cells.  1 covers the user and anyone next to them. */
      reach: number;
    }
  | {
      /** Puts an active effect on the target. */
      type: 'effect';
      /** Id of the effect in src/data/effects.ts. */
      effect: string;
      /** How many of the player's steps it lasts. */
      steps: number;
      /** Who it can be used on. */
      on: 'self' | 'enemy';
      /** How far it reaches, in cells.  0 for one used on the user. */
      reach: number;
    }
  | {
      /**
       * A key.  It is not used on a target: pressing the interact key at a locked door spends it.
       * `reach` is unused and stays 0.
       */
      type: 'key';
      reach: number;
    }
  | {
      /**
       * A tool.  It works while the hero has it.  'traps' finds and disarms a trap on anything
       * the hero opens.  Nathan: "anyone can search, and only the right gear will work."
       */
      type: 'tool';
      tool: 'traps';
      reach: number;
    };

/**
 * An active effect.  It is a card that stacks near whoever it is on.
 *   'shield'  `amount` more Defend dice.
 *   'sleep'   A monster does nothing and sees nothing.
 *   'burn'    `amount` damage on every step the player takes.
 */
export interface EffectDef {
  id: string;
  name: string;
  art: string;
  kind: 'shield' | 'sleep' | 'burn';
  /**
   * True for an effect that works on the mind.  Nathan, 2026-12-07: "the toaster drone has a mind of 0."
   * His rule: an effect on the mind does nothing to anything with Mind 0.
   */
  mental?: boolean;
  amount: number;
  text: string;
  flavor: string;
}

/**
 * How a card is paid for.  Nathan, 2026-12-07: "Gear is perm, everything else charge."  "We'll
 * use both recharge and use.  The healing serum is already a use."
 *   'none'      Gear.  It is permanent and can be used on any turn.
 *   'uses'      It can be used this many times, then it leaves the stack.
 *   'recharge'  After a use it comes back once the player has taken this many steps.
 */
export type Charge = { type: 'none' } | { type: 'uses'; uses: number } | { type: 'recharge'; steps: number };

export interface GearDef {
  id: string;
  name: string;
  /**
   * 'gear' is permanent.  'trigger' is everything else: an ability, a power, a serum.  Nathan:
   * "All should be trigger, or temp.  Unlike gear, which simply takes effect when you have it."
   */
  kind: 'gear' | 'trigger';
  /** Key of the picture in src/generated/. */
  art: string;
  effect: GearEffect;
  charge: Charge;
  /**
   * The Mind or Body level a hero needs to use it.  Nathan: "some things need the right level.
   * Increased mind or increased body."  No card in the test room sets one yet.
   */
  needs?: { mind?: number; body?: number };
  /** Rules text shown on the card. */
  text: string;
  /**
   * A few words for the small card in the hand, where the full text is too small to read.
   * The full text shows on the opened card.  Left out, the first sentence of `text` is used.
   */
  short?: string;
  /** Flavor line shown on the big card. */
  flavor: string;
}

export interface HeroDef {
  id: string;
  name: string;
  /** Short name for the message log. */
  short: string;
  role: string;
  head: string;
  art: string;
  body: number;
  /**
   * Mind points.  Nathan kept them on 2026-12-06: "keep the mind point.  we need it."
   * The hero's card shows them.  No rule in the web test uses them yet.
   */
  mind: number;
  /** Attack dice rolled with no melee gear in the stack. */
  unarmedDice: number;
  defendDice: number;
  /** A defend die blocks on this number or higher. */
  blockOn: number;
  /**
   * How far the hero sees, in cells.  Nathan, 2026-12-07: "we need to give each hero a sight
   * range.  A bonus for scout types.  And for goggles or similar gear."  The number is a PLACEHOLDER.
   */
  sight: number;
  /** Gear ids the hero starts with, nearest the hero first. */
  startGear: string[];
  /**
   * The base gear: what a clone still has after a death.  Every id here is also in `startGear`.
   * PLACEHOLDER list, Claudia's pick (WO-002, step 6).
   */
  baseGear: string[];
  flavor: string;
}

/** A toughness tag.  See tiers.ts. */
export type TierId = 'fresh' | 'green' | 'standard' | 'seasoned' | 'hardened' | 'ancient';

/** What a toughness tag does to a monster's numbers.  Each number is added, and `credits` multiplies. */
export interface TierDef {
  id: TierId;
  /** The word that goes in front of the monster's name.  Empty for 'standard'. */
  name: string;
  /** 1 is the weakest. */
  rank: number;
  body: number;
  attackDice: number;
  defendDice: number;
  sight: number;
  credits: number;
}

export interface MonsterDef {
  /** The kind.  A monster with a toughness tag has the tag after an "@", such as "skeleton@fresh". */
  id: string;
  name: string;
  /** The toughness tag on it, when it has one. */
  tier?: TierId;
  family: string;
  head: string;
  art: string;
  body: number;
  attackName: string;
  attackDice: number;
  /** How far its attack reaches, in cells.  1 is melee. */
  reach: number;
  defendDice: number;
  /** A defend die blocks on this number or higher. */
  blockOn: number;
  /**
   * Mind.  Set by Nathan, 2026-12-07: drones are 0, beasts are 1 unless they are psion based, and
   * most non-psions are 2.  "Once spotted, enemies who have a mind of 2 or more can open" doors.
   */
  mind: number;
  /** Credits the hero gets for killing it.  Nathan: "They don't pick it up, they just get it."  PLACEHOLDER. */
  credits: number;
  /** How far it sees, in cells.  A hero inside this range and in its line of sight is noticed.  PLACEHOLDER. */
  sight: number;
  flavor: string;
}

/** One enemy on a level.  With a `patrol`, it walks from point to point and around again. */
export interface MonsterSpawn {
  kind: string;
  x: number;
  y: number;
  /** The points of its route, in order.  After the last it heads for the first again. */
  patrol?: { x: number; y: number }[];
  /** A toughness tag.  Left out, the monster is 'standard'. */
  tier?: TierId;
}

/**
 * A piece of furniture or dressing that sits on floor cells.  Whether it stops a line of sight
 * and a shot comes from its height, which is set for each kind of piece in props.ts.
 */
export interface PropDef {
  art: string;
  /** Left cell and bottom cell of its footprint. */
  x: number;
  y: number;
  /** Footprint in cells. */
  w: number;
  h: number;
  /** Width on screen, in cells.  Defaults to the footprint width. */
  drawW?: number;
  blocksMove: boolean;
  /**
   * Gear ids inside it.  A piece with loot or credits is a container.  It opens once, with the
   * interact key only.  Nathan: "I'm fine with making them exclusive to R."
   */
  loot?: string[];
  /** Credits inside it. */
  credits?: number;
  /** A locked container does not open without a key. */
  locked?: boolean;
  /** A trapped container opens and the trap goes off. */
  trap?: TrapKind;
  /**
   * A healing fountain.  Nathan, 2026-12-07: "Something that radiates healing each round ...
   * a 9 square aura around it (immediately around it)."  Everyone in the cells touching the prop
   * gets this much Body back on each step the player takes.  The amount and who it heals are
   * PROVISIONAL.
   */
  heals?: number;
  /** Name used in the message log. */
  name?: string;
}

/** A flat picture laid on a wall cell or on the floor.  It blocks nothing. */
export interface DecalDef {
  art: string;
  /** Center, in cells.  Fractions are fine. */
  x: number;
  y: number;
  /** Width on screen, in cells. */
  w: number;
  /** Quarter turns clockwise. */
  turns?: number;
  alpha?: number;
}

/** A light fixture.  It flickers and crackles now and then, and throws a pool of light. */
export interface LightDef {
  /**
   * The fixture's picture, if it has one.  Wall fixtures need top-down art, so for now the
   * lights are overhead tubes with no picture: only their pool shows.
   */
  art?: string;
  /** Where the fixture is, in cells.  Its crackle comes from here. */
  x: number;
  y: number;
  /** Width of the fixture's picture on screen, in cells. */
  w?: number;
  /** Center of the pool it throws, in cells, and the pool's size. */
  poolX: number;
  poolY: number;
  poolW: number;
  poolH: number;
}

/** A stretch of wall base the rat runs along, in cells. */
export interface RatRunDef {
  y: number;
  x0: number;
  x1: number;
}

/** What is special about one door.  `x` and `y` name any one of its cells. */
export interface DoorDef {
  x: number;
  y: number;
  /** A locked door needs a key.  Nathan: "doors can be locked and trapped like chests." */
  locked?: boolean;
  /** The trap on it, if any.  It goes off when the door is opened. */
  trap?: TrapKind;
}

/**
 * The three kinds of trap.  Set by Nathan, 2026-12-07.
 *   'damage'    It hurts the hero.
 *   'alert'     Nearby enemies head that way.  If there are none, some spawn in the fog.
 *   'teleport'  It sends the hero to a random spot on the map.
 */
export type TrapKind = 'damage' | 'alert' | 'teleport';

export interface LevelDef {
  id: string;
  name: string;
  /**
   * The map, one string per row.
   *   '#' wall    '.' floor    'D' door (touching door cells make one door)    ' ' nothing
   */
  map: string[];
  heroStart: { x: number; y: number };
  monsters: MonsterSpawn[];
  /**
   * Quick items on the floor.  Nathan: "Quick items that don't need opening a chest."  Stepping
   * on one picks it up.
   */
  items?: { gear: string; x: number; y: number }[];
  /** What an alert trap brings when no enemy is near enough to come.  PLACEHOLDER. */
  alertSpawn?: { kind: string; count: number; tier?: TierId };
  /**
   * How tough the skeleton of a dead hero is on this level.  Nathan: a first floor "could be a
   * fresh skeleton, so very weak (we'll assume the older they are the tougher they are)."
   */
  corpseTier?: TierId;
  /** Doors that are locked or trapped.  A door not listed is neither. */
  doors?: DoorDef[];
  props: PropDef[];
  decals: DecalDef[];
  lights: LightDef[];
  ratRuns: RatRunDef[];
}
