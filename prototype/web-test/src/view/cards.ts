import * as Phaser from 'phaser';
import type { GearDef, HeroDef, MonsterDef } from '../data/types';
import type { Actor } from '../game/world';
import { CELL, COLOR, CSS, FONT_BODY, FONT_DISPLAY } from './theme';

/*
 * Cards.
 *
 * A full card is Nathan's blank card front ("Blank Futuristic Industrial Frame.png"), a
 * picture from the source art, and what the card says.
 *
 * Set by Nathan on 2026-12-06: stats show as numbers, and the shield holds Defend dice.  The
 * shield is cut out of his other template ("Blank Sci-Fi  Card Template.png") and laid on.
 *
 * The small enemy cards in the top row are still drawn in code.
 * Nothing on a card animates by itself.  Cards move as whole objects.
 */

/** Size of a full card before any scaling.  It keeps the shape of Nathan's card front. */
export const CARD_W = 300;
export const CARD_H = 416;
/** Size of a small enemy card in the top row. */
export const MINI_W = 110;
export const MINI_H = 146;

export type CardFace = 'hero' | 'melee' | 'ranged' | 'heal' | 'enemy';

/** One stat and its number, such as BODY 6/8. */
export interface StatBlock {
  label: string;
  value: string;
}

export interface CardSpec {
  face: CardFace;
  name: string;
  /** The small line under the title plate, such as "HERO  HEAVY". */
  label: string;
  art: string;
  /** Defend dice, in the shield.  Gear has none. */
  defend?: number;
  /** The stats, each a word over its number. */
  blocks: StatBlock[];
  /** A gear card in the hand writes its numbers on one line. */
  stats: string;
  rules: string;
  /** A few words for the small card in the hand.  The full rules show on the opened card. */
  short: string;
  flavor: string;
}

export interface CardAttack {
  dice: number;
  /** What the attack is made with, such as "Power Fist". */
  note: string;
}

/** The ink each kind of card is written in. */
export const INK: Record<CardFace, string> = {
  hero: '#a3410f',
  melee: '#8f3a0c',
  ranged: '#12656c',
  heal: '#2f6f1c',
  enemy: '#8a1820',
};
/** Inks for plain text on the parchment. */
export const INK_DARK = '#3d2414';
export const INK_SOFT = '#6f5236';

/** The band on a small enemy card. */
const MINI_BAND: [string, string] = ['#c9333b', '#7d1219'];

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
  band.addColorStop(0, MINI_BAND[0]);
  band.addColorStop(1, MINI_BAND[1]);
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
  if (scene.textures.exists('minicard-enemy')) {
    return;
  }
  drawMiniFace(scene);
  for (let value = 1; value <= 6; value += 1) {
    drawDie(scene, value);
  }
  drawGlow(scene, 'glow', 128, 0.35);
  drawGlow(scene, 'light-pool', 256, 0.25);
  drawFog(scene);
}

// --- What a card says ---------------------------------------------------------------------------

/** The attack a bump makes right now: the readied melee card, or bare hands. */
export function heroAttack(hero: Actor): CardAttack {
  const card = hero.hand.find((held) => held.gear.effect.type === 'attack' && held.gear.effect.reach === 1);
  if (card && card.gear.effect.type === 'attack') {
    return { dice: card.gear.effect.dice, note: card.gear.name };
  }
  return { dice: (hero.hero as HeroDef).unarmedDice, note: 'bare hands' };
}

/** The hero's stats as numbers: Body, Mind and Attack.  Defend goes in the shield. */
export function heroBlocks(hero: Actor): StatBlock[] {
  const def = hero.hero as HeroDef;
  return [
    { label: 'BODY', value: `${hero.body}/${def.body}` },
    { label: 'MIND', value: String(def.mind) },
    { label: 'ATK', value: String(heroAttack(hero).dice) },
  ];
}

/** The line under the hero's stats: what a bump is made with. */
export function heroNote(hero: Actor): string {
  return `Bump: ${heroAttack(hero).note}`;
}

export function heroSpec(hero: Actor): CardSpec {
  const def = hero.hero as HeroDef;
  return {
    face: 'hero',
    name: def.name,
    label: `HERO   ${def.role.toUpperCase()}`,
    art: def.art,
    defend: def.defendDice,
    blocks: heroBlocks(hero),
    stats: '',
    rules: heroNote(hero),
    short: heroNote(hero),
    flavor: def.flavor,
  };
}

