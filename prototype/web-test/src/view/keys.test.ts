import { describe, expect, test } from 'vitest';
import { KeyMap, keyName } from './keys';

/*
 * Checks on the key map.  They run in Node, where there is no browser storage,
 * so every map here starts from the first keys.
 */

describe('the key map', () => {
  test('the first keys: arrows, WASD and the numpad step, Q E Z C step on the diagonals, Space waits', () => {
    const keys = new KeyMap();
    expect(keys.actionFor('ArrowUp')?.step).toEqual([0, -1]);
    expect(keys.actionFor('KeyA')?.step).toEqual([-1, 0]);
    expect(keys.actionFor('Numpad2')?.step).toEqual([0, 1]);
    expect(keys.actionFor('KeyQ')?.step).toEqual([-1, -1]);
    expect(keys.actionFor('KeyE')?.step).toEqual([1, -1]);
    expect(keys.actionFor('KeyZ')?.step).toEqual([-1, 1]);
    expect(keys.actionFor('KeyC')?.step).toEqual([1, 1]);
    expect(keys.actionFor('Space')?.id).toBe('wait');
    expect(keys.actionFor('KeyP')).toBeNull();
    expect(keys.stepKeys()).toBe('Arrows, WASD or Numpad');
    expect(keys.diagonalKeys()).toBe('Q E Z C or Numpad');
    expect(keys.waitKeys()).toBe('Space or Num 5');
  });

  test('a key put on a new step leaves the step it was on', () => {
    const keys = new KeyMap();
    expect(keys.bind('upLeft', 0, 'KeyU')).toBeNull();
    expect(keys.actionFor('KeyU')?.id).toBe('upLeft');
    expect(keys.actionFor('KeyQ')).toBeNull();
    // E moves from up-right to up-left's second place.
    expect(keys.bind('upLeft', 1, 'KeyE')).toBe('upRight');
    expect(keys.actionFor('KeyE')?.id).toBe('upLeft');
    expect(keys.keysFor('upRight')).toEqual(['Numpad9']);
    expect(keys.keysFor('upLeft')).toEqual(['KeyU', 'KeyE']);
  });

  test('a place can be emptied, and one press puts every key back', () => {
    const keys = new KeyMap();
    keys.clear('wait', 0);
    expect(keys.actionFor('Space')).toBeNull();
    expect(keys.waitKeys()).toBe('Num 5');
    keys.bind('down', 2, 'KeyX');
    keys.reset();
    expect(keys.actionFor('Space')?.id).toBe('wait');
    expect(keys.actionFor('KeyX')).toBeNull();
    expect(keys.keysFor('down')).toEqual(['ArrowDown', 'KeyS', 'Numpad2']);
  });

  test('the keys the game keeps cannot be given away', () => {
    for (const code of ['KeyF', 'KeyM', 'KeyR', 'KeyK', 'KeyX', 'Digit8', 'Escape', 'Tab', 'ShiftLeft', 'F5']) {
      expect(KeyMap.canBind(code), code).toBe(false);
    }
    for (const code of ['KeyU', 'Digit1', 'Numpad7', 'Comma', 'ArrowLeft', 'Space']) {
      expect(KeyMap.canBind(code), code).toBe(true);
    }
  });

  test('key names read plainly', () => {
    expect(keyName('KeyQ')).toBe('Q');
    expect(keyName('ArrowLeft')).toBe('Left');
    expect(keyName('Numpad7')).toBe('Num 7');
    expect(keyName('Digit3')).toBe('3');
    expect(keyName('Comma')).toBe(',');
  });
});
