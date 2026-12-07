import * as Phaser from 'phaser';
import type { Actor, Card } from '../game/world';
import { TargetArrow } from './arrow';
import type { Sound } from './audio';
import { CARD_H, CARD_W, CardView, gearSpec, heroBlocks, heroNote, heroSpec } from './cards';
import { BOARD, COLOR, CSS, DEPTH, FONT_DISPLAY, HAND_H, VIEW_H } from './theme';

/*
 * The hand, along the bottom of the screen.
 *
 * The hand is the hero.  The hero's card sits at the left, and the stack of gear
 * trails off it to the right.  There is no deck.
 *
 * To use a card, drag it onto a target.  The card itself stays by the hand, and an
 * arrow runs from it to the pointer: the arrow's tip is the placement point.  The
 * backup is to click the card and then click the target.  Both end in the same call
 * to the game.
 */

/** What the hand needs from the game. */
export interface HandHost {
  /** True while the game is busy and cards must not be played. */
  locked(): boolean;
  validTargets(cardUid: number): number[];
  /** The actor under a point on the screen, or null. */
  targetAt(x: number, y: number): number | null;
  use(cardUid: number, targetId: number): void;
  /** Enemies the card reaches but cannot hit, because something stands in the line. */
  blockedTargets(cardUid: number): number[];
  /**
   * Why the card cannot be used on this actor, in a few words, or null.  The board points at
   * whatever is in the way for as long as the answer stands.  Pass null to take that away.
   */
  explain(cardUid: number, targetId: number | null): string | null;
  /** A card was let go on something it cannot be used on.  Says why, where the player is looking. */
  refuse(targetId: number, why: string): void;
  showTargets(ids: number[], color: number, blocked?: number[]): void;
  hoverTarget(id: number | null): void;
  clearTargets(): void;
  /** Opens a card to read it: the dossier for the hero's card (uid -1), the large card for gear. */
  openCard(uid: number): void;
  /** Why a card cannot be used at all right now, such as a recharge.  Null when it can. */
  notReady(uid: number): string | null;
  /** A plain click on a gear card.  True when the host took it for something else, such as a switch. */
  pick(uid: number): boolean;
  hint(text: string | null): void;
}

const REST = 0.6;
const HOVER = 0.84;
/** A held card: lifted clear of the stack, and small enough to leave the board in view. */
const ARMED = 0.66;
const STEP_X = 188;
/** Room kept at the right end of the hand strip for the hint line. */
export const HINT_ROOM = 330;
const LEFT = 28;
/** A card at rest sits whole inside the hand strip: 22 px under the stripe, 10 px off the bottom edge. */
const REST_Y = VIEW_H - HAND_H + 22 + (CARD_H * REST) / 2;
const HOVER_Y = VIEW_H - (CARD_H * HOVER) / 2 - 10;
const ARMED_Y = VIEW_H - HAND_H - 34 + (CARD_H * ARMED) / 2;
/** A press that moves this far becomes a drag. */
const DRAG_START = 12;

interface Entry {
  /** The card's uid, or -1 for the hero's own card. */
  uid: number;
  card: Card | null;
  view: CardView;
  tag: Phaser.GameObjects.Container | null;
  outline: Phaser.GameObjects.Graphics;
  /** The veil and the count over a card that is recharging. */
  charge: Phaser.GameObjects.Container | null;
}

export class HandView {
  private readonly entries: Entry[] = [];
  private hovered: Entry | null = null;
  private selected: Entry | null = null;
  private dragging: Entry | null = null;
  private press: { entry: Entry; x: number; y: number } | null = null;
  private readonly arrow: TargetArrow;
  /** The targets the held card can be used on. */
  private valid: number[] = [];
  private validColor: number = COLOR.mustard;
  /** The hint for the held card, and the reason shown in its place while the arrow is on a target it cannot take. */
  private baseHint: string | null = null;
  private why: string | null = null;
  private readonly onMove: (pointer: Phaser.Input.Pointer) => void;
  private readonly onUp: (pointer: Phaser.Input.Pointer) => void;
  private readonly onDown: (pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => void;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Actor,
    private readonly host: HandHost,
    private readonly sound: Sound,
  ) {
    const heroView = new CardView(scene, heroSpec(hero));
    this.entries.push(this.makeEntry(-1, null, heroView));
    hero.hand.forEach((card) => {
      this.entries.push(this.makeEntry(card.uid, card, new CardView(scene, gearSpec(card.gear))));
      this.setCharge(card.uid, card.wait, card.usesLeft);
    });
    this.arrow = new TargetArrow(scene);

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

    const entry: Entry = { uid, card, view, tag, outline, charge: null };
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
    // The right end of the strip is kept clear for the hint line.
    const room = BOARD.w - LEFT * 2 - CARD_W * REST - HINT_ROOM;
    const step = Math.min(STEP_X, room / Math.max(1, this.entries.length - 1));
    return LEFT + (CARD_W * REST) / 2 + index * step;
  }

