import * as Phaser from 'phaser';
import type { Sound } from './audio';
import { ACTIONS, KeyMap, RESERVED, SLOTS, keyName, type Action } from './keys';
import { BOARD, COLOR, CSS, DEPTH, FONT_BODY, FONT_DISPLAY, VIEW_H, VIEW_W } from './theme';

/*
 * The keys screen.  Nine boxes laid out like a compass rose: the eight steps
 * around the edge and the wait in the middle.  Each box holds up to three keys.
 * Click a key, then press the new one.
 *
 * The layout and look are a PLACEHOLDER, drawn in code like the card frames.
 */

const CELL_W = 300;
const CELL_H = 150;
const GAP = 16;
const CHIP_W = 84;
const CHIP_H = 46;

interface Chip {
  action: Action;
  slot: number;
  box: Phaser.GameObjects.Rectangle;
  text: Phaser.GameObjects.Text;
}

export class KeysPanel {
  private readonly root: Phaser.GameObjects.Container;
  private readonly chips: Chip[] = [];
  private readonly note: Phaser.GameObjects.Text;
  private listening: Chip | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly keys: KeyMap,
    private readonly sound: Sound,
    /** Called after every change, so the controls list can follow. */
    private readonly onChange: () => void,
    private readonly onClose: () => void,
  ) {
    const cx = BOARD.w / 2;
    const cy = VIEW_H / 2;
    const parts: Phaser.GameObjects.GameObject[] = [];

    const shade = scene.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x04060b, 0.78).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.listen(null));
    const plate = scene.add.rectangle(cx, cy, 1010, 790, COLOR.panel, 1).setStrokeStyle(3, COLOR.orange).setInteractive();
    plate.on('pointerdown', () => this.listen(null));
    parts.push(shade, plate);

    parts.push(
      scene.add.text(cx, cy - 358, 'KEYS', { fontFamily: FONT_DISPLAY, fontSize: '40px', color: CSS.cream }).setOrigin(0.5),
      scene.add
        .text(cx, cy - 312, 'Click a key, then press the new one.  Backspace empties it.  Esc backs out.', {
          fontFamily: FONT_BODY,
          fontSize: '18px',
          color: '#b9c1cf',
        })
        .setOrigin(0.5),
    );

    const left = cx - (CELL_W * 3 + GAP * 2) / 2;
    const top = cy - 282;
    ACTIONS.forEach((action, i) => {
      const x = left + (i % 3) * (CELL_W + GAP);
      const y = top + Math.floor(i / 3) * (CELL_H + GAP);
      const box = scene.add
        .rectangle(x, y, CELL_W, CELL_H, COLOR.navy, 1)
        .setOrigin(0)
        .setStrokeStyle(2, action.step ? COLOR.panelEdge : COLOR.steelDark);
      const label = scene.add.text(x + 16, y + 14, action.label, { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.cream });
      // A small arrow in the corner of the box shows which way the step goes.
      const mark = scene.add.graphics();
      if (action.step) {
        const [dx, dy] = action.step;
        const mx = x + CELL_W - 34;
        const my = y + 30;
        const angle = Math.atan2(dy, dx);
        const tip = { x: mx + Math.cos(angle) * 14, y: my + Math.sin(angle) * 14 };
        const tail = { x: mx - Math.cos(angle) * 14, y: my - Math.sin(angle) * 14 };
        mark.lineStyle(4, COLOR.orange, 1);
        mark.lineBetween(tail.x, tail.y, tip.x, tip.y);
        mark.fillStyle(COLOR.orange, 1);
        mark.fillTriangle(
          tip.x + Math.cos(angle) * 8,
          tip.y + Math.sin(angle) * 8,
          tip.x + Math.cos(angle + 2.4) * 11,
          tip.y + Math.sin(angle + 2.4) * 11,
          tip.x + Math.cos(angle - 2.4) * 11,
          tip.y + Math.sin(angle - 2.4) * 11,
        );
      } else {
        mark.lineStyle(4, COLOR.steel, 1);
        mark.strokeCircle(x + CELL_W - 34, y + 30, 11);
      }
      parts.push(box, label, mark);

      for (let slot = 0; slot < SLOTS; slot += 1) {
        const chipX = x + 14 + CHIP_W / 2 + slot * (CHIP_W + 10);
        const chipY = y + 102;
        const chipBox = scene.add
          .rectangle(chipX, chipY, CHIP_W, CHIP_H, COLOR.hull, 1)
          .setStrokeStyle(2, COLOR.steelDark)
          .setInteractive({ useHandCursor: true });
        const chipText = scene.add
          .text(chipX, chipY, '', { fontFamily: FONT_BODY, fontSize: '17px', fontStyle: 'bold', color: CSS.cream })
          .setOrigin(0.5);
        const chip: Chip = { action: action.id, slot, box: chipBox, text: chipText };
        chipBox.on('pointerdown', (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
          event.stopPropagation();
          this.sound.cardPick();
          this.listen(this.listening === chip ? null : chip);
        });
        this.chips.push(chip);
        parts.push(chipBox, chipText);
      }
    });

    this.note = scene.add.text(cx, cy + 236, '', { fontFamily: FONT_BODY, fontSize: '18px', color: CSS.mustard }).setOrigin(0.5);
    parts.push(this.note);

    const button = (x: number, text: string, color: number, act: () => void): void => {
      const box = scene.add
        .rectangle(x, cy + 312, 300, 56, COLOR.navy, 1)
        .setStrokeStyle(3, color)
        .setInteractive({ useHandCursor: true });
      const label = scene.add.text(x, cy + 312, text, { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.cream }).setOrigin(0.5);
      box.on('pointerdown', (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
        event.stopPropagation();
        act();
      });
      parts.push(box, label);
    };
    button(cx - 170, 'Back to the first keys', COLOR.steel, () => {
      this.keys.reset();
      this.sound.cardBack();
      this.listen(null);
      this.say('Every key is back where it started.');
      this.refresh();
      this.onChange();
    });
    button(cx + 170, 'Done', COLOR.mustard, () => this.onClose());
    parts.push(
      scene.add
        .text(cx, cy + 366, 'Your keys are kept in this browser.  F, M, R, K and 8 belong to the game.', {
          fontFamily: FONT_BODY,
          fontSize: '15px',
          color: CSS.dim,
        })
        .setOrigin(0.5),
    );

    this.root = scene.add.container(0, 0, parts).setDepth(DEPTH.popup);
    this.refresh();
  }

  private say(text: string): void {
    this.note.setText(text);
  }

  /** Fills in every chip from the key map. */
  private refresh(): void {
    for (const chip of this.chips) {
      const code = this.keys.keysFor(chip.action)[chip.slot];
      const waiting = chip === this.listening;
      chip.text.setText(waiting ? '...' : code ? keyName(code) : '+');
      chip.text.setColor(waiting ? CSS.mustard : code ? CSS.cream : CSS.dim);
      chip.box.setStrokeStyle(waiting ? 3 : 2, waiting ? COLOR.mustard : code ? COLOR.steel : COLOR.steelDark);
    }
  }

  private listen(chip: Chip | null): void {
    this.listening = chip;
    if (chip) {
      const label = ACTIONS.find((action) => action.id === chip.action)?.label ?? '';
      this.say(`Press a key for "${label}".`);
    } else {
      this.say('');
    }
    this.refresh();
  }

  /** Every key press comes here while the screen is up. */
  key(event: KeyboardEvent): void {
    const chip = this.listening;
    if (!chip) {
      if (event.code === 'Escape' || event.code === 'KeyK' || event.code === 'Enter') {
        this.onClose();
      }
      return;
    }
    if (event.code === 'Escape') {
      this.listen(null);
      return;
    }
    if (event.code === 'Backspace' || event.code === 'Delete') {
      this.keys.clear(chip.action, chip.slot);
      this.sound.cardBack();
      this.listen(null);
      this.onChange();
      return;
    }
    if (RESERVED[event.code]) {
      this.sound.bump();
      this.say(`${keyName(event.code)} is taken by ${RESERVED[event.code]}.  Press another key.`);
      return;
    }
    if (!KeyMap.canBind(event.code)) {
      this.sound.bump();
      this.say('That key cannot be used.  Press another key.');
      return;
    }
    const from = this.keys.bind(chip.action, chip.slot, event.code);
    this.sound.cardPick();
    this.listening = null;
    const label = ACTIONS.find((action) => action.id === chip.action)?.label ?? '';
    const lost = from ? ACTIONS.find((action) => action.id === from)?.label : null;
    this.say(lost ? `${keyName(event.code)} now does "${label}".  It no longer does "${lost}".` : `${keyName(event.code)} now does "${label}".`);
    this.refresh();
    this.onChange();
  }

  destroy(): void {
    this.root.destroy();
  }
}
