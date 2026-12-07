import * as Phaser from 'phaser';
import type { MonsterDef } from '../data/types';
import type { Sound } from './audio';
import { BackCard, MINI_H, MINI_W, MiniCard } from './cards';
import { BOARD, CSS, DEPTH, FONT_BODY, TOP_H } from './theme';

/*
 * The enemy row, along the top of the screen.  It shows who is in the room.
 *
 * Every kind of enemy the hero has seen gets one card, with a count badge.
 * A small card spawns from an enemy's head and flies into the row.  A repeat
 * sighting flies a small card into the card already there and bumps the count.
 * A kill ticks the count down, and the card leaves when the count reaches zero.
 *
 * An enemy that is in the room and has not been seen gets a card too, dealt face
 * down.  When the hero sees that enemy, its card turns over.  A new kind stays in
 * the row as that kind's card.  A known kind flies into the card already there.
 */

interface Slot {
  def: MonsterDef;
  card: MiniCard;
  count: number;
}

/** A face-down card, and the enemy it stands for. */
interface Hidden {
  actor: number;
  card: BackCard;
}

type RowCard = Phaser.GameObjects.Container;

const GAP = 22;
const ROW_Y = TOP_H / 2;
/** How long a card takes to slide to a new place in the row. */
const SLIDE_MS = 220;
/** Half a turn of a card: the back goes edge-on, then the face comes up. */
const TURN_MS = 140;

