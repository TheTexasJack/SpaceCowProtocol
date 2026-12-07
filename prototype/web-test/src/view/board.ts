import * as Phaser from 'phaser';
import type { LightDef } from '../data/types';
import type { Door } from '../game/grid';
import type { Actor, Mark, World } from '../game/world';
import { RAT_FRAME } from './art';
import type { Sound } from './audio';
import { BOARD, CELL, COLOR, CSS, FONT_DISPLAY, KIT_SCALE, STEP_MS } from './theme';

/*
 * The board: the room kit, the door and its lamps, furniture, lights, the rat,
 * fog of war, and one head token for every actor in view.
 *
 * Heroes and creatures do not animate.  A token is a head icon that slides from
 * cell to cell.  Lights, lamps, and the rat are the things that move by themselves.
 */

/** Wall frame thickness in the sliced kit, in kit pixels.  Matches FRAME in tools/slice-art.mjs. */
const FRAME = { n: 45, s: 45, w: 51, e: 56 };
/** Where the floor's corner sits inside each corner piece, in kit pixels. */
const CORNER_ANCHOR = {
  'corner-nw': { x: 64, y: 56 },
  'corner-ne': { x: 34, y: 56 },
  'corner-sw': { x: 64, y: 34 },
  'corner-se': { x: 34, y: 34 },
};

/** Measurements of the bulkhead strip in its source file, door-bulkhead.png. */
const DOOR_ART = {
  /** Width of the whole strip, and of the hatch housing in its middle. */
  stripW: 2072,
  housingW: 862,
  /** Lamp centers, measured left from the door's center.  Red is the outer lamp. */
  redLeft: 640,
  blueLeft: 545,
  lampSize: 84,
};

interface Token {
  actor: Actor;
  /** The cell the token stands on, on screen.  The rules can be a step ahead of the screen. */
  cx: number;
  cy: number;
  root: Phaser.GameObjects.Container;
  head: Phaser.GameObjects.Image;
  pips: Phaser.GameObjects.Graphics;
  /** The "?" or "!" over an enemy's head, when it wears one. */
  mark: Phaser.GameObjects.Text | null;
  /** False while the token is faded out: an enemy out of the hero's view that is not in the fight. */
  shown: boolean;
}

interface DoorView {
  door: Door;
  /** Hides the strip of floor behind a closed door.  It fades out while the door is open. */
  cover: Phaser.GameObjects.Rectangle | null;
  /** A small padlock over a locked door, drawn in code. */
  lock: Phaser.GameObjects.Container | null;
  red: Phaser.GameObjects.Image;
  blue: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  center: { x: number; y: number };
  /** Where the red lamp and the blue lamp sit along the strip. */
  redX: number;
  blueX: number;
}

interface LightView {
  def: LightDef;
  tube: Phaser.GameObjects.Image | null;
  pool: Phaser.GameObjects.Image;
  nextFlicker: number;
}

const POOL_ALPHA = 0.26;

/** The id a card's target takes when the target is the rat on the wall.  No actor has it. */
export const RAT_TARGET = -100;

/** Enemies this close to the hero are kept on the board.  One more than the longest reach in the gear table. */
const FRAME_REACH = 7;
/** How long the fog takes to fade in or out when the fog switch is pressed. */
const FOG_SWITCH_MS = 520;
/** How dark the shade is over a cell the hero has seen before and cannot see right now. */
const SHADE_ALPHA = 0.56;
/** How long a cell's shade takes to fade in or out. */
const SHADE_MS = 280;
/**
 * The shortest time between two changes of the shade on one cell.  A hero at a run can put a
 * cell at the edge of a shadow in and out of view with every step.  Each change waits this long
 * after the last one, so no cell's shade comes and goes more than three times a second, the
 * same line `flicker` keeps.
 */
const SHADE_HOLD_MS = 360;

/** How faint an unseen hero's token is. */
const GHOST_ALPHA = 0.45;