export function gearSpec(def: GearDef): CardSpec {
  const effect = def.effect;
  const onSelf = effect.type === 'heal' || effect.type === 'key' || effect.type === 'tool' || (effect.type === 'effect' && effect.on === 'self');
  const face: CardFace = onSelf ? 'heal' : effect.reach > 1 ? 'ranged' : 'melee';
  const range = onSelf ? '' : effect.reach > 1 ? 'RANGED' : 'MELEE';
  const { charge } = def;
  // Gear is permanent.  Everything else says how it is paid for.
  const paid = charge.type === 'uses' ? (charge.uses === 1 ? 'ONE USE' : `${charge.uses} USES`) : charge.type === 'recharge' ? `RECHARGE ${charge.steps}` : '';
  const label = [def.kind === 'gear' ? 'GEAR' : range, def.kind === 'gear' ? range : paid].filter(Boolean).join('   ');
  const blocks: StatBlock[] =
    effect.type === 'heal'
      ? [{ label: 'HEAL', value: String(effect.amount) }]
      : effect.type === 'key' || effect.type === 'tool'
        ? []
      : effect.type === 'effect'
        ? effect.reach > 1
          ? [
              { label: 'STEPS', value: String(effect.steps) },
              { label: 'REACH', value: String(effect.reach) },
            ]
          : [{ label: 'STEPS', value: String(effect.steps) }]
      : effect.reach > 1
        ? [
            { label: 'ATK', value: String(effect.dice) },
            { label: 'REACH', value: String(effect.reach) },
          ]
        : [{ label: 'ATK', value: String(effect.dice) }];
  const stats = blocks.map((block) => `${block.label} ${block.value}`).join('    ');
  return { face, name: def.name, label, art: def.art, blocks, stats, rules: def.text, short: def.short ?? def.text.split('.')[0], flavor: def.flavor };
}

export function monsterSpec(def: MonsterDef): CardSpec {
  const blocks: StatBlock[] = [
    { label: 'BODY', value: String(def.body) },
    { label: 'MIND', value: String(def.mind) },
    { label: 'ATK', value: String(def.attackDice) },
  ];
  if (def.reach > 1) {
    blocks.push({ label: 'REACH', value: String(def.reach) });
  }
  const reach = def.reach > 1 ? `Ranged, ${def.reach} cells.` : 'Melee.';
  return {
    face: 'enemy',
    name: def.name,
    label: `ENEMY   ${def.family.toUpperCase()}`,
    art: def.art,
    defend: def.defendDice,
    blocks,
    stats: '',
    rules: `${def.attackName}.  ${reach}`,
    short: def.attackName,
    flavor: def.flavor,
  };
}

// --- The card objects ---------------------------------------------------------------------------

export function fitImage(image: Phaser.GameObjects.Image, maxW: number, maxH: number): void {
  const scale = Math.min(maxW / image.width, maxH / image.height);
  image.setScale(scale);
}

/**
 * A row of stats, each a small word over its number, spread evenly along a span.
 * Returns the number texts in order, so a number can change later.
 */
export function statRow(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  blocks: StatBlock[],
  at: { x: number; wordY: number; numberY: number; span: number },
  size: { word: number; number: number },
  ink: string,
): Phaser.GameObjects.Text[] {
  const step = at.span / Math.max(1, blocks.length);
  return blocks.map((block, i) => {
    const x = at.x - at.span / 2 + step * (i + 0.5);
    const word = scene.add
      .text(x, at.wordY, block.label, { fontFamily: FONT_BODY, fontSize: `${size.word}px`, fontStyle: 'bold', color: ink, resolution: 2 })
      .setOrigin(0.5);
    const number = scene.add
      .text(x, at.numberY, block.value, { fontFamily: FONT_DISPLAY, fontSize: `${size.number}px`, color: INK_DARK, resolution: 2 })
      .setOrigin(0.5);
    parent.add([word, number]);
    return number;
  });
}

/** The shield with Defend dice in it.  The piece is cut from Nathan's card template. */
export function shieldBadge(scene: Phaser.Scene, parent: Phaser.GameObjects.Container, x: number, y: number, width: number, defend: number): void {
  const shield = scene.add.image(x, y, 'card-shield');
  shield.setScale(width / shield.width);
  const number = scene.add
    .text(x - width * 0.01, y - width * 0.046, String(defend), {
      fontFamily: FONT_DISPLAY,
      fontSize: `${Math.round(width * 0.46)}px`,
      color: INK_DARK,
      resolution: 2,
    })
    .setOrigin(0.5);
  parent.add([shield, number]);
}

/*
 * Where things sit on Nathan's card front.  The slicer cuts it to 600 by 832 pixels, two
 * pixels to a card unit, and every number below was measured on that cut on 2026-12-06.
 */
const FRONT = {
  /** The title plate: its middle, and the room a name has. */
  plate: { x: 300, y: 77, room: 372 },
  /** The small line under the plate. */
  label: { x: 300, y: 143 },
  /** The hero's picture, standing on the rule above the stats. */
  figure: { x: 306, bottom: 552, w: 440, h: 388 },
  /** The shield, over the lower left of the picture. */
  shield: { x: 96, y: 486, w: 118 },
  /** The hero's stats, between two thin rules, and the line under them. */
  heroStats: { x: 300, wordY: 582, numberY: 628, span: 450, ruleTop: 562, ruleBottom: 662, ruleLeft: 72, ruleRight: 528 },
  heroNote: { x: 300, y: 704 },
  /** A gear card. */
  gearArt: { x: 300, y: 318, w: 400, h: 296 },
  gearStats: { x: 300, y: 514 },
  gearRules: { x: 300, top: 548, room: 440 },
};

