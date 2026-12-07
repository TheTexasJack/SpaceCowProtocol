import * as Phaser from 'phaser';
import { EFFECTS } from '../data/effects';
import type { EffectDef } from '../data/types';
import { type CardSpec, fitImage } from './cards';
import { COLOR, CSS, DEPTH, FONT_DISPLAY, HAND_H, VIEW_H } from './theme';

/*
 * The hero's active effects.
 *
 * Nathan, 2026-12-07: "Active effects are cards that stack near the hero."  Each one is a small
 * card over the hero's card, with the steps it has left.  A right click or a click opens it.
 * The look and the place are PROVISIONAL.  The cards are drawn in code around the effect's picture.
 */

const W = 66;
const H = 88;
/** The stack starts to the right of the "engaged" tag, on the top edge of the hand strip. */
const LEFT = 206;
const STEP = W + 8;

interface Chip {
  uid: number;
  def: EffectDef;
  root: Phaser.GameObjects.Container;
  count: Phaser.GameObjects.Text;
}

/** What an opened effect card says. */
export function effectSpec(def: EffectDef, stepsLeft: number | null): CardSpec {
  const steps = stepsLeft === null ? 'NO TIMER' : `${stepsLeft} ${stepsLeft === 1 ? 'STEP' : 'STEPS'} LEFT`;
  return {
    face: def.kind === 'burn' ? 'enemy' : 'heal',
    name: def.name,
    label: `ACTIVE EFFECT   ${steps}`,
    art: def.art,
    blocks: [{ label: 'STEPS', value: stepsLeft === null ? '-' : String(stepsLeft) }],
    stats: '',
    rules: def.text,
    short: def.name,
    flavor: def.flavor,
  };
}

export class EffectStack {
  private readonly chips: Chip[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly open: (def: EffectDef, stepsLeft: number | null) => void,
  ) {}

  add(uid: number, effectId: string, stepsLeft: number | null): void {
    const def = EFFECTS[effectId];
    if (!def || this.chips.some((chip) => chip.uid === uid)) {
      return;
    }
    const { scene } = this;
    const edge = def.kind === 'burn' ? COLOR.ruby : COLOR.cyan;
    const plate = scene.add.rectangle(0, 0, W, H, 0x10141f, 0.96).setStrokeStyle(3, edge);
    const art = scene.add.image(0, -8, def.art);
    fitImage(art, W - 14, H - 34);
    const count = scene.add
      .text(0, H / 2 - 14, '', { fontFamily: FONT_DISPLAY, fontSize: '18px', color: CSS.cream, resolution: 2 })
      .setOrigin(0.5);
    const root = scene.add.container(0, 0, [plate, art, count]).setDepth(DEPTH.panels + 3);
    root.setSize(W, H).setInteractive({ useHandCursor: true });
    const chip: Chip = { uid, def, root, count };
    root.on('pointerdown', () => this.open(def, this.stepsOf(chip)));
    this.chips.push(chip);
    this.setSteps(uid, stepsLeft);
    this.layout();
    root.setScale(0.2);
    scene.tweens.add({ targets: root, scale: 1, duration: 200, ease: 'Back.easeOut' });
  }

  private stepsOf(chip: Chip): number | null {
    const n = Number(chip.count.text);
    return chip.count.text === '' || Number.isNaN(n) ? null : n;
  }

  setSteps(uid: number, stepsLeft: number | null): void {
    const chip = this.chips.find((held) => held.uid === uid);
    chip?.count.setText(stepsLeft === null ? '' : String(stepsLeft));
  }

  remove(uid: number): void {
    const at = this.chips.findIndex((held) => held.uid === uid);
    if (at < 0) {
      return;
    }
    const [chip] = this.chips.splice(at, 1);
    chip.root.disableInteractive();
    this.scene.tweens.add({ targets: chip.root, alpha: 0, scale: 0.6, duration: 220, onComplete: () => chip.root.destroy() });
    this.layout();
  }

  private layout(): void {
    this.chips.forEach((chip, i) => {
      chip.root.setPosition(LEFT + W / 2 + i * STEP, VIEW_H - HAND_H - 8 - H / 2);
    });
  }

  destroy(): void {
    this.chips.forEach((chip) => chip.root.destroy());
    this.chips.length = 0;
  }
}
