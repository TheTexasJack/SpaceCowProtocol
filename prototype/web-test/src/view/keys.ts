/*
 * Which key does what, for stepping and waiting.
 *
 * Every step and the wait can be put on other keys from the keys screen (K).
 * The choice is kept in the browser, so it is still there on the next visit.
 * Keys are stored by where they sit on the keyboard (`event.code`), so the
 * layout the player types in does not move them.
 */

export type Action = 'upLeft' | 'up' | 'upRight' | 'left' | 'wait' | 'right' | 'downLeft' | 'down' | 'downRight';

export interface ActionDef {
  id: Action;
  label: string;
  /** The step as [dx, dy], or null for waiting. */
  step: readonly [number, number] | null;
}

/** In the order of a compass rose, top row first.  The keys screen lays them out the same way. */
export const ACTIONS: readonly ActionDef[] = [
  { id: 'upLeft', label: 'Up-left', step: [-1, -1] },
  { id: 'up', label: 'Up', step: [0, -1] },
  { id: 'upRight', label: 'Up-right', step: [1, -1] },
  { id: 'left', label: 'Left', step: [-1, 0] },
  { id: 'wait', label: 'Wait a turn', step: null },
  { id: 'right', label: 'Right', step: [1, 0] },
  { id: 'downLeft', label: 'Down-left', step: [-1, 1] },
  { id: 'down', label: 'Down', step: [0, 1] },
  { id: 'downRight', label: 'Down-right', step: [1, 1] },
];

/** How many keys one action can hold. */
export const SLOTS = 3;

const DEFAULTS: Record<Action, string[]> = {
  upLeft: ['KeyQ', 'Numpad7'],
  up: ['ArrowUp', 'KeyW', 'Numpad8'],
  upRight: ['KeyE', 'Numpad9'],
  left: ['ArrowLeft', 'KeyA', 'Numpad4'],
  wait: ['Space', 'Numpad5'],
  right: ['ArrowRight', 'KeyD', 'Numpad6'],
  downLeft: ['KeyZ', 'Numpad1'],
  down: ['ArrowDown', 'KeyS', 'Numpad2'],
  downRight: ['KeyC', 'Numpad3'],
};

/** Keys the game keeps for itself.  The value finishes the sentence "X is taken by ...". */
export const RESERVED: Record<string, string> = {
  KeyF: 'the fog switch',
  KeyM: 'sound on or off',
  KeyR: 'the interact key',
  KeyB: 'the break-off test switch',
  KeyP: 'the frame rate readout',
  Backslash: 'playing on after the all clear',
  KeyK: 'this screen',
  KeyX: 'the view of what blocks shots',
  Digit8: 'the diagonals switch',
};

const BINDABLE =
  /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Space|Enter|Numpad\w+|Comma|Period|Slash|Semicolon|Quote|BracketLeft|BracketRight|Backslash|Minus|Equal|Backquote)$/;

const NAMES: Record<string, string> = {
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  Space: 'Space',
  Enter: 'Enter',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Minus: '-',
  Equal: '=',
  Backquote: '`',
  NumpadAdd: 'Num +',
  NumpadSubtract: 'Num -',
  NumpadMultiply: 'Num *',
  NumpadDivide: 'Num /',
  NumpadDecimal: 'Num .',
  NumpadEnter: 'Num Enter',
};

/** A short name for a key, for the keys screen and the controls list. */
export function keyName(code: string): string {
  if (NAMES[code]) {
    return NAMES[code];
  }
  if (code.startsWith('Key')) {
    return code.slice(3);
  }
  if (code.startsWith('Digit')) {
    return code.slice(5);
  }
  if (code.startsWith('Numpad')) {
    return `Num ${code.slice(6)}`;
  }
  return code;
}

const STORE = 'spacecow.keys.v1';

/** Well-known sets of four keys, in the order up, left, down, right. */
const STEP_SETS: Record<string, string> = {
  'ArrowUp ArrowLeft ArrowDown ArrowRight': 'Arrows',
  'KeyW KeyA KeyS KeyD': 'WASD',
  'Numpad8 Numpad4 Numpad2 Numpad6': 'Numpad',
};
/** The same for the diagonals, in the order up-left, up-right, down-left, down-right. */
const DIAGONAL_SETS: Record<string, string> = {
  'Numpad7 Numpad9 Numpad1 Numpad3': 'Numpad',
};

export class KeyMap {
  private binds: Record<Action, string[]>;
  private lookup = new Map<string, Action>();

  constructor() {
    this.binds = KeyMap.defaults();
    this.load();
    this.index();
  }

