import * as Phaser from 'phaser';
import type { Actor, Card } from '../game/world';
import type { Sound } from './audio';
import { CARD_H, CARD_W, CardView, gearSpec, heroSpec, heroStats } from './cards';
import { BOARD, COLOR, CSS, DEPTH, FONT_DISPLAY, HAND_H, VIEW_H } from './theme';

/*
 * The hand, along the bottom of the screen.
 *
 * The hand is the hero.  The hero's card sits at the left, and the stack of gear
 * trails off it to the right.  There is no deck.
 *
 * To use a card, drag it onto a target.  The backup is to click the card and then
 * click the target.  Both end in the same call to the game.
 */

/** What the hand needs from the game. */
export interface HandHost {
  /** True while the game is busy and cards must not be played. */
  locked(): boolean;
  validTargets(cardUid: number): number[];
  /** The actor under a point on the screen, or null. */
  targetAt(x: number, y: number): number | null;
  use(cardUid: number, targetId: number): void;
  showTargets(ids: number[], color: number): void;
  hoverTarget(id: number | null): void;
  clearTargets(): void;
  heroInfo(): void;
  hint(text: string | null): void;
}

const REST = 0.6;
const HOVER = 0.84;
const DRAG = 0.4;
const STEP_X = 188;
const LEFT = 28;
const REST_Y = VIEW_H - HAND_H + 16 + (CARD_H * REST) / 2;
const HOVER_Y = VIEW_H - (CARD_H * HOVER) / 2 - 10;
/** A press that moves this far becomes a drag. */
const DRAG_START = 12;

interface Entry {
  /** The card's uid, or -1 for the hero's own card. */
  uid: number;
  card: Card | null;
  view: CardView;
  tag: Phaser.GameObjects.Container | null;
  outline: Phaser.GameObjects.Graphics;
}

export class HandView {
  private readonly entries: Entry[] = [];
  private hovered: Entry | null = null;
  private selected: Entry | null = null;
  private dragging: Entry | null = null;
  private press: { entry: Entry; x: number; y: number } | null = null;
  private readonly reticle: Phaser.GameObjects.Arc;
  private readonly onMove: (pointer: Phaser.Input.Pointer) => void;
  private readonly onUp: (pointer: Phaser.Input.Pointer) => void;
  private readonly onDown: (pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => void;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Actor,
    private readonly host: HandHost,
    private readonly sound: Sound,
  ) {
    const heroView = new CardView(scene, heroSpec(hero.hero!, hero.body));
    this.entries.push(this.makeEntry(-1, null, heroView));
    hero.hand.forEach((card) => this.entries.push(this.makeEntry(card.uid, card, new CardView(scene, gearSpec(card.gear)))));
    this.reticle = scene.add.circle(0, 0, 13).setStrokeStyle(3, COLOR.cream).setDepth(DEPTH.drag + 1).setVisible(false);

    this.onMove = (pointer) => this.pointerMove(pointer);
    this.onUp = (pointer) => this.pointerUp(pointer);
    this.onDown = (pointer, over) => this.pointerDown(pointer, over);
    scene.input.on('pointermove', this.onMove);
    scene.input.on('pointerup', this.onUp);
    scene.input.on('pointerupoutside', this.onUp);
    scene.input.on('pointerdown', this.onDown);

    this.layout(false);
    this.markReady();
  }