export class BoardView {
  readonly root: Phaser.GameObjects.Container;
  private readonly layers: Record<
    'floor' | 'walls' | 'decals' | 'lights' | 'props' | 'rat' | 'tokens' | 'shade' | 'fog' | 'marks' | 'fx',
    Phaser.GameObjects.Container
  >;
  private readonly tokens = new Map<number, Token>();
  private readonly fog: (Phaser.GameObjects.Image | null)[];
  /** A shade on cells the hero has seen before and cannot see right now. */
  private readonly shade: (Phaser.GameObjects.Rectangle | null)[];
  /** Whether each cell's shade is on, and when on the board's clock it last changed. */
  private readonly shadeOn: Uint8Array;
  private readonly shadeAt: Float64Array;
  /** When to look at the shade again, for a change that had to wait its turn. */
  private shadeDue = Infinity;
  private readonly doorViews: DoorView[] = [];
  private readonly propViews: Phaser.GameObjects.Image[] = [];
  /** Padlocks on locked containers, by prop id, and the piles of cards lying on the floor, by pile id. */
  private readonly propLocks = new Map<number, Phaser.GameObjects.Container>();
  private readonly pileViews = new Map<number, Phaser.GameObjects.Image>();
  /** Glowing outlines on the tall pieces, up while the cover key is held.  By prop id. */
  private readonly coverViews = new Map<number, Phaser.GameObjects.Image>();
  private coverOn = false;
  private coverDue = 0;
  private readonly lightViews: LightView[] = [];
  private readonly marks = new Map<number, Phaser.GameObjects.Arc>();
  /** "No line" signs on enemies a held card reaches but cannot hit, and the pointer to what blocks one. */
  private readonly noLine: Phaser.GameObjects.Graphics[] = [];
  private stopMark: Phaser.GameObjects.Graphics | null = null;
  private stopKey = '';
  private readonly rat: Phaser.GameObjects.Sprite;
  private readonly mapW: number;
  private readonly mapH: number;
  private scrollX = 0;
  private scrollY = 0;
  private scrollTween: Phaser.Tweens.Tween | null = null;
  private nextRat = 3500;
  private ratBusy = false;
  private ratSkitter: Phaser.Time.TimerEvent | null = null;
  private ratPause: Phaser.Time.TimerEvent | null = null;
  private ratRing: Phaser.GameObjects.Arc | null = null;
  private clock = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly world: World,
    private readonly sound: Sound,
  ) {
    const { grid } = world;
    this.mapW = grid.width * CELL;
    this.mapH = grid.height * CELL;
    this.root = scene.add.container(0, 0).setDepth(0);
    const layer = (): Phaser.GameObjects.Container => {
      const c = scene.add.container(0, 0);
      this.root.add(c);
      return c;
    };
    this.layers = {
      floor: layer(),
      walls: layer(),
      decals: layer(),
      lights: layer(),
      props: layer(),
      rat: layer(),
      tokens: layer(),
      shade: layer(),
      fog: layer(),
      marks: layer(),
      fx: layer(),
    };

    this.buildFloorAndWalls();
    this.buildDoors();
    this.buildDecals();
    this.buildLights();
    this.buildProps();

    if (!scene.anims.exists('rat-run')) {
      scene.anims.create({
        key: 'rat-run',
        frames: scene.anims.generateFrameNumbers('rat-run', { start: 0, end: RAT_FRAME.count - 1 }),
        // Nathan's timing note: 25 ms per frame.
        frameRate: 40,
        repeat: -1,
      });
    }
    this.rat = scene.add.sprite(0, 0, 'rat-run').setScale(0.4).setOrigin(0.5, 1).setVisible(false);
    this.layers.rat.add(this.rat);

    // Fog of war over every cell of the map.  It lifts as the hero sees each cell.
    this.fog = new Array<Phaser.GameObjects.Image | null>(grid.width * grid.height).fill(null);
    for (let y = 0; y < grid.height; y += 1) {
      for (let x = 0; x < grid.width; x += 1) {
        if (grid.tileAt(x, y) === 'void') {
          continue;
        }
        const tile = scene.add.image((x + 0.5) * CELL, (y + 0.5) * CELL, 'fog');
        this.layers.fog.add(tile);
        this.fog[grid.index(x, y)] = tile;
      }
    }

    this.shade = new Array<Phaser.GameObjects.Rectangle | null>(grid.width * grid.height).fill(null);
    this.shadeOn = new Uint8Array(grid.width * grid.height);
    this.shadeAt = new Float64Array(grid.width * grid.height).fill(-SHADE_HOLD_MS);

    world.actors.forEach((actor) => {
      if (actor.discovered) {
        this.spawnToken(actor, false);
      }
    });
    this.follow(true);
  }

  // --- Building -----------------------------------------------------------------------------

  private pick(base: string, x: number, y: number, variants: number): string {
    return `${base}-${(x * 7 + y * 13) % variants}`;
  }

  private buildFloorAndWalls(): void {
    const { grid } = this.world;
    const { scene } = this;
    const ground = (x: number, y: number): boolean => grid.tileAt(x, y) === 'floor';
    const add = (target: Phaser.GameObjects.Container, key: string, px: number, py: number): Phaser.GameObjects.Image => {
      const image = scene.add.image(px, py, key).setOrigin(0).setScale(KIT_SCALE);
      target.add(image);
      return image;
    };

    const corners: (() => void)[] = [];
    for (let y = 0; y < grid.height; y += 1) {
      for (let x = 0; x < grid.width; x += 1) {
        const tile = grid.tileAt(x, y);
        const left = x * CELL;
        const top = y * CELL;
        if (tile === 'floor' || tile === 'door') {
          add(this.layers.floor, this.pick('floor', x, y, 6), left, top);
          continue;
        }
        if (tile !== 'wall') {
          continue;
        }
        // A doorway is floor to the walls beside it, so those walls run all the way to the door.
        const open = (cx: number, cy: number): boolean => ground(cx, cy) || grid.tileAt(cx, cy) === 'door';
        const n = open(x, y - 1);
        const s = open(x, y + 1);
        const e = open(x + 1, y);
        const w = open(x - 1, y);
        // A wall strip hugs each side that faces floor.
        if (s) add(this.layers.walls, this.pick('wall-n', x, y, 3), left, top + CELL - FRAME.n * KIT_SCALE);
        if (n) add(this.layers.walls, this.pick('wall-s', x, y, 3), left, top);
        if (e) add(this.layers.walls, this.pick('wall-w', x, y, 3), left + CELL - FRAME.w * KIT_SCALE, top);
        if (w) add(this.layers.walls, this.pick('wall-e', x, y, 3), left, top);
        if (n || s || e || w) {
          continue;
        }
        // An outer corner faces floor only on a diagonal.  Corners draw last, over the strips beside them.
        const corner = (key: keyof typeof CORNER_ANCHOR, cx: number, cy: number): void => {
          const anchor = CORNER_ANCHOR[key];
          corners.push(() => add(this.layers.walls, key, cx - anchor.x * KIT_SCALE, cy - anchor.y * KIT_SCALE));
        };
        if (ground(x + 1, y + 1)) corner('corner-nw', left + CELL, top + CELL);
        if (ground(x - 1, y + 1)) corner('corner-ne', left, top + CELL);
        if (ground(x + 1, y - 1)) corner('corner-sw', left + CELL, top);
        if (ground(x - 1, y - 1)) corner('corner-se', left, top);
      }
    }
    corners.forEach((draw) => draw());
  }

  /**
   * The door picture never changes.  Two lamps beside it show its state:
   * red lit means closed, blue lit means open, and the lamp that is not lit shows white.
   */
  private buildDoors(): void {
    const { grid } = this.world;
    const { scene } = this;
    for (const door of grid.doors) {
      const xs = door.cells.map((cell) => grid.xOf(cell));
      const ys = door.cells.map((cell) => grid.yOf(cell));
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const sideways = maxY > minY;
      const span = (sideways ? maxY - minY : maxX - minX) + 1;
      // The hatch housing covers the door's cells, and the strip's wings lie over the wall beside it.
      const scale = (span * CELL) / DOOR_ART.housingW;
      // A door in a north wall sits on the wall strip's center line.
      const center = sideways
        ? { x: minX * CELL + (FRAME.w * KIT_SCALE) / 2, y: ((minY + maxY + 1) / 2) * CELL }
        : { x: ((minX + maxX + 1) / 2) * CELL, y: minY * CELL + CELL - (FRAME.n * KIT_SCALE) / 2 };

      // The door sits flush with the room's side of the wall.  Until it opens, the floor behind it stays dark.
      let cover: Phaser.GameObjects.Rectangle | null = null;
      if (!sideways) {
        const behind = CELL - FRAME.n * KIT_SCALE;
        // The cover also hides the ends of the walls that flank the doorway.
        const west = FRAME.w * KIT_SCALE;
        const east = FRAME.e * KIT_SCALE;
        cover = scene.add.rectangle(minX * CELL - west, minY * CELL, span * CELL + west + east, behind + 2, COLOR.hull).setOrigin(0);
        this.layers.walls.add(cover);
      }

      const group = scene.add.container(center.x, center.y);
      const strip = scene.add.image(0, 0, 'door-bulkhead');
      strip.setScale((DOOR_ART.stripW * scale) / strip.width);
      if (sideways) {
        // A door in a side wall keeps one cell of its wings at each end, so nothing sticks out
        // past the walls it sits in.  PLACEHOLDER until side doors have their own art.
        const keep = Math.min(1, ((span + 2) / span) * (DOOR_ART.housingW / DOOR_ART.stripW));
        strip.setCrop((strip.width * (1 - keep)) / 2, 0, strip.width * keep, strip.height);
      }
      const lampSize = DOOR_ART.lampSize * scale;
      const redX = -DOOR_ART.redLeft * scale;
      const blueX = -DOOR_ART.blueLeft * scale;
      const glow = scene.add.image(redX, 0, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(COLOR.ruby);
      glow.setDisplaySize(lampSize * 3.4, lampSize * 3.4).setAlpha(0.8);
      const red = scene.add.image(redX, 0, 'lamp-red').setDisplaySize(lampSize, lampSize);
      const blue = scene.add.image(blueX, 0, 'lamp-off').setDisplaySize(lampSize, lampSize);
      group.add([strip, glow, red, blue]);
      if (sideways) {
        group.setAngle(90);
      }
      this.layers.walls.add(group);
      scene.tweens.add({ targets: glow, alpha: 0.45, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      let lock: Phaser.GameObjects.Container | null = null;
      if (door.locked) {
        lock = this.padlock(center.x, center.y);
        this.layers.marks.add(lock);
      }
      this.doorViews.push({ door, cover, red, blue, glow, center, lock, redX, blueX });
    }
  }

  private buildDecals(): void {
    for (const def of this.world.level.decals) {
      const image = this.scene.add.image(def.x * CELL, def.y * CELL, def.art);
      image.setScale((def.w * CELL) / image.width);
      image.setAngle((def.turns ?? 0) * 90);
      image.setAlpha(def.alpha ?? 1);
      this.layers.decals.add(image);
    }
  }

  private buildLights(): void {
    for (const def of this.world.level.lights) {
      const pool = this.scene.add.image(def.poolX * CELL, def.poolY * CELL, 'light-pool');
      pool.setDisplaySize(def.poolW * CELL, def.poolH * CELL);
      pool.setBlendMode(Phaser.BlendModes.ADD).setTint(0xbdf3f0).setAlpha(POOL_ALPHA);
      this.layers.lights.add(pool);
      let tube: Phaser.GameObjects.Image | null = null;
      if (def.art) {
        tube = this.scene.add.image(def.x * CELL, def.y * CELL, def.art);
        tube.setScale(((def.w ?? 1) * CELL) / tube.width);
        this.layers.lights.add(tube);
      }
      this.lightViews.push({ def, tube, pool, nextFlicker: 2500 + Math.random() * 6000 });
    }
  }

  private buildProps(): void {
    const { grid } = this.world;
    // Props lower on the screen draw over the ones above them.
    const ordered = [...grid.props].sort((a, b) => a.def.y - b.def.y);
    for (const prop of ordered) {
      const def = prop.def;
      const image = this.scene.add.image((def.x + def.w / 2) * CELL, (def.y + 1) * CELL - 5, def.art).setOrigin(0.5, 1);
      image.setScale(((def.drawW ?? def.w) * CELL) / image.width);
      this.layers.props.add(image);
      this.propViews[prop.id] = image;
      if (prop.locked) {
        const lock = this.padlock((def.x + def.w / 2) * CELL, (def.y + 0.5) * CELL);
        this.layers.props.add(lock);
        this.propLocks.set(prop.id, lock);
      }
    }
    for (const pile of this.world.piles) {
      this.setPile(pile.id, pile.x, pile.y, pile.cards.length);
    }
    this.buildFountains();
  }

  /**
   * Nathan: "Just put a green plus on it and a 9 square aura around it."  A soft green wash on
   * the cells a fountain heals, and a green plus on the fountain.  Both are drawn in code and
   * are PLACEHOLDERS.  The wash breathes slowly, one swell every three seconds, far under the
   * flash limit.
   */
  private buildFountains(): void {
    const { scene } = this;
    for (const { prop, cells } of this.world.fountains()) {
      const wash = scene.add.graphics();
      wash.fillStyle(COLOR.green, 1);
      for (const cell of cells) {
        wash.fillRoundedRect(cell.x * CELL + 3, cell.y * CELL + 3, CELL - 6, CELL - 6, 8);
      }
      wash.setAlpha(0.13).setBlendMode(Phaser.BlendModes.ADD);
      this.layers.decals.add(wash);
      scene.tweens.add({ targets: wash, alpha: 0.24, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

      const def = prop.def;
      const x = (def.x + def.w / 2) * CELL;
      const y = (def.y + 0.42) * CELL;
      const plus = scene.add.graphics();
      plus.fillStyle(0x05070c, 0.9);
      plus.fillRoundedRect(-16, -7, 32, 14, 3);
      plus.fillRoundedRect(-7, -16, 14, 32, 3);
      plus.fillStyle(COLOR.green, 1);
      plus.fillRect(-13, -4, 26, 8);
      plus.fillRect(-4, -13, 8, 26);
      plus.setPosition(x, y);
      this.layers.props.add(plus);
    }
  }

  /** PLACEHOLDER: a padlock drawn in code, until locked things have art. */
  private padlock(x: number, y: number): Phaser.GameObjects.Container {
    const { scene } = this;
    const body = scene.add.rectangle(0, 5, 22, 18, COLOR.mustard).setStrokeStyle(2, 0x05070c);
    const shackle = scene.add.arc(0, -4, 8, 180, 360, false).setStrokeStyle(4, COLOR.mustard).setClosePath(false);
    const hole = scene.add.circle(0, 5, 3, 0x05070c);
    return scene.add.container(x, y, [shackle, body, hole]);
  }

  /**
   * A pile of cards on a floor cell: a quick item, or the gear a hero dropped.  It sits under the
   * fog like the furniture does.  A count of 0 takes it away.  The picture is Nathan's fallen gear.
   */
  setPile(id: number, x: number, y: number, count: number): void {
    let view = this.pileViews.get(id);
    if (count <= 0) {
      view?.destroy();
      this.pileViews.delete(id);
      return;
    }
    if (!view) {
      view = this.scene.add.image((x + 0.5) * CELL, (y + 0.5) * CELL, 'fallen-gear');
      view.setScale((CELL * 0.78) / Math.max(view.width, view.height));
      this.layers.decals.add(view);
      this.pileViews.set(id, view);
    }
  }

  /** A hero nobody has seen yet shows faint.  PLACEHOLDER look for the unseen clone. */
  setGhost(id: number, on: boolean): void {
    const token = this.tokens.get(id);
    if (!token) {
      return;
    }
    this.scene.tweens.add({ targets: token.root, alpha: on ? GHOST_ALPHA : 1, duration: 260, ease: 'Sine.easeInOut' });
  }

  /** A token is somewhere else all at once: it fades out where it was and fades in where it is. */
  teleportToken(id: number, x: number, y: number): Promise<void> {
    const token = this.tokens.get(id);
    if (!token) {
      return Promise.resolve();
    }
    const at = this.cellCenter(x, y);
    token.cx = x;
    token.cy = y;
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: token.root,
        alpha: 0,
        scale: 0.4,
        duration: 220,
        onComplete: () => {
          token.root.setPosition(at.x, at.y);
          this.scene.tweens.add({ targets: token.root, alpha: 1, scale: 1, duration: 260, onComplete: () => resolve() });
        },
      });
    });
  }

  // --- What blocks a shot -------------------------------------------------------------------

  /**
   * Nathan: "holding down x highlights what can be hidden behind/blocks shots.  When holding x,
   * items on the field have a glowing outline if they block shots."
   *
   * Turns the outlines on or off.  A tall piece glows once the hero has seen it, so the key
   * gives away nothing that is still under the fog.  Returns how many pieces glow.
   */
  showCover(on: boolean): number {
    this.coverOn = on;
    if (on) {
      return this.syncCover();
    }
    for (const view of this.coverViews.values()) {
      this.scene.tweens.killTweensOf(view);
      this.scene.tweens.add({ targets: view, alpha: 0, duration: 140, onComplete: () => view.destroy() });
    }
    this.coverViews.clear();
    return 0;
  }

  /** Adds an outline for each tall piece that has been seen and has none yet. */
  private syncCover(): number {
    const { grid, seen } = this.world;
    for (const prop of grid.props) {
      if (!prop.tall || this.coverViews.has(prop.id) || !prop.cells.some((cell) => seen[cell] === 1)) {
        continue;
      }
      const image = this.propViews[prop.id];
      const key = coverTexture(this.scene, prop.def.art, image.displayWidth);
      const frame = this.scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
      // The outline's canvas is the piece at twice its size on screen, with a margin all round.
      // It sits where the piece sits: same foot, same middle.
      const view = this.scene.add
        .image(image.x, image.y, key)
        .setOrigin(0.5, (frame.height - COVER_MARGIN) / frame.height)
        .setScale(0.5)
        .setAlpha(0);
      this.layers.marks.add(view);
      this.coverViews.set(prop.id, view);
      // Fade in, then breathe.  One slow swell every two seconds is far under the flash limit.
      this.scene.tweens.add({
        targets: view,
        alpha: 1,
        duration: 140,
        onComplete: () => {
          this.scene.tweens.add({ targets: view, alpha: 0.72, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        },
      });
    }
    return this.coverViews.size;
  }

  // --- Places -------------------------------------------------------------------------------

  /** The center of a cell, in board space. */
  cellCenter(x: number, y: number): { x: number; y: number } {
    return { x: (x + 0.5) * CELL, y: (y + 0.5) * CELL };
  }

  /** The center of a cell, on screen. */
  toScreen(x: number, y: number): { x: number; y: number } {
    return { x: this.root.x + (x + 0.5) * CELL, y: this.root.y + (y + 0.5) * CELL };
  }

  inView(screenX: number, screenY: number): boolean {
    return screenX >= BOARD.x && screenX < BOARD.x + BOARD.w && screenY >= BOARD.y && screenY < BOARD.y + BOARD.h;
  }

  /** The actor whose token is under a point on the screen, or null. */
  actorAt(screenX: number, screenY: number): number | null {
    if (!this.inView(screenX, screenY)) {
      return null;
    }
    const lx = screenX - this.root.x;
    const ly = screenY - this.root.y;
    let best: number | null = null;
    let bestDistance = CELL * 0.62;
    for (const [id, token] of this.tokens) {
      if (!token.actor.alive) {
        continue;
      }
      const distance = Math.hypot(token.root.x - lx, token.root.y - ly);
      if (distance < bestDistance) {
        best = id;
        bestDistance = distance;
      }
    }
    return best;
  }

  /**
   * Keeps the hero in view, together with every enemy the hero has found within FRAME_REACH
   * cells, so a target for a card is never off the board.  The board only scrolls as far as it
   * must.  The promise settles when the board has stopped moving.
   */
  follow(instant = false): Promise<void> {
    const hero = this.world.hero;
    const at = this.cellCenter(hero.x, hero.y);
    const box = { x0: at.x, x1: at.x, y0: at.y, y1: at.y };
    for (const actor of this.world.actors) {
      if (actor.type !== 'monster' || !actor.alive || !actor.discovered) {
        continue;
      }
      if (Math.max(Math.abs(actor.x - hero.x), Math.abs(actor.y - hero.y)) > FRAME_REACH) {
        continue;
      }
      const spot = this.cellCenter(actor.x, actor.y);
      box.x0 = Math.min(box.x0, spot.x);
      box.x1 = Math.max(box.x1, spot.x);
      box.y0 = Math.min(box.y0, spot.y);
      box.y1 = Math.max(box.y1, spot.y);
    }
    const fit = (size: number, view: number, lo: number, hi: number, pos: number, scroll: number, margin: number): number => {
      if (size <= view) {
        return 0;
      }
      // A wide group of enemies gets a thinner margin, down to one cell.
      const edge = Phaser.Math.Clamp((view - (hi - lo)) / 2, CELL, margin);
      let next = scroll;
      if (hi - next > view - edge) next = hi - (view - edge);
      if (lo - next < edge) next = lo - edge;
      // Whatever else is on the board, the hero stays well inside it.
      next = Phaser.Math.Clamp(next, pos - (view - CELL * 1.5), pos - CELL * 1.5);
      return Phaser.Math.Clamp(next, 0, size - view);
    };
    this.scrollX = fit(this.mapW, BOARD.w, box.x0, box.x1, at.x, this.scrollX, CELL * 4);
    this.scrollY = fit(this.mapH, BOARD.h, box.y0, box.y1, at.y, this.scrollY, CELL * 3);
    const x = BOARD.x + (this.mapW <= BOARD.w ? (BOARD.w - this.mapW) / 2 : -this.scrollX);
    const y = BOARD.y + (this.mapH <= BOARD.h ? (BOARD.h - this.mapH) / 2 : -this.scrollY);
    this.scrollTween?.stop();
    this.scrollTween = null;
    if (instant) {
      this.root.setPosition(x, y);
      return Promise.resolve();
    }
    if (Math.abs(this.root.x - x) <= 0.5 && Math.abs(this.root.y - y) <= 0.5) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.scrollTween = this.scene.tweens.add({
        targets: this.root,
        x,
        y,
        duration: 260,
        ease: 'Sine.easeOut',
        onComplete: () => resolve(),
        onStop: () => resolve(),
      });
    });
  }

  // --- Tokens -------------------------------------------------------------------------------

  spawnToken(actor: Actor, animate: boolean, x = actor.x, y = actor.y): void {
    if (this.tokens.has(actor.id)) {
      return;
    }
    const { scene } = this;
    const at = this.cellCenter(x, y);
    const isHero = actor.type === 'hero';
    const headKey = isHero ? actor.hero!.head : actor.monster!.head;
    const radius = CELL * 0.4;
    const shadow = scene.add.ellipse(2, radius * 0.92, radius * 1.9, radius * 0.7, 0x000000, 0.4);
    const disc = scene.add.circle(0, 0, radius + 2, isHero ? 0x10283a : 0x2a1016);
    const head = scene.add.image(0, 0, headKey).setDisplaySize(radius * 2, radius * 2);
    const ring = scene.add.circle(0, 0, radius + 1).setStrokeStyle(4, isHero ? COLOR.cyan : COLOR.ruby);
    const pips = scene.add.graphics();
    const root = scene.add.container(at.x, at.y, [shadow, disc, head, ring, pips]);
    this.layers.tokens.add(root);
    const token: Token = { actor, cx: x, cy: y, root, head, pips, mark: null, shown: true };
    this.tokens.set(actor.id, token);
    this.setPips(actor.id, actor.body);
    this.setMark(actor.id, this.world.markOf(actor), false);
    if (animate) {
      root.setScale(0.2).setAlpha(0);
      scene.tweens.add({ targets: root, scale: 1, alpha: 1, duration: 220, ease: 'Back.easeOut' });
    }
  }

  /**
   * The mark over an enemy's head.  "?" when it has noticed the hero or is searching, "!" when
   * it is engaged.  Drawn in code.  It pops in once and stays still: nothing here blinks.
   */
  setMark(id: number, mark: Mark, animate = true): void {
    const token = this.tokens.get(id);
    if (!token) {
      return;
    }
    token.mark?.destroy();
    token.mark = null;
    if (mark) {
      const text = this.scene.add
        .text(CELL * 0.3, -CELL * 0.42, mark, {
          fontFamily: FONT_DISPLAY,
          fontSize: '40px',
          color: mark === '!' ? CSS.ruby : mark === 'z' ? CSS.cyan : CSS.mustard,
          stroke: '#05070c',
          strokeThickness: 7,
        })
        .setOrigin(0.5);
      token.root.add(text);
      token.mark = text;
      if (animate) {
        text.setScale(0.2);
        this.scene.tweens.add({ targets: text, scale: 1, duration: 200, ease: 'Back.easeOut' });
      }
    }
    this.syncTokens();
  }

  /**
   * Fades each enemy in or out.  An enemy shows while it stands in the hero's view, or while it
   * is in the fight.  One that walks its route out of view is not shown: patrols move on their
   * own in the fog and in the shade.  PROVISIONAL reading, Claudia's.
   */
  syncTokens(): void {
    const { world } = this;
    for (const token of this.tokens.values()) {
      const { actor } = token;
      if (actor.type !== 'monster' || !actor.alive) {
        continue;
      }
      const want = world.visible[world.grid.index(actor.x, actor.y)] === 1 || actor.mood === 'engaged';
      if (want === token.shown) {
        continue;
      }
      token.shown = want;
      this.scene.tweens.add({ targets: token.root, alpha: want ? 1 : 0, duration: 220, ease: 'Sine.easeInOut' });
    }
  }

  /** Small pips under a token show its body points.  PROVISIONAL. */
  setPips(id: number, body: number): void {
    const token = this.tokens.get(id);
    if (!token) {
      return;
    }
    const max = token.actor.maxBody;
    const g = token.pips;
    g.clear();
    const size = max > 6 ? 5 : 6;
    const gap = 2;
    const total = max * size + (max - 1) * gap;
    const y = CELL * 0.4 + 3;
    for (let i = 0; i < max; i += 1) {
      const x = -total / 2 + i * (size + gap);
      g.fillStyle(0x000000, 0.8);
      g.fillRect(x - 1, y - 1, size + 2, size + 2);
      g.fillStyle(i < body ? (token.actor.type === 'hero' ? COLOR.cyan : COLOR.ruby) : 0x2b303b, 1);
      g.fillRect(x, y, size, size);
    }
  }

  /** The cell a token stands on, on screen. */
  tokenCell(id: number): { x: number; y: number } | null {
    const token = this.tokens.get(id);
    return token ? { x: token.cx, y: token.cy } : null;
  }

  tokenScreen(id: number): { x: number; y: number } | null {
    const token = this.tokens.get(id);
    return token ? { x: this.root.x + token.root.x, y: this.root.y + token.root.y } : null;
  }

  moveToken(id: number, x: number, y: number): Promise<void> {
    const token = this.tokens.get(id);
    if (!token) {
      return Promise.resolve();
    }
    const at = this.cellCenter(x, y);
    token.cx = x;
    token.cy = y;
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: token.root,
        x: at.x,
        y: at.y,
        duration: STEP_MS,
        ease: 'Sine.easeOut',
        onComplete: () => resolve(),
      });
    });
  }

  /** A token nudges toward a cell and settles back, like a playing piece tapped forward. */
  nudge(id: number, towardX: number, towardY: number, distance = 16): Promise<void> {
    const token = this.tokens.get(id);
    if (!token) {
      return Promise.resolve();
    }
    const home = this.cellCenter(token.cx, token.cy);
    const to = this.cellCenter(towardX, towardY);
    const angle = Math.atan2(to.y - home.y, to.x - home.x);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: token.root,
        x: home.x + Math.cos(angle) * distance,
        y: home.y + Math.sin(angle) * distance,
        duration: 70,
        yoyo: true,
        ease: 'Quad.easeOut',
        onComplete: () => {
          token.root.setPosition(home.x, home.y);
          resolve();
        },
      });
    });
  }

  /** A token flashes and shakes when it is hit. */
  struck(id: number, hard: boolean): void {
    const token = this.tokens.get(id);
    if (!token) {
      return;
    }
    token.head.setTint(hard ? 0xffffff : 0x9fe9ff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(70, () => {
      token.head.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    });
    if (hard) {
      const home = this.cellCenter(token.cx, token.cy);
      this.scene.tweens.add({
        targets: token.root,
        x: { from: home.x - 5, to: home.x + 5 },
        duration: 40,
        yoyo: true,
        repeat: 1,
        onComplete: () => token.root.setPosition(home.x, home.y),
      });
    }
  }

  /** Snaps every token to where the rules say it is.  Used after a fault in the playback. */
  settle(): void {
    for (const actor of this.world.actors) {
      if (!actor.alive) {
        if (this.tokens.has(actor.id)) {
          this.killToken(actor.id);
        }
        continue;
      }
      if (!actor.discovered) {
        continue;
      }
      this.spawnToken(actor, false);
      const token = this.tokens.get(actor.id);
      if (token) {
        const at = this.cellCenter(actor.x, actor.y);
        this.scene.tweens.killTweensOf(token.root);
        token.root.setPosition(at.x, at.y).setScale(1).setAlpha(actor.hidden ? GHOST_ALPHA : 1);
        token.shown = true;
        token.cx = actor.x;
        token.cy = actor.y;
        this.setPips(actor.id, actor.body);
        this.setMark(actor.id, this.world.markOf(actor), false);
      }
    }
    const seen: number[] = [];
    this.world.seen.forEach((flag, cell) => {
      if (flag) {
        seen.push(cell);
      }
    });
    this.reveal(seen, true);
    this.syncShade(true);
    for (const door of this.world.grid.doors) {
      if (door.open) {
        this.openDoor(door.id);
      } else {
        this.closeDoor(door.id);
      }
    }
  }

  killToken(id: number): void {
    const token = this.tokens.get(id);
    if (!token) {
      return;
    }
    this.tokens.delete(id);
    const burst = this.scene.add.circle(token.root.x, token.root.y, CELL * 0.4).setStrokeStyle(5, COLOR.mustard);
    this.layers.fx.add(burst);
    this.scene.tweens.add({ targets: burst, scale: 2.1, alpha: 0, duration: 320, onComplete: () => burst.destroy() });
    this.scene.tweens.add({
      targets: token.root,
      scale: 0.1,
      alpha: 0,
      angle: 40,
      duration: 260,
      ease: 'Quad.easeIn',
      onComplete: () => token.root.destroy(),
    });
  }

  /** A ray from one token to another.  It is a flash of light, gone in a blink. */
  beam(fromId: number, toId: number, color: number): void {
    const a = this.tokens.get(fromId);
    const b = this.tokens.get(toId);
    if (!a || !b) {
      return;
    }
    const g = this.scene.add.graphics();
    g.lineStyle(9, color, 0.35);
    g.lineBetween(a.root.x, a.root.y, b.root.x, b.root.y);
    g.lineStyle(3, 0xffffff, 0.95);
    g.lineBetween(a.root.x, a.root.y, b.root.x, b.root.y);
    g.setBlendMode(Phaser.BlendModes.ADD);
    this.layers.fx.add(g);
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 190, onComplete: () => g.destroy() });
  }

  /** A word or a number that rises off a cell and fades. */
  float(x: number, y: number, text: string, color: string): void {
    const at = this.cellCenter(x, y);
    const label = this.scene.add
      .text(at.x, at.y - CELL * 0.35, text, {
        fontFamily: FONT_DISPLAY,
        fontSize: '26px',
        color,
        stroke: '#05070c',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.layers.fx.add(label);
    this.scene.tweens.add({
      targets: label,
      y: label.y - 40,
      alpha: { from: 1, to: 0 },
      // A longer line stays up a little longer, so it can be read.
      duration: 820 + Math.max(0, text.length - 6) * 30,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  // --- Fog, doors, and props ----------------------------------------------------------------

  /**
   * Lifts the fog from cells, rippling outward from the hero.  `soft` is the slower fade the fog
   * switch uses, so the change reads as the area clearing and never as a flash.
   */
  reveal(cells: number[], instant = false, soft = false): void {
    const { grid, hero } = this.world;
    for (const cell of cells) {
      const tile = this.fog[cell];
      if (!tile) {
        continue;
      }
      this.fog[cell] = null;
      if (instant) {
        tile.destroy();
        continue;
      }
      const distance = Math.hypot(grid.xOf(cell) - hero.x, grid.yOf(cell) - hero.y);
      this.scene.tweens.add({
        targets: tile,
        alpha: 0,
        delay: distance * 22,
        duration: soft ? FOG_SWITCH_MS : 260,
        ease: soft ? 'Sine.easeInOut' : 'Linear',
        onComplete: () => tile.destroy(),
      });
    }
  }

  /** Lays the fog back over cells, fading it in.  The fog switch is the only thing that asks. */
  shroud(cells: number[]): void {
    const { grid, hero } = this.world;
    for (const cell of cells) {
      if (this.fog[cell]) {
        continue;
      }
      const x = grid.xOf(cell);
      const y = grid.yOf(cell);
      const tile = this.scene.add.image((x + 0.5) * CELL, (y + 0.5) * CELL, 'fog').setAlpha(0);
      this.layers.fog.add(tile);
      this.fog[cell] = tile;
      this.scene.tweens.add({
        targets: tile,
        alpha: 1,
        delay: Math.hypot(x - hero.x, y - hero.y) * 22,
        duration: FOG_SWITCH_MS,
        ease: 'Sine.easeInOut',
      });
    }
  }

  /**
   * The third state of a cell.  Under the fog it has never been seen.  Clear, it is in view from
   * where the hero stands now.  Under this shade, the hero has seen it before and cannot see it
   * now.  A shot needs the same clear line, so a shaded enemy is one the hero cannot shoot.
   * With whole-room fog, the test switch, there is no shade at all.
   */
  syncShade(instant = false): void {
    this.syncTokens();
    const { world } = this;
    const { grid } = world;
    const on = world.fog === 'sight';
    let due = Infinity;
    for (let cell = 0; cell < this.shade.length; cell += 1) {
      const want = on && world.seen[cell] === 1 && world.visible[cell] === 0 ? 1 : 0;
      if (want === this.shadeOn[cell]) {
        continue;
      }
      const free = this.shadeAt[cell] + SHADE_HOLD_MS;
      if (!instant && this.clock < free) {
        // This cell changed a moment ago.  Its next change waits, and `update` comes back for it.
        due = Math.min(due, free);
        continue;
      }
      this.shadeOn[cell] = want;
      this.shadeAt[cell] = this.clock;
      let tile = this.shade[cell];
      if (!tile) {
        tile = this.scene.add
          .rectangle((grid.xOf(cell) + 0.5) * CELL, (grid.yOf(cell) + 0.5) * CELL, CELL, CELL, COLOR.hull, 1)
          .setAlpha(0);
        this.layers.shade.add(tile);
        this.shade[cell] = tile;
      }
      this.scene.tweens.killTweensOf(tile);
      const made = tile;
      const gone = (): void => {
        if (this.shade[cell] === made) {
          this.shade[cell] = null;
        }
        made.destroy();
      };
      if (instant) {
        if (want) {
          made.setAlpha(SHADE_ALPHA);
        } else {
          gone();
        }
      } else if (want) {
        this.scene.tweens.add({ targets: made, alpha: SHADE_ALPHA, duration: SHADE_MS, ease: 'Sine.easeInOut' });
      } else {
        this.scene.tweens.add({ targets: made, alpha: 0, duration: SHADE_MS, ease: 'Sine.easeInOut', onComplete: gone });
      }
    }
    this.shadeDue = due;
  }

  /** Flips the two lamps: the red one goes white and the blue one lights. */
  openDoor(doorId: number): void {
    const view = this.doorViews.find((v) => v.door.id === doorId);
    if (!view) {
      return;
    }
    view.red.setTexture('lamp-off');
    view.blue.setTexture('lamp-blue');
    view.glow.setX(view.blueX).setTint(0x3a7bff);
    if (view.cover) {
      this.scene.tweens.killTweensOf(view.cover);
      this.scene.tweens.add({ targets: view.cover, alpha: 0, duration: 260 });
    }
    // A door that opens is no longer locked.
    view.lock?.destroy();
    view.lock = null;
  }

  /** The lamps go back: the red one lights and the blue one goes dark. */
  closeDoor(doorId: number): void {
    const view = this.doorViews.find((v) => v.door.id === doorId);
    if (!view) {
      return;
    }
    view.red.setTexture('lamp-red');
    view.blue.setTexture('lamp-off');
    view.glow.setX(view.redX).setTint(COLOR.ruby);
    if (view.cover) {
      this.scene.tweens.killTweensOf(view.cover);
      this.scene.tweens.add({ targets: view.cover, alpha: 1, duration: 260 });
    }
  }

  doorSpot(doorId: number): { x: number; y: number } {
    const view = this.doorViews.find((v) => v.door.id === doorId) as DoorView;
    return { x: view.center.x / CELL - 0.5, y: view.center.y / CELL - 0.5 };
  }

  /** A prop hops when a hero opens it. */
  popProp(propId: number): void {
    this.propLocks.get(propId)?.destroy();
    this.propLocks.delete(propId);
    const image = this.propViews[propId];
    if (!image) {
      return;
    }
    const scale = image.scale;
    // An opened container goes dull, so an empty one reads at a glance.  PLACEHOLDER for open-lid art.
    image.setTint(0x8f8f8f);
    this.scene.tweens.add({ targets: image, scaleY: scale * 1.18, scaleX: scale * 0.94, duration: 90, yoyo: true });
  }

  propScreen(propId: number): { x: number; y: number } {
    const image = this.propViews[propId];
    return { x: this.root.x + image.x, y: this.root.y + image.y - image.displayHeight / 2 };
  }

  // --- Target marks -------------------------------------------------------------------------

  /** Rings the tokens a held card can be used on.  PROVISIONAL way to show valid targets. */
  showTargets(ids: number[], color: number, blocked: number[] = []): void {
    this.clearTargets();
    // An enemy in reach with no clear line gets a grey "no" sign in place of a ring.
    for (const id of blocked) {
      const token = this.tokens.get(id);
      if (!token) {
        continue;
      }
      const r = CELL * 0.5;
      const k = r * Math.SQRT1_2;
      const sign = this.scene.add.graphics({ x: token.root.x, y: token.root.y });
      sign.lineStyle(7, COLOR.hull, 0.85);
      sign.strokeCircle(0, 0, r);
      sign.lineBetween(-k, k, k, -k);
      sign.lineStyle(4, COLOR.steel, 1);
      sign.strokeCircle(0, 0, r);
      sign.lineBetween(-k, k, k, -k);
      this.layers.marks.add(sign);
      this.noLine.push(sign);
    }
    if (ids.includes(RAT_TARGET)) {
      // The rat's ring rides along with it.
      this.ratRing = this.scene.add.circle(this.rat.x, this.rat.y - 12, CELL * 0.34).setStrokeStyle(4, color, 0.95);
      this.layers.marks.add(this.ratRing);
    }
    for (const id of ids) {
      const token = this.tokens.get(id);
      if (!token) {
        continue;
      }
      const ring = this.scene.add.circle(token.root.x, token.root.y, CELL * 0.5).setStrokeStyle(4, color, 0.95);
      this.layers.marks.add(ring);
      this.scene.tweens.add({ targets: ring, scale: 1.16, alpha: 0.55, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.marks.set(id, ring);
    }
  }

  /** Thickens the ring under the pointer. */
  hoverTarget(id: number | null): void {
    for (const [markId, ring] of this.marks) {
      ring.setStrokeStyle(markId === id ? 8 : 4, ring.strokeColor, 0.95);
    }
    this.ratRing?.setStrokeStyle(id === RAT_TARGET ? 8 : 4, this.ratRing.strokeColor, 0.95);
  }

  clearTargets(): void {
    for (const ring of this.marks.values()) {
      this.scene.tweens.killTweensOf(ring);
      ring.destroy();
    }
    this.marks.clear();
    this.ratRing?.destroy();
    this.ratRing = null;
    this.noLine.forEach((sign) => sign.destroy());
    this.noLine.length = 0;
    this.showStop(null);
  }

  /**
   * Points out what stops a shot: a red line from the hero to the cell in the way, and a red
   * frame around that cell.  Null takes it away.
   */
  showStop(at: { x: number; y: number } | null): void {
    const key = at ? `${at.x},${at.y}` : '';
    if (key === this.stopKey) {
      return;
    }
    this.stopKey = key;
    if (this.stopMark) {
      this.scene.tweens.killTweensOf(this.stopMark);
      this.stopMark.destroy();
      this.stopMark = null;
    }
    if (!at) {
      return;
    }
    const from = this.cellCenter(this.world.hero.x, this.world.hero.y);
    const to = this.cellCenter(at.x, at.y);
    const mark = this.scene.add.graphics();
    mark.lineStyle(4, COLOR.ruby, 0.9);
    mark.lineBetween(from.x, from.y, to.x, to.y);
    mark.lineStyle(5, COLOR.ruby, 1);
    mark.strokeRoundedRect(to.x - CELL / 2 + 4, to.y - CELL / 2 + 4, CELL - 8, CELL - 8, 8);
    mark.lineBetween(to.x - 13, to.y - 13, to.x + 13, to.y + 13);
    mark.lineBetween(to.x - 13, to.y + 13, to.x + 13, to.y - 13);
    this.layers.marks.add(mark);
    this.stopMark = mark;
    this.scene.tweens.add({ targets: mark, alpha: 0.55, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // --- Things that move by themselves ---------------------------------------------------------

  update(delta: number): void {
    this.clock += delta;
    // While the cover key is held, a tall piece that comes into view gets its outline too.
    if (this.coverOn && this.clock >= this.coverDue) {
      this.coverDue = this.clock + 200;
      this.syncCover();
    }
    if (this.clock >= this.shadeDue) {
      this.syncShade();
    }
    for (const light of this.lightViews) {
      if (this.clock >= light.nextFlicker) {
        light.nextFlicker = this.clock + 4500 + Math.random() * 8000;
        this.flicker(light);
      }
    }
    if (!this.ratBusy && this.clock >= this.nextRat) {
      this.runRat();
    }
    if (this.ratRing) {
      // The ring goes when the rat does.
      this.ratRing.setPosition(this.rat.x, this.rat.y - 12).setVisible(this.ratScreen() !== null);
    }
  }

  /** The tube light blinks, and its ting comes from where the fixture hangs. */
  /**
   * The tube drops out and fights its way back on: dark, a weak catch, dark again.  Each catch
   * is a snap in the sound, on the same beat.
   *
   * The flicker is slow on purpose.  Nothing in this game flashes more than three times in a
   * second, which is the common safety line for flashing light.  Keep new effects under it.
   */
  private flicker(light: LightView): void {
    const strikes: { at: number; buzz: number }[] = [];
    const catches = 2 + Math.floor(Math.random() * 2);
    let at = 0;
    const set = (when: number, alpha: number): void => {
      this.scene.time.delayedCall(when, () => {
        light.pool.setAlpha(alpha);
        light.tube?.setTint(alpha < 0.1 ? 0x7d848e : 0xffffff);
      });
    };
    for (let i = 0; i < catches; i += 1) {
      set(at, 0.08);
      at += 230 + Math.random() * 120;
      const hold = 120 + Math.random() * 60;
      set(at, 0.15 + Math.random() * 0.06);
      strikes.push({ at: at / 1000, buzz: hold / 1000 });
      at += hold;
    }
    set(at, POOL_ALPHA);
    this.sound.crackle({ x: light.def.x - 0.5, y: light.def.y - 0.5 }, strikes);
  }

  /** The rat runs along a wall base.  Its skitter follows it. */
  // --- The rat as a target ------------------------------------------------------------------

  /** Where the rat is on screen, or null when no rat is out where the hero can see it. */
  ratScreen(): { x: number; y: number } | null {
    if (!this.ratBusy || !this.rat.visible || this.rat.alpha < 0.5) {
      return null;
    }
    const { grid } = this.world;
    const cx = Math.floor(this.rat.x / CELL);
    const cy = Math.floor((this.rat.y - 6) / CELL);
    if (!grid.inside(cx, cy) || !this.world.seen[grid.index(cx, cy)]) {
      return null;
    }
    const at = { x: this.root.x + this.rat.x, y: this.root.y + this.rat.y - 12 };
    return this.inView(at.x, at.y) ? at : null;
  }

  /** Can a card with this reach be used on the rat right now? */
  ratInReach(reach: number): boolean {
    if (!this.ratScreen()) {
      return false;
    }
    const hero = this.world.hero;
    const { grid } = this.world;
    const cx = Math.floor(this.rat.x / CELL);
    const cy = Math.floor((this.rat.y - 6) / CELL);
    // The same rule as any other shot: in reach, and a clear line to the cell the rat is in.
    return (
      Math.max(Math.abs(this.rat.x / CELL - 0.5 - hero.x), Math.abs(this.rat.y / CELL - 0.5 - hero.y)) <= reach + 0.5 &&
      grid.inside(cx, cy) &&
      grid.sees(hero.x, hero.y, cx, cy)
    );
  }

  /** Is this point on the screen on the rat? */
  ratAt(screenX: number, screenY: number): boolean {
    const at = this.ratScreen();
    return at !== null && Math.hypot(at.x - screenX, at.y - screenY) < CELL * 0.6;
  }

  /** A shot at the rat.  A hit ends its run. */
  shootRat(fromId: number, hit: boolean, color: number): void {
    const from = this.tokens.get(fromId);
    if (!from) {
      return;
    }
    // A miss lands just behind it.
    const to = { x: this.rat.x + (hit ? 0 : this.rat.flipX ? 34 : -34), y: this.rat.y - 12 };
    const g = this.scene.add.graphics();
    g.lineStyle(9, color, 0.35);
    g.lineBetween(from.root.x, from.root.y, to.x, to.y);
    g.lineStyle(3, 0xffffff, 0.95);
    g.lineBetween(from.root.x, from.root.y, to.x, to.y);
    g.setBlendMode(Phaser.BlendModes.ADD);
    this.layers.fx.add(g);
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 190, onComplete: () => g.destroy() });
    const cell = { x: this.rat.x / CELL - 0.5, y: this.rat.y / CELL - 0.5 };
    if (!hit) {
      this.float(cell.x, cell.y - 0.3, 'MISS', FLOAT.miss);
      return;
    }
    this.float(cell.x, cell.y - 0.3, 'ZAP', FLOAT.hit);
    this.sound.squeak(cell);
    this.ratSkitter?.remove();
    this.ratSkitter = null;
    this.ratPause?.remove();
    this.ratPause = null;
    this.scene.tweens.killTweensOf(this.rat);
    const puff = this.scene.add.circle(this.rat.x, this.rat.y - 12, 10).setStrokeStyle(4, COLOR.mustard);
    this.layers.fx.add(puff);
    this.scene.tweens.add({ targets: puff, scale: 2.4, alpha: 0, duration: 300, onComplete: () => puff.destroy() });
    this.scene.tweens.add({
      targets: this.rat,
      alpha: 0,
      duration: 160,
      onComplete: () => {
        this.rat.setVisible(false).stop();
        this.ratBusy = false;
        this.nextRat = this.clock + 9000 + Math.random() * 9000;
      },
    });
  }

  private runRat(): void {
    const runs = this.world.level.ratRuns;
    if (runs.length === 0) {
      this.nextRat = Infinity;
      return;
    }
    this.ratBusy = true;
    const run = runs[Math.floor(Math.random() * runs.length)];
    const leftToRight = Math.random() < 0.5;
    const from = leftToRight ? run.x0 : run.x1;
    const to = leftToRight ? run.x1 : run.x0;
    const y = run.y * CELL;
    // The art faces right.
    this.rat.setFlipX(!leftToRight).setPosition(from * CELL, y).setAlpha(0).setVisible(true);
    this.rat.play('rat-run');
    const speed = 6.5;
    const skitter = this.scene.time.addEvent({
      delay: 130,
      loop: true,
      callback: () => this.sound.skitter({ x: this.rat.x / CELL - 0.5, y: this.rat.y / CELL - 0.5 }),
    });
    this.ratSkitter = skitter;
    // Partway along, the rat freezes for a moment, the way rats do, and then runs on.
    const stop = from + (to - from) * (0.35 + Math.random() * 0.3);
    const leg = (toX: number, onComplete: () => void): void => {
      this.scene.tweens.add({ targets: this.rat, x: toX * CELL, duration: (Math.abs(toX * CELL - this.rat.x) / CELL / speed) * 1000, onComplete });
    };
    this.scene.tweens.add({ targets: this.rat, alpha: 1, duration: 120 });
    leg(stop, () => {
      this.rat.anims.pause();
      skitter.paused = true;
      this.ratPause = this.scene.time.delayedCall(1400 + Math.random() * 900, () => {
        this.ratPause = null;
        this.rat.anims.resume();
        skitter.paused = false;
        leg(to, () => {
          skitter.remove();
          this.ratSkitter = null;
          this.scene.tweens.add({ targets: this.rat, alpha: 0, duration: 120, onComplete: () => this.rat.setVisible(false).stop() });
          this.ratBusy = false;
          this.nextRat = this.clock + 7000 + Math.random() * 9000;
        });
      });
    });
  }

  destroy(): void {
    this.clearTargets();
    this.root.destroy();
  }
}

/** Room around the piece on its outline canvas, in canvas pixels, for the glow. */
const COVER_MARGIN = 36;

/**
 * The glowing outline of one piece, drawn once and kept: a soft cyan halo and a bright line
 * that hugs the piece, with the piece itself cut out so that only the outline is left.
 */
function coverTexture(scene: Phaser.Scene, art: string, displayWidth: number): string {
  const key = `cover-${art}-${Math.round(displayWidth)}`;
  if (scene.textures.exists(key)) {
    return key;
  }
  const source = scene.textures.get(art).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
  // Twice the size on screen, so the line stays crisp when the window is large.
  const w = Math.round(displayWidth * 2);
  const h = Math.round((source.height / source.width) * w);
  const width = w + COVER_MARGIN * 2;
  const height = h + COVER_MARGIN * 2;
  const blank = (): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return [canvas, canvas.getContext('2d') as CanvasRenderingContext2D];
  };
  // The piece as a flat shape in one color.
  const shape = (color: string): HTMLCanvasElement => {
    const [canvas, ctx] = blank();
    ctx.drawImage(source, COVER_MARGIN, COVER_MARGIN, w, h);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    return canvas;
  };
  const [canvas, ctx] = blank();
  const halo = shape(CSS.cyan);
  ctx.shadowColor = CSS.cyan;
  ctx.shadowBlur = 20;
  ctx.drawImage(halo, 0, 0);
  ctx.drawImage(halo, 0, 0);
  ctx.shadowBlur = 0;
  // The line: the shape stamped in a ring, a wide cyan one and a thin pale one inside it.
  const ring = (stamp: HTMLCanvasElement, radius: number): void => {
    for (let i = 0; i < 24; i += 1) {
      const angle = (i / 24) * Math.PI * 2;
      ctx.drawImage(stamp, Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
  };
  ring(halo, 7);
  ring(shape('#eaffff'), 3.5);
  // Cut the piece out, so the outline never tints the piece or a head standing by it.
  ctx.globalCompositeOperation = 'destination-out';
  const cut = shape('#000000');
  ctx.drawImage(cut, 0, 0);
  ctx.drawImage(cut, 0, 0);
  scene.textures.addCanvas(key, canvas);
  return key;
}

export const FLOAT = { hit: CSS.mustard, hurt: CSS.ruby, block: CSS.cyan, miss: CSS.steel, heal: CSS.green };