  /** Sends every card to its place in the stack. */
  layout(animate: boolean): void {
    this.entries.forEach((entry, index) => {
      const armed = entry === this.dragging || entry === this.selected;
      const raised = armed || entry === this.hovered;
      const y = armed ? ARMED_Y : raised ? HOVER_Y : REST_Y;
      const scale = armed ? ARMED : raised ? HOVER : REST;
      // A raised card grows, so the first one steps right far enough to stay whole on screen.
      const x = Math.max(this.slotX(index), raised ? (CARD_W * scale) / 2 + 8 : 0);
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
    // The hero's card says what a bump rolls, so it follows the readied weapon.
    this.entries[0].view.setBlocks(heroBlocks(this.hero));
    this.entries[0].view.setNote(heroNote(this.hero));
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
    if (this.host.locked()) {
      return;
    }
    if (pointer.button === 2) {
      // A right click opens the card.  With a card held it only puts that card back.
      if (!this.selected && !this.dragging) {
        this.host.openCard(entry.uid);
      }
      return;
    }
    if (pointer.button !== 0) {
      return;
    }
    if (entry.uid !== -1 && this.host.pick(entry.uid)) {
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
    if (this.dragging || this.selected) {
      this.aim(pointer);
    }
  }

  /** Points the arrow at the pointer and lights up the target under it. */
  private aim(pointer: Phaser.Input.Pointer): void {
    const target = this.targetUnder(pointer);
    const ok = target !== null && this.valid.includes(target);
    this.host.hoverTarget(target);
    this.arrow.aim(pointer, ok);
    // Over an enemy the card cannot reach or cannot hit, the hint says why and the board shows it.
    const held = this.dragging ?? this.selected;
    const why = held && target !== null && !ok ? this.host.explain(held.uid, target) : held ? this.host.explain(held.uid, null) : null;
    if (why !== this.why) {
      this.why = why;
      this.host.hint(why ?? this.baseHint);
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
    entry.outline.setVisible(true);
    this.showTargets(entry);
    this.layout(true);
  }

  private pointerUp(pointer: Phaser.Input.Pointer): void {
    const press = this.press;
    this.press = null;
    if (this.dragging) {
      const entry = this.dragging;
      this.dragging = null;
      this.arrow.hide();
      entry.outline.setVisible(false);
      this.entries[0].outline.setVisible(false);
      const target = this.targetUnder(pointer);
      const why = target !== null ? this.host.explain(entry.uid, target) : null;
      this.host.clearTargets();
      this.host.hint(null);
      this.why = null;
      if (target !== null && this.host.validTargets(entry.uid).includes(target)) {
        this.host.use(entry.uid, target);
      } else {
        this.sound.cardBack();
        this.layout(true);
        if (target !== null && why) {
          this.host.refuse(target, why);
        }
      }
      return;
    }
    if (!press || this.host.locked()) {
      return;
    }
    // A press that did not move is a click.
    if (press.entry.uid === -1) {
      this.host.openCard(-1);
    } else if (this.selected === press.entry) {
      this.cancel();
    } else {
      this.sound.cardPick();
      this.select(press.entry);
    }
  }

  private showTargets(entry: Entry): void {
    const effect = entry.card?.gear.effect;
    const heal = effect?.type === 'heal' || (effect?.type === 'effect' && effect.on === 'self');
    const targets = this.host.validTargets(entry.uid);
    const blocked = this.host.blockedTargets(entry.uid);
    const color = heal ? COLOR.green : COLOR.mustard;
    this.valid = targets;
    this.validColor = color;
    this.host.showTargets(targets, color, blocked);
    // The arrow starts at the top edge of the card's held place.
    const index = this.entries.indexOf(entry);
    this.arrow.show({ x: this.slotX(index), y: ARMED_Y - (CARD_H * ARMED) / 2 + 6 }, color);
    // The hero's card glows too when the held card can land on the hero.
    this.entries[0].outline.setVisible(targets.includes(this.hero.id));
    this.baseHint =
      targets.length > 0
        ? this.dragging
          ? 'Point the arrow at a ringed target and let go.'
          : 'Click a ringed target.  Esc cancels.'
        : blocked.length > 0
          ? 'No clear line from here.  Point at a crossed-out enemy to see what is in the way.'
          : (this.host.notReady(entry.uid) ?? 'Nothing in reach for that card.');
    this.why = null;
    this.host.hint(this.baseHint);
    this.aim(this.scene.input.activePointer);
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
      this.arrow.hide();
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
      const why = this.host.explain(entry.uid, target);
      this.sound.cardBack();
      this.cancel();
      if (why) {
        this.host.refuse(target, why);
      }
    }
  }

  /** Puts down whatever card is held or picked. */
  cancel(): void {
    this.press = null;
    if (this.dragging) {
      this.dragging.outline.setVisible(false);
      this.dragging = null;
      this.arrow.hide();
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

  /**
   * Shows where a card's charge stands.  A card that is recharging sits under a veil with the
   * steps to go.  A card with more than one use left shows the count.  PROVISIONAL look.
   */
  setCharge(uid: number, wait: number, usesLeft: number | null): void {
    const entry = this.find(uid);
    if (!entry) {
      return;
    }
    entry.charge?.destroy();
    entry.charge = null;
    const { scene } = this;
    if (wait > 0) {
      const veil = scene.add.graphics();
      veil.fillStyle(0x05070c, 0.62);
      veil.fillRoundedRect(-CARD_W / 2 + 6, -CARD_H / 2 + 6, CARD_W - 12, CARD_H - 12, 20);
      const count = scene.add.text(0, -18, String(wait), { fontFamily: FONT_DISPLAY, fontSize: '120px', color: CSS.cyan, resolution: 2 }).setOrigin(0.5);
      const word = scene.add
        .text(0, 66, wait === 1 ? 'STEP TO GO' : 'STEPS TO GO', { fontFamily: FONT_DISPLAY, fontSize: '24px', color: CSS.cream, resolution: 2 })
        .setOrigin(0.5);
      entry.charge = scene.add.container(0, 0, [veil, count, word]);
    } else if (usesLeft !== null && usesLeft > 1) {
      const pill = scene.add.circle(0, 0, 26, COLOR.brown).setStrokeStyle(3, COLOR.mustard);
      const count = scene.add.text(0, 0, `x${usesLeft}`, { fontFamily: FONT_DISPLAY, fontSize: '24px', color: CSS.mustard, resolution: 2 }).setOrigin(0.5);
      entry.charge = scene.add.container(CARD_W / 2 - 34, -CARD_H / 2 + 34, [pill, count]);
    }
    if (entry.charge) {
      entry.view.add(entry.charge);
    }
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
    this.setCharge(card.uid, card.wait, card.usesLeft);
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
    view.setBlocks(heroBlocks({ ...this.hero, body }));
    if (hurt) {
      this.scene.tweens.add({ targets: view, angle: { from: -4, to: 4 }, duration: 50, yoyo: true, repeat: 2, onComplete: () => view.setAngle(0) });
    }
  }

  /** Called every frame.  Keeps the arrow walking. */
  update(delta: number): void {
    this.arrow.update(delta);
    // Targets can come and go while a card is held: the rat runs in and out.
    const held = this.dragging ?? this.selected;
    if (held) {
      const now = this.host.validTargets(held.uid);
      if (now.length !== this.valid.length || now.some((id, index) => id !== this.valid[index])) {
        this.valid = now;
        this.host.showTargets(now, this.validColor, this.host.blockedTargets(held.uid));
        this.aim(this.scene.input.activePointer);
      }
    }
  }

  destroy(): void {
    this.scene.input.off('pointermove', this.onMove);
    this.scene.input.off('pointerup', this.onUp);
    this.scene.input.off('pointerupoutside', this.onUp);
    this.scene.input.off('pointerdown', this.onDown);
    this.arrow.destroy();
    this.entries.forEach((entry) => entry.view.destroy());
    this.entries.length = 0;
  }
}