  private makeEntry(uid: number, card: Card | null, view: CardView): Entry {
    const outline = this.scene.add.graphics();
    outline.lineStyle(8, COLOR.mustard, 1);
    outline.strokeRoundedRect(-CARD_W / 2 - 4, -CARD_H / 2 - 4, CARD_W + 8, CARD_H + 8, 24);
    outline.setVisible(false);
    view.addAt(outline, 0);

    let tag: Phaser.GameObjects.Container | null = null;
    if (card && card.gear.effect.type === 'attack' && card.gear.effect.reach === 1) {
      // Marks the melee card a bump uses.  PROVISIONAL.
      const pill = this.scene.add.rectangle(0, 0, 92, 30, COLOR.brown).setStrokeStyle(2, COLOR.mustard);
      const text = this.scene.add
        .text(0, 0, 'BUMP', { fontFamily: FONT_DISPLAY, fontSize: '18px', color: CSS.mustard, resolution: 2 })
        .setOrigin(0.5);
      tag = this.scene.add.container(0, -CARD_H / 2 - 4, [pill, text]).setVisible(false);
      view.add(tag);
    }

    const entry: Entry = { uid, card, view, tag, outline };
    view.setScale(REST);
    view.setInteractive({ useHandCursor: true });
    view.on('pointerover', () => this.hover(entry));
    view.on('pointerout', () => this.unhover(entry));
    view.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.cardDown(entry, pointer));
    return entry;
  }

  // --- Layout -------------------------------------------------------------------------------

  private slotX(index: number): number {
    // The stack tightens when it would run off the board's width.
    const room = BOARD.w - LEFT * 2 - CARD_W * REST;
    const step = Math.min(STEP_X, room / Math.max(1, this.entries.length - 1));
    return LEFT + (CARD_W * REST) / 2 + index * step;
  }

  /** Sends every card to its place in the stack. */
  layout(animate: boolean): void {
    this.entries.forEach((entry, index) => {
      if (entry === this.dragging) {
        return;
      }
      const raised = entry === this.hovered || entry === this.selected;
      const x = this.slotX(index);
      const y = raised ? HOVER_Y : REST_Y;
      const scale = raised ? HOVER : REST;
      entry.view.setDepth(DEPTH.hand + index + (raised ? 60 : 0));
      entry.view.setAlpha(1).setAngle(0);
      this.scene.tweens.killTweensOf(entry.view);
      if (animate) {
        this.scene.tweens.add({ targets: entry.view, x, y, scale, duration: 150, ease: 'Cubic.easeOut' });
      } else {
        entry.view.setPosition(x, y).setScale(scale);
      }
    });
  }

  /** The melee card nearest the hero is the one a bump uses.  It carries a small tag. */
  private markReady(): void {
    let found = false;
    for (const entry of this.entries) {
      if (entry.tag) {
        entry.tag.setVisible(!found);
        found = true;
      }
    }
  }

  private find(uid: number): Entry | undefined {
    return this.entries.find((entry) => entry.uid === uid);
  }

  /** Is this point on the hero's own card?  A canister dropped there heals the hero. */
  onHeroCard(x: number, y: number): boolean {
    const view = this.entries[0].view;
    const w = (CARD_W * view.scale) / 2;
    const h = (CARD_H * view.scale) / 2;
    return x >= view.x - w && x <= view.x + w && y >= view.y - h && y <= view.y + h;
  }

  heroCardSpot(): { x: number; y: number } {
    const view = this.entries[0].view;
    return { x: view.x, y: view.y - 30 };
  }

  // --- Pointer ------------------------------------------------------------------------------

  private hover(entry: Entry): void {
    if (this.dragging || this.selected || this.host.locked()) {
      return;
    }
    this.hovered = entry;
    this.layout(true);
  }

  private unhover(entry: Entry): void {
    if (this.hovered === entry) {
      this.hovered = null;
      if (!this.dragging) {
        this.layout(true);
      }
    }
  }

  private cardDown(entry: Entry, pointer: Phaser.Input.Pointer): void {
    if (this.host.locked() || pointer.button !== 0) {
      return;
    }
    // With a card already picked, a click on the hero's card is a click on a target.
    if (this.selected && entry.uid === -1) {
      this.tryUse(this.selected, this.hero.id);
      return;
    }
    this.press = { entry, x: pointer.x, y: pointer.y };
  }

  private pointerDown(pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (pointer.button !== 0) {
      this.cancel();
      return;
    }
    if (!this.selected || this.host.locked()) {
      return;
    }
    if (over.some((object) => this.entries.some((entry) => entry.view === object))) {
      return;
    }
    // Click a card, then click the target.
    const target = this.host.targetAt(pointer.x, pointer.y);
    if (target === null) {
      this.cancel();
    } else {
      this.tryUse(this.selected, target);
    }
  }

  private pointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.press && !this.dragging && this.press.entry.card) {
      const moved = Math.hypot(pointer.x - this.press.x, pointer.y - this.press.y);
      if (moved > DRAG_START && !this.host.locked()) {
        this.startDrag(this.press.entry);
      }
    }
    if (this.dragging) {
      const view = this.dragging.view;
      // The card floats above the pointer, so the target under it stays in sight.
      view.setPosition(pointer.x, pointer.y - (CARD_H * DRAG) / 2 - 20);
      this.reticle.setPosition(pointer.x, pointer.y);
      this.host.hoverTarget(this.targetUnder(pointer));
    } else if (this.selected) {
      this.host.hoverTarget(this.targetUnder(pointer));
    }
  }

  private targetUnder(pointer: Phaser.Input.Pointer): number | null {
    return this.onHeroCard(pointer.x, pointer.y) ? this.hero.id : this.host.targetAt(pointer.x, pointer.y);
  }

  private startDrag(entry: Entry): void {
    this.select(null);
    this.hovered = null;
    this.dragging = entry;
    this.sound.cardPick();
    this.scene.tweens.killTweensOf(entry.view);
    entry.view.setDepth(DEPTH.drag).setScale(DRAG).setAlpha(0.94);
    this.reticle.setVisible(true);
    this.showTargets(entry);
    this.layout(true);
  }

  private pointerUp(pointer: Phaser.Input.Pointer): void {
    const press = this.press;
    this.press = null;
    if (this.dragging) {
      const entry = this.dragging;
      this.dragging = null;
      this.reticle.setVisible(false);
      this.host.clearTargets();
      this.host.hint(null);
      const target = this.targetUnder(pointer);
      if (target !== null && this.host.validTargets(entry.uid).includes(target)) {
        this.host.use(entry.uid, target);
      } else {
        this.sound.cardBack();
        this.layout(true);
      }
      return;
    }
    if (!press || this.host.locked()) {
      return;
    }
    // A press that did not move is a click.
    if (press.entry.uid === -1) {
      this.host.heroInfo();
    } else if (this.selected === press.entry) {
      this.cancel();
    } else {
      this.sound.cardPick();
      this.select(press.entry);
    }
  }

  private showTargets(entry: Entry): void {
    const heal = entry.card?.gear.effect.type === 'heal';
    const targets = this.host.validTargets(entry.uid);
    this.host.showTargets(targets, heal ? COLOR.green : COLOR.mustard);
    // The hero's card glows too when the held card can land on the hero.
    this.entries[0].outline.setVisible(targets.includes(this.hero.id));
    this.host.hint(
      targets.length === 0
        ? 'Nothing in reach for that card.'
        : this.dragging
          ? 'Drop it on a ringed target.'
          : 'Click a ringed target.  Esc cancels.',
    );
  }

  private select(entry: Entry | null): void {
    if (this.selected) {
      this.selected.outline.setVisible(false);
    }
    this.entries[0].outline.setVisible(false);
    this.selected = entry;
    if (entry) {
      entry.outline.setVisible(true);
      this.hovered = null;
      this.showTargets(entry);
    } else {
      this.host.clearTargets();
      this.host.hint(null);
    }
    this.layout(true);
  }

  private tryUse(entry: Entry, target: number): void {
    if (this.host.validTargets(entry.uid).includes(target)) {
      this.select(null);
      this.host.use(entry.uid, target);
    } else {
      this.sound.cardBack();
      this.cancel();
    }
  }

  /** Puts down whatever card is held or picked. */
  cancel(): void {
    this.press = null;
    if (this.dragging) {
      this.dragging = null;
      this.reticle.setVisible(false);
      this.host.clearTargets();
      this.host.hint(null);
      this.layout(true);
    }
    if (this.selected) {
      this.select(null);
    }
    this.entries[0].outline.setVisible(false);
  }

  get holding(): boolean {
    return Boolean(this.dragging || this.selected);
  }

  // --- Card motion --------------------------------------------------------------------------

  /** The card flies from the hand to its target. */
  flyTo(uid: number, to: { x: number; y: number }): Promise<void> {
    const entry = this.find(uid);
    if (!entry) {
      return Promise.resolve();
    }
    this.hovered = null;
    entry.outline.setVisible(false);
    this.entries[0].outline.setVisible(false);
    entry.view.setDepth(DEPTH.drag);
    this.scene.tweens.killTweensOf(entry.view);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: entry.view,
        x: to.x,
        y: to.y - 34,
        scale: 0.3,
        angle: 8,
        duration: 140,
        ease: 'Cubic.easeIn',
        onComplete: () => resolve(),
      });
    });
  }

  /** A one-use card leaves the stack: it swells and fades where it was used. */
  consume(uid: number): void {
    const entry = this.find(uid);
    if (!entry) {
      return;
    }
    this.entries.splice(this.entries.indexOf(entry), 1);
    entry.view.disableInteractive();
    this.scene.tweens.killTweensOf(entry.view);
    this.scene.tweens.add({
      targets: entry.view,
      scale: entry.view.scale * 1.7,
      alpha: 0,
      angle: -10,
      duration: 300,
      ease: 'Quad.easeOut',
      onComplete: () => entry.view.destroy(),
    });
    this.markReady();
  }

  /** A new card flies in from the board and joins the end of the stack. */
  addCard(card: Card, from: { x: number; y: number }): void {
    const entry = this.makeEntry(card.uid, card, new CardView(this.scene, gearSpec(card.gear)));
    this.entries.push(entry);
    entry.view.setPosition(from.x, from.y).setScale(0.1).setDepth(DEPTH.drag);
    const index = this.entries.length - 1;
    this.scene.tweens.add({
      targets: entry.view,
      x: this.slotX(index),
      y: REST_Y,
      scale: REST,
      duration: 420,
      ease: 'Back.easeOut',
      onComplete: () => this.layout(true),
    });
    this.markReady();
  }

  /** The card hops in place.  Shows which card a bump used. */
  pulse(uid: number): void {
    const entry = this.find(uid);
    if (!entry || entry === this.dragging) {
      return;
    }
    this.scene.tweens.add({ targets: entry.view, y: entry.view.y - 26, duration: 80, yoyo: true, ease: 'Quad.easeOut' });
  }

  /** Updates the body points on the hero's card.  The card shakes when the hero is hurt. */
  setHeroBody(body: number, hurt: boolean): void {
    const view = this.entries[0].view;
    view.setStats(heroStats(this.hero.hero!, body));
    if (hurt) {
      this.scene.tweens.add({ targets: view, angle: { from: -4, to: 4 }, duration: 50, yoyo: true, repeat: 2, onComplete: () => view.setAngle(0) });
    }
  }

  destroy(): void {
    this.scene.input.off('pointermove', this.onMove);
    this.scene.input.off('pointerup', this.onUp);
    this.scene.input.off('pointerupoutside', this.onUp);
    this.scene.input.off('pointerdown', this.onDown);
    this.reticle.destroy();
    this.entries.forEach((entry) => entry.view.destroy());
    this.entries.length = 0;
  }
}
