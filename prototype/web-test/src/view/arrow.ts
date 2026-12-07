import * as Phaser from 'phaser';
import { COLOR, DEPTH } from './theme';

/*
 * The targeting arrow.
 *
 * A held card stays by the hand, and this arrow runs from the card to the pointer.
 * The tip of the arrow is the placement point: whatever sits under the tip is the
 * target.  Nathan asked for this after the first play-test, in place of a card
 * that hung above the pointer.  The look of the arrow is PROVISIONAL.
 */

interface Point {
  x: number;
  y: number;
}

/** A dart that points along +x, as corner points around its middle.  Sizes are in halves. */
const DART: readonly Point[] = [
  { x: 1, y: 0 },
  { x: -0.75, y: -0.9 },
  { x: -0.3, y: 0 },
  { x: -0.75, y: 0.9 },
];

/** Closer than this to the card, the arrow is not drawn. */
const MIN_LENGTH = 44;

export class TargetArrow {
  private readonly g: Phaser.GameObjects.Graphics;
  private from: Point = { x: 0, y: 0 };
  private to: Point = { x: 0, y: 0 };
  private color: number = COLOR.mustard;
  private onTarget = false;
  private shown = false;
  /** Runs from 0 to 1 over and over.  It walks the darts along the arrow. */
  private march = 0;

  constructor(scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(DEPTH.drag + 2).setVisible(false);
  }

  /** Starts the arrow at a card.  The color is the one the valid targets are ringed in. */
  show(from: Point, color: number): void {
    this.from = { x: from.x, y: from.y };
    this.to = { x: from.x, y: from.y };
    this.color = color;
    this.onTarget = false;
    this.shown = true;
    this.g.setVisible(true);
    this.draw();
  }

  /** Moves the tip.  The arrow lights up when the tip is on a target the card can be used on. */
  aim(to: Point, onTarget: boolean): void {
    // Read x and y by name.  A Phaser pointer keeps them as getters, which a spread would drop.
    this.to = { x: to.x, y: to.y };
    this.onTarget = onTarget;
  }

  hide(): void {
    this.shown = false;
    this.g.clear();
    this.g.setVisible(false);
  }

  update(delta: number): void {
    if (!this.shown) {
      return;
    }
    this.march = (this.march + delta * (this.onTarget ? 0.0026 : 0.0014)) % 1;
    this.draw();
  }

  destroy(): void {
    this.g.destroy();
  }

  private draw(): void {
    const { g, from, to } = this;
    g.clear();
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < MIN_LENGTH) {
      return;
    }
    // The arrow leaves the card going up and bends over toward the pointer.
    const bend = { x: from.x + dx * 0.15, y: to.y - Math.min(120, Math.abs(dx) * 0.18) };
    const at = (t: number): Point => ({
      x: (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * bend.x + t * t * to.x,
      y: (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * bend.y + t * t * to.y,
    });
    const heading = (t: number): number =>
      Math.atan2((1 - t) * (bend.y - from.y) + t * (to.y - bend.y), (1 - t) * (bend.x - from.x) + t * (to.x - bend.x));

    // Off a target the arrow is dark with a pale edge.  On one it takes the color of the rings.
    const fill = this.onTarget ? this.color : COLOR.navy;
    const edge = this.onTarget ? COLOR.hull : COLOR.cream;
    const strength = this.onTarget ? 1 : 0.9;

    // A trail of small darts that grow toward the tip and walk along the curve.
    const count = Phaser.Math.Clamp(Math.floor(length / 30), 3, 24);
    for (let i = 0; i < count; i += 1) {
      const along = (i + this.march) / count;
      const t = 0.03 + along * 0.85;
      const size = 6 + along * 9;
      this.dart(at(t), heading(t), size, fill, edge, (0.45 + along * 0.55) * strength);
    }

    // The head.  Its point sits exactly on the pointer.
    const size = this.onTarget ? 27 : 21;
    const angle = heading(1);
    const middle = { x: to.x - Math.cos(angle) * size, y: to.y - Math.sin(angle) * size };
    this.dart(middle, angle, size, fill, edge, strength);
  }

  private dart(middle: Point, angle: number, size: number, fill: number, edge: number, alpha: number): void {
    const { g } = this;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    g.beginPath();
    DART.forEach((corner, index) => {
      const x = middle.x + (corner.x * cos - corner.y * sin) * size;
      const y = middle.y + (corner.x * sin + corner.y * cos) * size;
      if (index === 0) {
        g.moveTo(x, y);
      } else {
        g.lineTo(x, y);
      }
    });
    g.closePath();
    g.fillStyle(fill, alpha);
    g.fillPath();
    // The edge keeps the arrow readable over both the pale floor and the dark hull.
    g.lineStyle(Math.max(2, size * 0.16), edge, Math.min(1, alpha + 0.1));
    g.strokePath();
  }
}