  private static defaults(): Record<Action, string[]> {
    const out = {} as Record<Action, string[]>;
    for (const { id } of ACTIONS) {
      out[id] = [...DEFAULTS[id]];
    }
    return out;
  }

  private index(): void {
    this.lookup.clear();
    for (const { id } of ACTIONS) {
      for (const code of this.binds[id]) {
        this.lookup.set(code, id);
      }
    }
  }

  /** Reads a saved choice.  Anything that does not fit is dropped, and a missing action keeps its default. */
  private load(): void {
    try {
      const raw = window.localStorage.getItem(STORE);
      if (!raw) {
        return;
      }
      const saved = JSON.parse(raw) as Record<string, unknown>;
      const used = new Set<string>();
      for (const { id } of ACTIONS) {
        const list = saved[id];
        if (!Array.isArray(list)) {
          continue;
        }
        const keep: string[] = [];
        for (const code of list) {
          if (typeof code === 'string' && KeyMap.canBind(code) && !used.has(code) && keep.length < SLOTS) {
            keep.push(code);
            used.add(code);
          }
        }
        this.binds[id] = keep;
      }
      // A default left on an action that was not saved must not double up with a saved key.
      for (const { id } of ACTIONS) {
        if (!Array.isArray(saved[id])) {
          this.binds[id] = this.binds[id].filter((code) => !used.has(code));
        }
      }
    } catch {
      // No storage here, or a broken save.  The defaults stand.
      this.binds = KeyMap.defaults();
    }
  }

  private save(): void {
    try {
      window.localStorage.setItem(STORE, JSON.stringify(this.binds));
    } catch {
      // Storage can be switched off.  The keys still hold until the page closes.
    }
  }

  /** May this key be given to a step or the wait? */
  static canBind(code: string): boolean {
    return BINDABLE.test(code) && !RESERVED[code];
  }

  actionFor(code: string): ActionDef | null {
    const id = this.lookup.get(code);
    return id ? (ACTIONS.find((action) => action.id === id) as ActionDef) : null;
  }

  keysFor(action: Action): readonly string[] {
    return this.binds[action];
  }

  /**
   * Puts a key in one of an action's slots.  A key can only do one thing, so it leaves any
   * other slot it was in.  Returns the action it was taken from, if any.
   */
  bind(action: Action, slot: number, code: string): Action | null {
    let takenFrom: Action | null = null;
    for (const { id } of ACTIONS) {
      const at = this.binds[id].indexOf(code);
      if (at >= 0 && !(id === action && at === slot)) {
        this.binds[id].splice(at, 1);
        if (id !== action) {
          takenFrom = id;
        } else if (at < slot) {
          slot -= 1;
        }
      }
    }
    const list = this.binds[action];
    if (slot < list.length) {
      list[slot] = code;
    } else {
      list.push(code);
    }
    this.index();
    this.save();
    return takenFrom;
  }

  /** Empties one slot. */
  clear(action: Action, slot: number): void {
    if (slot < this.binds[action].length) {
      this.binds[action].splice(slot, 1);
      this.index();
      this.save();
    }
  }

  reset(): void {
    this.binds = KeyMap.defaults();
    this.index();
    try {
      window.localStorage.removeItem(STORE);
    } catch {
      // Nothing was saved, so there is nothing to remove.
    }
  }

  // --- Words for the controls list ----------------------------------------------------------

  private describe(actions: Action[], sets: Record<string, string>): string {
    const groups: string[] = [];
    for (let slot = 0; slot < SLOTS; slot += 1) {
      const codes = actions.map((action) => this.binds[action][slot]);
      if (codes.some((code) => !code)) {
        // An uneven row: name whatever keys are there.
        const some = codes.filter(Boolean).map(keyName);
        if (some.length > 0) {
          groups.push(some.join(' '));
        }
        continue;
      }
      groups.push(sets[codes.join(' ')] ?? codes.map(keyName).join(' '));
    }
    if (groups.length === 0) {
      return 'No key set';
    }
    return groups.length === 1 ? groups[0] : `${groups.slice(0, -1).join(', ')} or ${groups[groups.length - 1]}`;
  }

  /** The straight steps, as in "Arrows, WASD or Numpad". */
  stepKeys(): string {
    return this.describe(['up', 'left', 'down', 'right'], STEP_SETS);
  }

  /** The diagonal steps, as in "Q E Z C or Numpad". */
  diagonalKeys(): string {
    return this.describe(['upLeft', 'upRight', 'downLeft', 'downRight'], DIAGONAL_SETS);
  }

  waitKeys(): string {
    const names = this.binds.wait.map(keyName);
    return names.length === 0 ? 'No key set' : names.join(' or ');
  }
}
