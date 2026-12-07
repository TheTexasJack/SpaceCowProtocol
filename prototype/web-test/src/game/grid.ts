import { isTall } from '../data/props';
import type { LevelDef, PropDef, TrapKind } from '../data/types';

export type Tile = 'void' | 'floor' | 'wall' | 'door';

export interface Door {
  id: number;
  cells: number[];
  open: boolean;
  /** A locked door opens for a key and for nothing else. */
  locked: boolean;
  /** The trap on it, if it has one left to go off. */
  trap: TrapKind | null;
}

export interface Prop {
  id: number;
  def: PropDef;
  cells: number[];
  /** A tall piece stops a line of sight and a shot.  From the height table in props.ts. */
  tall: boolean;
  /** True once its loot has been taken. */
  opened: boolean;
  /** A container: it has something inside.  It opens with the interact key. */
  container: boolean;
  locked: boolean;
  /** The trap on it, if it has one left to go off. */
  trap: TrapKind | null;
}

/** The four straight steps, then the four diagonal steps. */
export const STEPS_4: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
export const STEPS_8: readonly (readonly [number, number])[] = [
  ...STEPS_4,
  [1, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
];

/**
 * The map of one level: tiles, doors, and furniture.
 * It knows what blocks a step and what blocks a line of sight.  It knows nothing about actors.
 */
export class Grid {
  readonly width: number;
  readonly height: number;
  readonly tiles: Tile[];
  readonly doors: Door[] = [];
  readonly props: Prop[] = [];
  /** For each cell, the door on it, or -1. */
  readonly doorAt: Int16Array;
  /** For each cell, the prop on it, or -1. */
  readonly propAt: Int16Array;

  constructor(level: LevelDef) {
    this.height = level.map.length;
    this.width = Math.max(...level.map.map((row) => row.length));
    this.tiles = new Array<Tile>(this.width * this.height).fill('void');
    this.doorAt = new Int16Array(this.width * this.height).fill(-1);
    this.propAt = new Int16Array(this.width * this.height).fill(-1);

    level.map.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        const ch = row[x];
        const tile: Tile = ch === '#' ? 'wall' : ch === '.' ? 'floor' : ch === 'D' ? 'door' : 'void';
        this.tiles[this.index(x, y)] = tile;
      }
    });

    // Door cells that touch each other make one door.
    for (let i = 0; i < this.tiles.length; i += 1) {
      if (this.tiles[i] !== 'door' || this.doorAt[i] >= 0) {
        continue;
      }
      const door: Door = { id: this.doors.length, cells: [], open: false, locked: false, trap: null };
      const stack = [i];
      this.doorAt[i] = door.id;
      while (stack.length > 0) {
        const cell = stack.pop() as number;
        door.cells.push(cell);
        const cx = cell % this.width;
        const cy = Math.floor(cell / this.width);
        for (const [dx, dy] of STEPS_4) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (!this.inside(nx, ny)) {
            continue;
          }
          const n = this.index(nx, ny);
          if (this.tiles[n] === 'door' && this.doorAt[n] < 0) {
            this.doorAt[n] = door.id;
            stack.push(n);
          }
        }
      }
      door.cells.sort((a, b) => a - b);
      this.doors.push(door);
    }

    for (const def of level.doors ?? []) {
      const door = this.inside(def.x, def.y) ? this.doorOn(def.x, def.y) : null;
      if (!door) {
        throw new Error(`No door at ${def.x},${def.y}`);
      }
      door.locked = def.locked ?? false;
      door.trap = def.trap ?? null;
    }

    level.props.forEach((def) => {
      const prop: Prop = {
        id: this.props.length,
        def,
        cells: [],
        tall: isTall(def.art),
        opened: false,
        container: Boolean(def.loot || def.credits),
        locked: def.locked ?? false,
        trap: def.trap ?? null,
      };
      for (let dy = 0; dy < def.h; dy += 1) {
        for (let dx = 0; dx < def.w; dx += 1) {
          const cell = this.index(def.x + dx, def.y - dy);
          if (this.tiles[cell] !== 'floor') {
            throw new Error(`Prop "${def.art}" at ${def.x},${def.y} does not sit on floor`);
          }
          if (this.propAt[cell] >= 0) {
            throw new Error(`Two props share the cell ${def.x + dx},${def.y - dy}`);
          }
          prop.cells.push(cell);
          this.propAt[cell] = prop.id;
        }
      }
      this.props.push(prop);
    });
  }

  index(x: number, y: number): number {
    return y * this.width + x;
  }

  xOf(cell: number): number {
    return cell % this.width;
  }

  yOf(cell: number): number {
    return Math.floor(cell / this.width);
  }

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  tileAt(x: number, y: number): Tile {
    return this.inside(x, y) ? this.tiles[this.index(x, y)] : 'void';
  }

  /** True for floor and door cells, the cells that belong to the walkable map. */
  isGround(x: number, y: number): boolean {
    const tile = this.tileAt(x, y);
    return tile === 'floor' || tile === 'door';
  }

  doorOn(x: number, y: number): Door | null {
    if (!this.inside(x, y)) {
      return null;
    }
    const id = this.doorAt[this.index(x, y)];
    return id >= 0 ? this.doors[id] : null;
  }

  propOn(x: number, y: number): Prop | null {
    if (!this.inside(x, y)) {
      return null;
    }
    const id = this.propAt[this.index(x, y)];
    return id >= 0 ? this.props[id] : null;
  }

  /** Can something stand here?  Closed doors count as passable only when asked. */
  walkable(x: number, y: number, throughClosedDoors = false): boolean {
    const tile = this.tileAt(x, y);
    if (tile === 'floor') {
      const prop = this.propOn(x, y);
      return !(prop && prop.def.blocksMove);
    }
    if (tile === 'door') {
      return throughClosedDoors || (this.doorOn(x, y) as Door).open;
    }
    return false;
  }

  /** Does this cell stop a line of sight that tries to pass through it? */
  opaque(x: number, y: number): boolean {
    const tile = this.tileAt(x, y);
    if (tile === 'floor') {
      const prop = this.propOn(x, y);
      return Boolean(prop && prop.tall);
    }
    if (tile === 'door') {
      return !(this.doorOn(x, y) as Door).open;
    }
    return true;
  }

  /** Walks a straight line of cells from one cell to another.  True when nothing between them is opaque. */
  private clearLine(x0: number, y0: number, x1: number, y1: number): boolean {
    return this.firstStop(x0, y0, x1, y1) === null;
  }

  /** The first opaque cell on the straight line from one cell to another, or null when the line is clear. */
  private firstStop(x0: number, y0: number, x1: number, y1: number): { x: number; y: number } | null {
    let x = x0;
    let y = y0;
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (x === x1 && y === y1) {
        return null;
      }
      if (!(x === x0 && y === y0) && this.opaque(x, y)) {
        return { x, y };
      }
      const e2 = err * 2;
      if (e2 > -dy) {
        err -= dy;
        x += sx;
      }
      if (e2 < dx) {
        err += dx;
        y += sy;
      }
    }
  }

  /** Line of sight between two cells.  It is the same in both directions. */
  sees(x0: number, y0: number, x1: number, y1: number): boolean {
    return this.clearLine(x0, y0, x1, y1) || this.clearLine(x1, y1, x0, y0);
  }

  /**
   * What stands in the way when one cell cannot see another: the cell that stops the line, and a
   * plain name for it.  Null when the line is clear.
   */
  blocker(x0: number, y0: number, x1: number, y1: number): { x: number; y: number; name: string } | null {
    if (this.sees(x0, y0, x1, y1)) {
      return null;
    }
    const stop = this.firstStop(x0, y0, x1, y1);
    if (!stop) {
      return null;
    }
    const tile = this.tileAt(stop.x, stop.y);
    const prop = this.propOn(stop.x, stop.y);
    const name = tile === 'door' ? 'closed door' : tile === 'floor' && prop ? (prop.def.name ?? 'furniture') : 'wall';
    return { ...stop, name };
  }

  /**
   * Every cell that can be seen from a spot.  Ground cells are checked by line of sight.
   * A wall, a closed door, or a tall prop is seen when it stands next to a seen ground cell,
   * and a prop that covers more than one cell is seen whole.  `range` is how far the eye
   * reaches, in cells.
   */
  visibleFrom(x: number, y: number, range = Infinity): Uint8Array {
    const out = new Uint8Array(this.width * this.height);
    const open: number[] = [];
    for (let cy = 0; cy < this.height; cy += 1) {
      for (let cx = 0; cx < this.width; cx += 1) {
        if (this.tileAt(cx, cy) === 'void') {
          continue;
        }
        if (Math.hypot(cx - x, cy - y) > range + 0.5) {
          continue;
        }
        if (!this.opaque(cx, cy) && this.sees(x, y, cx, cy)) {
          out[this.index(cx, cy)] = 1;
          open.push(this.index(cx, cy));
        }
      }
    }
    out[this.index(x, y)] = 1;
    for (const cell of open) {
      const cx = this.xOf(cell);
      const cy = this.yOf(cell);
      for (const [dx, dy] of STEPS_8) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (this.inside(nx, ny) && this.tileAt(nx, ny) !== 'void' && this.opaque(nx, ny)) {
          out[this.index(nx, ny)] = 1;
        }
      }
    }
    // A piece of furniture is seen whole.  When any cell of it is in view, all of it is, so a
    // block of lockers never shows half lit.
    for (const prop of this.props) {
      if (prop.cells.length > 1 && prop.cells.some((cell) => out[cell] === 1)) {
        for (const cell of prop.cells) {
          out[cell] = 1;
        }
      }
    }
    return out;
  }

  /**
   * Flood fill from a cell across walkable ground.  Used to tell which cells a sound
   * can reach without passing a closed door.
   */
  reachableFrom(x: number, y: number): Uint8Array {
    const out = new Uint8Array(this.width * this.height);
    if (!this.isGround(x, y)) {
      return out;
    }
    const queue = [this.index(x, y)];
    out[queue[0]] = 1;
    while (queue.length > 0) {
      const cell = queue.shift() as number;
      const cx = this.xOf(cell);
      const cy = this.yOf(cell);
      for (const [dx, dy] of STEPS_4) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (!this.isGround(nx, ny)) {
          continue;
        }
        const door = this.doorOn(nx, ny);
        if (door && !door.open) {
          continue;
        }
        const n = this.index(nx, ny);
        if (!out[n]) {
          out[n] = 1;
          queue.push(n);
        }
      }
    }
    return out;
  }
}