export class EnemyRow {
  private readonly slots: Slot[] = [];
  private readonly hidden: Hidden[] = [];
  private readonly empty: Phaser.GameObjects.Text;
  /** The slide each card is on, and when it lands.  A card only ever has one. */
  private readonly slides = new Map<RowCard, { tween: Phaser.Tweens.Tween; lands: number }>();
  /** True once the row has been taken down, so a late callback does nothing. */
  private gone = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly sound: Sound,
    private readonly showInfo: (def: MonsterDef) => void,
    private readonly showUnknown: () => void,
  ) {
    this.empty = scene.add
      .text(BOARD.w / 2, ROW_Y, 'No enemies in the room', { fontFamily: FONT_BODY, fontSize: '18px', color: CSS.dim })
      .setOrigin(0.5)
      .setDepth(DEPTH.enemyRow);
  }

  /** Every card in the row from left to right: the kinds the hero has seen, then the face-down cards. */
  private cards(): RowCard[] {
    return [...this.slots.map((slot) => slot.card), ...this.hidden.map((entry) => entry.card)];
  }

  private placeX(index: number, total: number): number {
    const width = total * MINI_W + (total - 1) * GAP;
    return BOARD.w / 2 - width / 2 + MINI_W / 2 + index * (MINI_W + GAP);
  }

  /**
   * Sends a card to a place.  A card that is already on its way is turned toward the new place,
   * and keeps whatever time its flight had left, so two changes close together never fight.
   */
  private slide(card: RowCard, x: number, y: number, duration = SLIDE_MS, ease = 'Cubic.easeOut'): void {
    const now = this.scene.time.now;
    const old = this.slides.get(card);
    let time = duration;
    if (old) {
      old.tween.stop();
      time = Math.max(duration, old.lands - now);
    }
    const tween = this.scene.tweens.add({
      targets: card,
      x,
      y,
      duration: time,
      ease,
      onComplete: () => {
        if (this.slides.get(card)?.tween === tween) {
          this.slides.delete(card);
        }
      },
    });
    this.slides.set(card, { tween, lands: now + time });
  }

  private release(card: RowCard): void {
    this.slides.get(card)?.tween.stop();
    this.slides.delete(card);
  }

  /** Every card slides to its place in the row. */
  private layout(): void {
    if (this.gone) {
      return;
    }
    const cards = this.cards();
    this.empty.setVisible(cards.length === 0);
    cards.forEach((card, index) => this.slide(card, this.placeX(index, cards.length), ROW_Y));
  }

  private homeX(card: RowCard): number {
    const cards = this.cards();
    return this.placeX(cards.indexOf(card), cards.length);
  }

  private addSlot(def: MonsterDef, count: number): Slot {
    const card = new MiniCard(this.scene, def);
    const slot: Slot = { def, card, count };
    this.slots.push(slot);
    card.setCount(count);
    card.setInteractive({ useHandCursor: true });
    card.on('pointerup', () => this.showInfo(def));
    return slot;
  }

  /** True while the row holds a face-down card for this enemy. */
  holds(actor: number): boolean {
    return this.hidden.some((entry) => entry.actor === actor);
  }

  /**
   * An enemy has come into view at a place on the screen.  When the row already holds that
   * enemy's face-down card, the card turns over.  Otherwise a small card flies in from its head.
   */
  discover(def: MonsterDef, from: { x: number; y: number }, newKind: boolean, count: number, actor: number): void {
    const entry = this.hidden.find((h) => h.actor === actor);
    if (entry) {
      this.turnOver(entry, def, count);
      return;
    }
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
          this.bump(existing);
        },
      });
      return;
    }

    // A new kind: a small card spawns from the head, grows, and takes its place in the row.
    const slot = this.addSlot(def, count);
    const card = slot.card;
    card.setPosition(from.x, from.y).setScale(0.14).setDepth(DEPTH.fx);
    this.layout();
    this.slide(card, this.homeX(card), ROW_Y, 520, 'Back.easeOut');
    this.scene.tweens.add({
      targets: card,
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

  /** The count on a kind's card goes to what the rules say, with a pop and a tick. */
  private bump(slot: Slot): void {
    if (!slot.card.active) {
      return;
    }
    slot.card.setCount(slot.count);
    slot.card.popBadge();
    this.sound.countTick();
  }

  /** An enemy nobody has seen is in the room.  Its card is dealt into the row face down. */
  dealUnknown(actor: number): void {
    if (this.holds(actor)) {
      return;
    }
    const card = new BackCard(this.scene);
    this.hidden.push({ actor, card });
    // Dealt from above the row, never from the board.  Where the enemy stands stays unknown.
    card
      .setPosition(BOARD.w - MINI_W, -MINI_H)
      .setAngle(28)
      .setDepth(DEPTH.enemyRow + 1);
    card.setInteractive({ useHandCursor: true });
    card.on('pointerup', () => {
      this.scene.tweens.add({ targets: card, angle: { from: -7, to: 0 }, duration: 280, ease: 'Back.easeOut' });
      this.showUnknown();
    });
    this.layout();
    this.slide(card, this.homeX(card), ROW_Y, 420);
    this.scene.tweens.add({
      targets: card,
      angle: 0,
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => card.setDepth(DEPTH.enemyRow),
    });
  }

  /** A face-down card leaves unturned: its enemy is no longer in the room. */
  dropUnknown(actor: number): void {
    const entry = this.hidden.find((h) => h.actor === actor);
    if (!entry) {
      return;
    }
    this.hidden.splice(this.hidden.indexOf(entry), 1);
    const card = entry.card;
    card.disableInteractive();
    this.release(card);
    this.scene.tweens.add({
      targets: card,
      y: -MINI_H,
      alpha: 0.2,
      duration: 320,
      ease: 'Cubic.easeIn',
      onComplete: () => card.destroy(),
    });
    this.layout();
  }

  /**
   * The hero has seen the enemy behind a face-down card.  The card turns over where it lies.
   * A kind the row has not shown before stays as that kind's card.  A known kind flies into
   * the card already in the row, and the count goes up.
   */
  private turnOver(entry: Hidden, def: MonsterDef, count: number): void {
    this.hidden.splice(this.hidden.indexOf(entry), 1);
    const back = entry.card;
    back.disableInteractive();
    this.release(back);

    const existing = this.slots.find((slot) => slot.def.id === def.id);
    let face: MiniCard;
    let slot: Slot | null = null;
    if (existing) {
      existing.count = count;
      face = new MiniCard(this.scene, def);
      face.setBadgeVisible(false);
    } else {
      slot = this.addSlot(def, count);
      face = slot.card;
    }
    face.setPosition(back.x, back.y).setDepth(DEPTH.enemyRow + 1).setVisible(false);
    face.scaleX = 0;

    // First half of the turn: the back goes edge-on.
    this.scene.tweens.add({
      targets: back,
      scaleX: 0,
      duration: TURN_MS,
      ease: 'Sine.easeIn',
      onComplete: () => {
        this.release(face);
        face.setPosition(back.x, back.y).setVisible(true);
        back.destroy();
        // The row closes up while the face comes up.
        this.layout();
        // Second half: the face comes up.
        this.scene.tweens.add({
          targets: face,
          scaleX: 1,
          duration: TURN_MS,
          ease: 'Sine.easeOut',
          onComplete: () => {
            if (slot) {
              face.setDepth(DEPTH.enemyRow);
              face.popBadge();
              return;
            }
            // A kind the row already shows: the turned card joins it.
            const into = existing as Slot;
            const gone = !into.card.active;
            this.scene.tweens.add({
              targets: face,
              x: gone ? face.x : into.card.x,
              y: gone ? -MINI_H : into.card.y,
              scale: 0.55,
              alpha: 0.3,
              delay: 150,
              duration: 340,
              ease: 'Cubic.easeInOut',
              onComplete: () => {
                face.destroy();
                this.bump(into);
              },
            });
          },
        });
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
    this.release(card);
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
    this.scene.time.delayedCall(300, () => this.layout());
  }

  destroy(): void {
    this.gone = true;
    this.slides.forEach((slide) => slide.tween.stop());
    this.slides.clear();
    this.slots.forEach((slot) => slot.card.destroy());
    this.slots.length = 0;
    this.hidden.forEach((entry) => entry.card.destroy());
    this.hidden.length = 0;
    this.empty.destroy();
  }
}
