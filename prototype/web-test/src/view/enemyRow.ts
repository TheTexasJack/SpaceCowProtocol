import * as Phaser from 'phaser';
import type { MonsterDef } from '../data/types';
import type { Sound } from './audio';
import { MINI_H, MINI_W, MiniCard } from './cards';
import { BOARD, CSS, DEPTH, FONT_BODY, TOP_H } from './theme';

/*
 * The enemy row, along the top of the screen.
 *
 * Every kind of enemy the hero has discovered gets one card, with a count badge.
 * A small card spawns from an enemy's head and flies into the row.  A repeat
 * sighting flies a small card into the card already there and bumps the count.
 * A kill ticks the count down, and the card leaves when the count reaches zero.
 */

interface Slot {
  def: MonsterDef;
  card: MiniCard;
  count: number;
}

const GAP = 22;
const ROW_Y = TOP_H / 2;

export class EnemyRow {
  private readonly slots: Slot[] = [];
  private readonly empty: Phaser.GameObjects.Text;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly sound: Sound,
    private readonly showInfo: (def: MonsterDef) => void,
  ) {
    this.empty = scene.add
      .text(BOARD.w / 2, ROW_Y, 'No enemies in sight', { fontFamily: FONT_BODY, fontSize: '18px', color: CSS.dim })
      .setOrigin(0.5)
      .setDepth(DEPTH.enemyRow);
  }

  private slotX(index: number, total: number): number {
    const width = total * MINI_W + (total - 1) * GAP;
    return BOARD.w / 2 - width / 2 + MINI_W / 2 + index * (MINI_W + GAP);
  }

  private layout(skip: Slot | null): void {
    this.empty.setVisible(this.slots.length === 0);
    this.slots.forEach((slot, index) => {
      if (slot === skip) {
        return;
      }
      this.scene.tweens.add({
        targets: slot.card,
        x: this.slotX(index, this.slots.length),
        y: ROW_Y,
        duration: 220,
        ease: 'Cubic.easeOut',
      });
    });
  }

  /** An enemy has come into view at a place on the screen. */
  discover(def: MonsterDef, from: { x: number; y: number }, newKind: boolean, count: number): void {
    const existing = this.slots.find((slot) => slot.def.id === def.id);
    if (existing && !newKind) {
      // A repeat sighting: a small card flies into the card already in the row.
      existing.count = count;
      const ghost = this.scene.add
        .image(from.x, from.y, 'minicard-enemy')
        .setDisplaySize(MINI_W * 0.16, MINI_H * 0.16)
        .setDepth(DEPTH.fx);
      this.scene.tweens.add({
        targets: ghost,
        x: existing.card.x,
        y: existing.card.y,
        displayWidth: MINI_W * 0.6,
        displayHeight: MINI_H * 0.6,
        duration: 430,
        ease: 'Cubic.easeInOut',
        onComplete: () => {
          ghost.destroy();
          existing.card.setCount(existing.count);
          existing.card.popBadge();
          this.sound.countTick();
        },
      });
      return;
    }

    // A new kind: a small card spawns from the head, grows, and takes its place in the row.
    const card = new MiniCard(this.scene, def);
    const slot: Slot = { def, card, count };
    this.slots.push(slot);
    card.setPosition(from.x, from.y).setScale(0.14).setDepth(DEPTH.fx);
    card.setCount(count);
    card.setInteractive({ useHandCursor: true });
    card.on('pointerup', () => this.showInfo(def));
    this.layout(slot);
    this.scene.tweens.add({
      targets: card,
      x: this.slotX(this.slots.length - 1, this.slots.length),
      y: ROW_Y,
      scale: 1,
      duration: 520,
      ease: 'Back.easeOut',
      onComplete: () => {
        card.setDepth(DEPTH.enemyRow);
        card.setCount(slot.count);
        card.popBadge();
      },
    });
  }

  /** One enemy of a kind is down.  The count ticks, and the card leaves at zero. */
  kill(kind: string, count: number): void {
    const slot = this.slots.find((s) => s.def.id === kind);
    if (!slot) {
      return;
    }
    slot.count = count;
    slot.card.setCount(count);
    slot.card.popBadge();
    this.sound.countTick();
    if (count > 0) {
      return;
    }
    this.slots.splice(this.slots.indexOf(slot), 1);
    const card = slot.card;
    card.disableInteractive();
    this.sound.cardLeave();
    // PROVISIONAL exit: the card tips and flies off the top of the screen.
    this.scene.tweens.killTweensOf(card);
    this.scene.tweens.add({
      targets: card,
      y: -MINI_H,
      x: card.x + 60,
      angle: 28,
      alpha: 0.2,
      delay: 220,
      duration: 460,
      ease: 'Back.easeIn',
      onComplete: () => card.destroy(),
    });
    this.scene.time.delayedCall(300, () => this.layout(null));
  }

  destroy(): void {
    this.slots.forEach((slot) => slot.card.destroy());
    this.slots.length = 0;
    this.empty.destroy();
  }
}