/** The room the small line under the title plate has, in card units. */
const LABEL_ROOM = 196;

/** Card units from a card's middle, for a place given in pixels of the 600 by 832 cut. */
const ux = (px: number): number => px / 2 - CARD_W / 2;
const uy = (px: number): number => px / 2 - CARD_H / 2;

/** A full card for the hand: the card front, a picture, and what the card says.  Its origin is its center. */
export class CardView extends Phaser.GameObjects.Container {
  readonly spec: CardSpec;
  private numbers: Phaser.GameObjects.Text[] = [];
  private note: Phaser.GameObjects.Text | null = null;

  constructor(scene: Phaser.Scene, spec: CardSpec) {
    super(scene, 0, 0);
    this.spec = spec;
    const ink = INK[spec.face];

    const front = scene.add.image(0, 0, 'card-front').setDisplaySize(CARD_W, CARD_H);
    const name = scene.add
      .text(ux(FRONT.plate.x), uy(FRONT.plate.y), spec.name, { fontFamily: FONT_DISPLAY, fontSize: '23px', color: ink, resolution: 2 })
      .setOrigin(0.5);
    // Long names shrink to fit the plate.
    const room = FRONT.plate.room / 2;
    if (name.width > room) {
      name.setScale(room / name.width);
    }
    const label = scene.add
      .text(ux(FRONT.label.x), uy(FRONT.label.y) + 2, spec.label, {
        fontFamily: FONT_BODY,
        fontSize: '17px',
        fontStyle: 'bold',
        color: INK_DARK,
        resolution: 2,
      })
      .setOrigin(0.5);
    // A long label shrinks to fit the card.
    if (label.width > LABEL_ROOM) {
      label.setScale(LABEL_ROOM / label.width);
    }
    this.add([front, name, label]);

    if (spec.face === 'hero') {
      // The hero's card stays lean: the picture, Defend in the shield, and the stats as numbers.
      const art = scene.add.image(ux(FRONT.figure.x), uy(FRONT.figure.bottom), spec.art).setOrigin(0.5, 1);
      fitImage(art, FRONT.figure.w / 2, FRONT.figure.h / 2);
      this.add(art);
      if (spec.defend !== undefined) {
        shieldBadge(scene, this, ux(FRONT.shield.x), uy(FRONT.shield.y), FRONT.shield.w / 2, spec.defend);
      }
      const row = FRONT.heroStats;
      const rules = scene.add.graphics();
      rules.lineStyle(1.2, 0x3d2414, 0.3);
      rules.lineBetween(ux(row.ruleLeft), uy(row.ruleTop), ux(row.ruleRight), uy(row.ruleTop));
      rules.lineBetween(ux(row.ruleLeft), uy(row.ruleBottom), ux(row.ruleRight), uy(row.ruleBottom));
      this.add(rules);
      this.numbers = statRow(
        scene,
        this,
        spec.blocks,
        { x: ux(row.x), wordY: uy(row.wordY), numberY: uy(row.numberY), span: row.span / 2 },
        { word: 17, number: 30 },
        ink,
      );
      this.note = scene.add
        .text(ux(FRONT.heroNote.x), uy(FRONT.heroNote.y), spec.rules, { fontFamily: FONT_BODY, fontSize: '21px', fontStyle: 'bold', color: INK_DARK, resolution: 2 })
        .setOrigin(0.5);
      this.add(this.note);
    } else {
      const art = scene.add.image(ux(FRONT.gearArt.x), uy(FRONT.gearArt.y), spec.art);
      fitImage(art, FRONT.gearArt.w / 2, FRONT.gearArt.h / 2);
      const stats = scene.add
        .text(ux(FRONT.gearStats.x), uy(FRONT.gearStats.y), spec.stats, { fontFamily: FONT_DISPLAY, fontSize: '23px', color: ink, resolution: 2 })
        .setOrigin(0.5);
      // Nathan, 2026-12-07: the bottom text on the cards was "hard to read even at full screen."
      // The small card now carries a few large words.  The full rules and the flavor line are on
      // the opened card, a right click away.
      const rules = scene.add
        .text(ux(FRONT.gearRules.x), uy(FRONT.gearRules.top) + 8, spec.short, {
          fontFamily: FONT_BODY,
          fontSize: '26px',
          fontStyle: 'bold',
          color: INK_DARK,
          align: 'center',
          wordWrap: { width: FRONT.gearRules.room / 2 },
          resolution: 2,
        })
        .setOrigin(0.5, 0);
      this.add([art, stats, rules]);
    }

    this.setSize(CARD_W, CARD_H);
    scene.add.existing(this);
  }

  /** Writes the stats again, in the same order, when a number changes. */
  setBlocks(blocks: StatBlock[]): void {
    blocks.forEach((block, i) => this.numbers[i]?.setText(block.value));
  }

  /** The line under the hero's stats. */
  setNote(text: string): void {
    this.note?.setText(text);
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
