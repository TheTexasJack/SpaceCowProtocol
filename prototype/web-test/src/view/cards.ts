import * as Phaser from 'phaser';
import type { GearDef, HeroDef, MonsterDef } from '../data/types';
import { CELL, COLOR, CSS, FONT_BODY, FONT_DISPLAY } from './theme';

/*
 * Cards, drawn in code.
 *
 * A card is a frame texture, a picture from the source art, and a few lines of text.
 * The frames are PLACEHOLDERS in the room art's colors until real card faces exist.
 * Nothing on a card animates by itself.  Cards move as whole objects.
 */

/** Size of a full card before any scaling. */
export const CARD_W = 300;
export const CARD_H = 420;
/** Size of a small enemy card in the top row. */
export const MINI_W = 110;
export const MINI_H = 146;

export type CardFace = 'hero' | 'melee' | 'ranged' | 'heal' | 'enemy';

export interface CardSpec {
  face: CardFace;
  name: string;
  /** The small line under the picture, such as "HERO  HEAVY". */
  label: string;
  art: string;
  /** One line of numbers. */
  stats: string;
  rules: string;
  flavor: string;
}

const BAND: Record<CardFace, [string, string]> = {
  hero: ['#e8742c', '#b8480f'],
  melee: ['#c9571b', '#8f3a0c'],
  ranged: ['#2aa3ab', '#156970'],
  heal: ['#5fae3f', '#357a21'],
  enemy: ['#c9333b', '#7d1219'],
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function canvasTexture(scene: Phaser.Scene, key: string, w: number, h: number, scale: number): CanvasRenderingContext2D {
  const texture = scene.textures.createCanvas(key, Math.round(w * scale), Math.round(h * scale));
  if (!texture) {
    throw new Error(`Could not create the texture "${key}"`);
  }
  const ctx = texture.getContext();
  ctx.scale(scale, scale);
  return ctx;
}

/** A dark window with a few stars, for the picture to sit in. */
function drawWindow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, seed: number): void {
  const glow = ctx.createRadialGradient(x + w / 2, y + h * 0.55, 10, x + w / 2, y + h / 2, w * 0.75);
  glow.addColorStop(0, '#2a3566');
  glow.addColorStop(1, '#0b0f22');
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = glow;
  ctx.fill();
  ctx.save();
  ctx.clip();
  let s = seed;
  const rand = (): number => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 26; i += 1) {
    const sx = x + rand() * w;
    const sy = y + rand() * h;
    ctx.fillStyle = `rgba(255, 244, 214, ${0.25 + rand() * 0.5})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.6 + rand() * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  roundRect(ctx, x, y, w, h, r);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(20, 22, 30, 0.9)';
  ctx.stroke();
}

function drawFullFace(scene: Phaser.Scene, face: CardFace): void {
  const dark = face === 'enemy';
  const ctx = canvasTexture(scene, `cardface-${face}`, CARD_W, CARD_H, 2);

  // Brushed steel frame.
  const steel = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  if (dark) {
    steel.addColorStop(0, '#6a727e');
    steel.addColorStop(0.5, '#2e343d');
    steel.addColorStop(1, '#59616c');
  } else {
    steel.addColorStop(0, '#c9cfd6');
    steel.addColorStop(0.5, '#7b838e');
    steel.addColorStop(1, '#b4bbc3');
  }
  roundRect(ctx, 0, 0, CARD_W, CARD_H, 20);
  ctx.fillStyle = steel;
  ctx.fill();

  // Inner panel.
  const panel = ctx.createLinearGradient(0, 0, 0, CARD_H);
  if (dark) {
    panel.addColorStop(0, '#242b3d');
    panel.addColorStop(1, '#151a28');
  } else {
    panel.addColorStop(0, '#f7ecd3');
    panel.addColorStop(1, '#e6d4aa');
  }
  roundRect(ctx, 7, 7, CARD_W - 14, CARD_H - 14, 14);
  ctx.fillStyle = panel;
  ctx.fill();

  // Name band.
  const band = ctx.createLinearGradient(0, 14, 0, 60);
  band.addColorStop(0, BAND[face][0]);
  band.addColorStop(1, BAND[face][1]);
  roundRect(ctx, 14, 14, CARD_W - 28, 46, 10);
  ctx.fillStyle = band;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.stroke();

  drawWindow(ctx, 20, 68, CARD_W - 40, 196, 10, 7 + face.length * 13);

  // Three racing stripes under the picture.
  const stripes = dark ? ['#7d1219', '#c9333b', '#3fe0e6'] : ['#6b3a1c', '#d95f1e', '#e9a52b'];
  stripes.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(20, 271 + i * 6, CARD_W - 40, 5);
  });
  // A tab for the label, sitting on the stripes.
  roundRect(ctx, 62, 268, CARD_W - 124, 24, 6);
  ctx.fillStyle = dark ? '#151a28' : '#f7ecd3';
  ctx.fill();

  // Rules box.
  roundRect(ctx, 20, 298, CARD_W - 40, 104, 8);
  ctx.fillStyle = dark ? '#0f1320' : '#fcf5e3';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = dark ? '#39425a' : '#cdb98a';
  ctx.stroke();

  (scene.textures.get(`cardface-${face}`) as Phaser.Textures.CanvasTexture).refresh();
}

function drawMiniFace(scene: Phaser.Scene): void {
  const ctx = canvasTexture(scene, 'minicard-enemy', MINI_W, MINI_H, 2);
  const steel = ctx.createLinearGradient(0, 0, MINI_W, MINI_H);
  steel.addColorStop(0, '#727a86');
  steel.addColorStop(0.5, '#2e343d');
  steel.addColorStop(1, '#5f6772');
  roundRect(ctx, 0, 0, MINI_W, MINI_H, 10);
  ctx.fillStyle = steel;
  ctx.fill();
  drawWindow(ctx, 5, 5, MINI_W - 10, MINI_H - 36, 6, 91);
  const band = ctx.createLinearGradient(0, MINI_H - 28, 0, MINI_H - 5);
  band.addColorStop(0, BAND.enemy[0]);
  band.addColorStop(1, BAND.enemy[1]);
  roundRect(ctx, 5, MINI_H - 28, MINI_W - 10, 23, 5);
  ctx.fillStyle = band;
  ctx.fill();
  (scene.textures.get('minicard-enemy') as Phaser.Textures.CanvasTexture).refresh();
}

function drawDie(scene: Phaser.Scene, value: number): void {
  const size = 40;
  const ctx = canvasTexture(scene, `die-${value}`, size, size, 2);
  roundRect(ctx, 1, 1, size - 2, size - 2, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.stroke();
  const pip = (px: number, py: number): void => {
    ctx.beginPath();
    ctx.arc(px, py, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = '#16181f';
    ctx.fill();
  };
  const a = 11;
  const b = 20;
  const c = 29;
  const spots: Record<number, [number, number][]> = {
    1: [[b, b]],
    2: [[a, a], [c, c]],
    3: [[a, a], [b, b], [c, c]],
    4: [[a, a], [c, a], [a, c], [c, c]],
    5: [[a, a], [c, a], [b, b], [a, c], [c, c]],
    6: [[a, a], [c, a], [a, b], [c, b], [a, c], [c, c]],
  };
  spots[value].forEach(([px, py]) => pip(px, py));
  (scene.textures.get(`die-${value}`) as Phaser.Textures.CanvasTexture).refresh();
}

/** A soft round glow, white in the middle and clear at the edge.  Tint it for colored light. */
function drawGlow(scene: Phaser.Scene, key: string, size: number, core: number): void {
  const ctx = canvasTexture(scene, key, size, size, 1);
  const half = size / 2;
  const glow = ctx.createRadialGradient(half, half, 0, half, half, half);
  glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
  glow.addColorStop(core, 'rgba(255, 255, 255, 0.55)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  (scene.textures.get(key) as Phaser.Textures.CanvasTexture).refresh();
}

/** Fog of war, drawn in code: a dark tile half again as big as a cell, soft at the edge. */
function drawFog(scene: Phaser.Scene): void {
  const size = CELL * 1.5;
  const ctx = canvasTexture(scene, 'fog', size, size, 1);
  const half = size / 2;
  const fade = ctx.createRadialGradient(half, half, CELL * 0.42, half, half, half);
  fade.addColorStop(0, 'rgba(6, 8, 15, 1)');
  fade.addColorStop(1, 'rgba(6, 8, 15, 0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = CSS.hull;
  ctx.fillRect(half - CELL / 2, half - CELL / 2, CELL, CELL);
  (scene.textures.get('fog') as Phaser.Textures.CanvasTexture).refresh();
}

/** Makes every code-drawn texture.  Call once, before any card or board is built. */
export function makeDrawnTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists('cardface-hero')) {
    return;
  }
  (['hero', 'melee', 'ranged', 'heal', 'enemy'] as CardFace[]).forEach((face) => drawFullFace(scene, face));
  drawMiniFace(scene);
  for (let value = 1; value <= 6; value += 1) {
    drawDie(scene, value);
  }
  drawGlow(scene, 'glow', 128, 0.35);
  drawGlow(scene, 'light-pool', 256, 0.25);
  drawFog(scene);
}

// --- What a card says ---------------------------------------------------------------------------

export function heroSpec(def: HeroDef, body: number): CardSpec {
  return {
    face: 'hero',
    name: def.name,
    label: `HERO   ${def.role.toUpperCase()}`,
    art: def.art,
    stats: heroStats(def, body),
    rules: 'Bump an enemy to swing.  Drag gear onto a target to use it.',
    flavor: def.flavor,
  };
}

export function heroStats(def: HeroDef, body: number): string {
  return `BODY ${body}/${def.body}    DEF ${def.defendDice}`;
}

export function gearSpec(def: GearDef): CardSpec {
  const effect = def.effect;
  const face: CardFace = effect.type === 'heal' ? 'heal' : effect.reach > 1 ? 'ranged' : 'melee';
  const label = effect.type === 'heal' ? 'GEAR   ONE USE' : effect.reach > 1 ? 'GEAR   RANGED' : 'GEAR   MELEE';
  const stats =
    effect.type === 'heal'
      ? `HEAL ${effect.amount}`
      : effect.reach > 1
        ? `ATK ${effect.dice}    REACH ${effect.reach}`
        : `ATK ${effect.dice}`;
  return { face, name: def.name, label, art: def.art, stats, rules: def.text, flavor: def.flavor };
}

export function monsterSpec(def: MonsterDef): CardSpec {
  const reach = def.reach > 1 ? `Ranged, ${def.reach} cells.` : 'Melee.';
  return {
    face: 'enemy',
    name: def.name,
    label: `ENEMY   ${def.family.toUpperCase()}`,
    art: def.art,
    stats: `BODY ${def.body}    ATK ${def.attackDice}    DEF ${def.defendDice}`,
    rules: `${def.attackName}.  ${reach}`,
    flavor: def.flavor,
  };
}

// --- The card objects ---------------------------------------------------------------------------

function fitImage(image: Phaser.GameObjects.Image, maxW: number, maxH: number): void {
  const scale = Math.min(maxW / image.width, maxH / image.height);
  image.setScale(scale);
}

/** A full card: name band, picture, label, numbers, and rules.  Its origin is its center. */
export class CardView extends Phaser.GameObjects.Container {
  readonly spec: CardSpec;
  private readonly statsText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, spec: CardSpec) {
    super(scene, 0, 0);
    this.spec = spec;
    const dark = spec.face === 'enemy';
    const ink = dark ? CSS.cream : CSS.brown;

    const face = scene.add.image(0, 0, `cardface-${spec.face}`).setDisplaySize(CARD_W, CARD_H);
    const art = scene.add.image(0, 68 + 98 - CARD_H / 2, spec.art);
    fitImage(art, CARD_W - 52, 184);

    const name = scene.add
      .text(0, 37 - CARD_H / 2, spec.name, {
        fontFamily: FONT_DISPLAY,
        fontSize: '25px',
        color: CSS.cream,
        resolution: 2,
      })
      .setOrigin(0.5);
    name.setShadow(0, 2, 'rgba(0,0,0,0.45)', 0, false, true);
    // Long names shrink to fit the band.
    const room = CARD_W - 44;
    if (name.width > room) {
      name.setScale(room / name.width);
    }

    const label = scene.add
      .text(0, 280 - CARD_H / 2, spec.label, {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: dark ? CSS.cyan : CSS.orangeDark,
        resolution: 2,
      })
      .setOrigin(0.5);

    this.statsText = scene.add
      .text(0, 318 - CARD_H / 2, spec.stats, {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        color: dark ? CSS.mustard : CSS.orangeDark,
        resolution: 2,
      })
      .setOrigin(0.5);

    const rules = scene.add
      .text(0, 334 - CARD_H / 2, spec.rules, {
        fontFamily: FONT_BODY,
        fontSize: '16px',
        color: ink,
        align: 'center',
        wordWrap: { width: CARD_W - 60 },
        resolution: 2,
      })
      .setOrigin(0.5, 0);

    const flavor = scene.add
      .text(0, 396 - CARD_H / 2, spec.flavor, {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        fontStyle: 'italic',
        color: dark ? CSS.steel : '#7a5a3a',
        align: 'center',
        wordWrap: { width: CARD_W - 56 },
        resolution: 2,
      })
      .setOrigin(0.5, 1);
    // Flavor only shows when it does not run into the rules text.
    flavor.setVisible(rules.y + rules.height + 4 < flavor.y - flavor.height);

    this.add([face, art, name, label, this.statsText, rules, flavor]);
    this.setSize(CARD_W, CARD_H);
    scene.add.existing(this);
  }

  setStats(text: string): void {
    this.statsText.setText(text);
  }
}

/** A card back keeps its own shape: two wide by three tall, at the height of a row card. */
export const BACK_W = Math.round((MINI_H * 2) / 3);

/**
 * A face-down card for the top row: an enemy that is in the room and has not been seen.
 * It turns over into that enemy's own card when the hero sees it.
 */
export class BackCard extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    const back = scene.add.image(0, 0, 'card-back-enemy').setDisplaySize(BACK_W, MINI_H);
    this.add(back);
    this.setSize(BACK_W, MINI_H);
    scene.add.existing(this);
  }
}

/** A small enemy card for the top row: a picture, a name, and a count badge. */
export class MiniCard extends Phaser.GameObjects.Container {
  private readonly badge: Phaser.GameObjects.Container;
  private readonly countText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, def: MonsterDef) {
    super(scene, 0, 0);
    const face = scene.add.image(0, 0, 'minicard-enemy').setDisplaySize(MINI_W, MINI_H);
    const art = scene.add.image(0, -14, def.art);
    fitImage(art, MINI_W - 18, MINI_H - 44);
    const name = scene.add
      .text(0, MINI_H / 2 - 16.5, def.name, {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        color: CSS.cream,
        resolution: 2,
      })
      .setOrigin(0.5);
    if (name.width > MINI_W - 16) {
      name.setScale((MINI_W - 16) / name.width);
    }

    const disc = scene.add.circle(0, 0, 17, COLOR.orange).setStrokeStyle(3, COLOR.cream);
    this.countText = scene.add
      .text(0, 0, '1', { fontFamily: FONT_DISPLAY, fontSize: '21px', color: CSS.cream, resolution: 2 })
      .setOrigin(0.5);
    this.badge = scene.add.container(MINI_W / 2 - 8, -MINI_H / 2 + 8, [disc, this.countText]);

    this.add([face, art, name, this.badge]);
    this.setSize(MINI_W, MINI_H);
    scene.add.existing(this);
  }

  setCount(count: number): void {
    this.countText.setText(String(count));
  }

  /** The badge pops when its number changes. */
  popBadge(): void {
    this.scene.tweens.add({
      targets: this.badge,
      scale: { from: 1.7, to: 1 },
      duration: 260,
      ease: 'Back.easeOut',
    });
  }

  setBadgeVisible(visible: boolean): void {
    this.badge.setVisible(visible);
  }
}
