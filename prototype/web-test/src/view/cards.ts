import * as Phaser from 'phaser';
import type { GearDef, HeroDef, MonsterDef } from '../data/types';
import type { Actor } from '../game/world';
import { CELL, COLOR, CSS, FONT_BODY, FONT_DISPLAY } from './theme';

/*
 * Cards.
 *
 * A full card is one of Nathan's two blank card fronts, a picture from the source art, and
 * what the card says, written into the places the front gives it.
 *
 *   A character card (a hero or an enemy) is "Blank Sci-Fi  Card Template.png": the shield
 *   holds Defend, the twelve boxes hold Body, and the two ruled lines hold Mind and Attack.
 *
 *   A gear card is "Blank Futuristic Industrial Frame.png", the same frame with an open face.
 *
 * The small enemy cards in the top row are still drawn in code.
 * Nothing on a card animates by itself.  Cards move as whole objects.
 */

/** Size of a full card before any scaling.  It keeps the shape of Nathan's card fronts. */
export const CARD_W = 300;
export const CARD_H = 416;
/** Size of a small enemy card in the top row. */
export const MINI_W = 110;
export const MINI_H = 146;

export type CardFace = 'hero' | 'melee' | 'ranged' | 'heal' | 'enemy';

export interface CardSpec {
  face: CardFace;
  name: string;
  /** The small line under the title plate, such as "HERO  HEAVY". */
  label: string;
  art: string;
  /** A character card's numbers.  A gear card has none. */
  sheet?: CharacterSheet;
  /** A gear card's one line of numbers. */
  stats: string;
  /** A gear card's rules text. */
  rules: string;
  /** On a gear card it sits at the bottom.  On an enemy's card it takes the second ruled line. */
  flavor: string;
}

/** What a character card writes into the shield, the boxes and the ruled lines. */
export interface CharacterSheet {
  /** Defend dice, in the shield. */
  defend: number;
  /** Body points, one to a box.  Lost points show as empty rings. */
  body: number;
  maxBody: number;
  /** Mind points, a short row of boxes on the first ruled line.  Left out when the card has none. */
  mind?: number;
  attack: CardAttack;
}

export interface CardAttack {
  dice: number;
  /** What the attack is made with, such as "Power Fist" or "Ray Rifle, 5 cells". */
  note: string;
}

/** The ink each kind of card is written in. */
const INK: Record<CardFace, string> = {
  hero: '#a3410f',
  melee: '#8f3a0c',
  ranged: '#12656c',
  heal: '#2f6f1c',
  enemy: '#8a1820',
};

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

export function heroSpec(hero: Actor): CardSpec {
  const def = hero.hero as HeroDef;
  return {
    face: 'hero',
    name: def.name,
    label: `HERO   ${def.role.toUpperCase()}`,
    art: def.art,
    sheet: { defend: def.defendDice, body: hero.body, maxBody: def.body, mind: def.mind, attack: heroAttack(hero) },
    stats: '',
    rules: '',
    flavor: '',
  };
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
  const note = def.reach > 1 ? `${def.attackName}, ${def.reach} cells` : def.attackName;
  return {
    face: 'enemy',
    name: def.name,
    label: `ENEMY   ${def.family.toUpperCase()}`,
    art: def.art,
    sheet: { defend: def.defendDice, body: def.body, maxBody: def.body, attack: { dice: def.attackDice, note } },
    stats: '',
    rules: '',
    flavor: def.flavor,
  };
}

// --- The card objects ---------------------------------------------------------------------------

function fitImage(image: Phaser.GameObjects.Image, maxW: number, maxH: number): void {
  const scale = Math.min(maxW / image.width, maxH / image.height);
  image.setScale(scale);
}

/*
 * Where things sit on Nathan's card fronts.  The slicer cuts both fronts to 600 by 832 pixels,
 * two pixels to a card unit, and every number below was measured on that cut on 2026-12-06.
 */
const FRONT = {
  /** The title plate: its middle, and the room a name has. */
  plate: { x: 300, y: 77, room: 372 },
  /** The small line under the plate. */
  label: { x: 300, y: 143 },
  /** A character's picture stands on the box grid's frame. */
  figure: { x: 306, bottom: 525, w: 440, h: 364 },
  /** The shield piece, and the middle of its face. */
  shield: { x: 92.6, y: 468.4, w: 118, h: 120, faceX: 91.5, faceY: 463 },
  /** The middle of each box: six across, two down. */
  boxX: [89, 173, 257.5, 342.5, 427, 510.5],
  boxY: [565, 616.5],
  /** The two ruled lines. */
  lineY: [696, 736],
  lineLeft: 68,
  lineRight: 532,
  /** A gear card's open face. */
  gearArt: { x: 300, y: 318, w: 400, h: 296 },
  gearStats: { x: 300, y: 514 },
  gearRules: { x: 300, top: 548, room: 440 },
  gearFlavor: { x: 300, bottom: 746, room: 430 },
};

/** Card units from a card's middle, for a place given in pixels of the 600 by 832 cut. */
const ux = (px: number): number => px / 2 - CARD_W / 2;
const uy = (px: number): number => px / 2 - CARD_H / 2;

/** Colors on the parchment. */
const INK_DARK = '#3d2414';
const INK_SOFT = '#6f5236';
const BODY_PIP: Record<'hero' | 'enemy', number> = { hero: 0x1c8f99, enemy: 0xc02a32 };
const MIND_PIP = 0x6a3fb8;
const PIP_EDGE = 0x2a1a10;
/** The most Body a card shows as boxes.  The template has twelve. */
const MAX_BOXES = FRONT.boxX.length * FRONT.boxY.length;

/** A full card: a card front, a picture, and what the card says.  Its origin is its center. */
export class CardView extends Phaser.GameObjects.Container {
  readonly spec: CardSpec;
  private readonly sheet: CharacterSheet | null;
  private readonly pips: Phaser.GameObjects.Graphics | null = null;
  private readonly bodyText: Phaser.GameObjects.Text | null = null;
  private attackParts: Phaser.GameObjects.Text[] = [];
  private attackLine = 0;

  constructor(scene: Phaser.Scene, spec: CardSpec) {
    super(scene, 0, 0);
    this.spec = spec;
    this.sheet = spec.sheet ? { ...spec.sheet } : null;
    const ink = INK[spec.face];

    const front = scene.add.image(0, 0, this.sheet ? 'card-front-character' : 'card-front-gear').setDisplaySize(CARD_W, CARD_H);
    this.add(front);

    const name = scene.add
      .text(ux(FRONT.plate.x), uy(FRONT.plate.y), spec.name, { fontFamily: FONT_DISPLAY, fontSize: '23px', color: ink, resolution: 2 })
      .setOrigin(0.5);
    // Long names shrink to fit the plate.
    const room = FRONT.plate.room / 2;
    if (name.width > room) {
      name.setScale(room / name.width);
    }
    const label = scene.add
      .text(ux(FRONT.label.x), uy(FRONT.label.y), spec.label, {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: INK_SOFT,
        resolution: 2,
      })
      .setOrigin(0.5);

    if (this.sheet) {
      // The picture goes down first, so the shield and the boxes stay on top of it.
      const art = scene.add.image(ux(FRONT.figure.x), uy(FRONT.figure.bottom), spec.art).setOrigin(0.5, 1);
      fitImage(art, FRONT.figure.w / 2, FRONT.figure.h / 2);
      const shield = scene.add
        .image(ux(FRONT.shield.x), uy(FRONT.shield.y), 'card-shield')
        .setDisplaySize(FRONT.shield.w / 2, FRONT.shield.h / 2);
      const defend = scene.add
        .text(ux(FRONT.shield.faceX), uy(FRONT.shield.faceY), String(this.sheet.defend), {
          fontFamily: FONT_DISPLAY,
          fontSize: '27px',
          color: INK_DARK,
          resolution: 2,
        })
        .setOrigin(0.5);
      this.add([art, shield, defend, name, label]);

      this.pips = scene.add.graphics();
      this.bodyText = scene.add
        .text(ux(300), uy((FRONT.boxY[0] + FRONT.boxY[1]) / 2), '', { fontFamily: FONT_DISPLAY, fontSize: '26px', color: INK_DARK, resolution: 2 })
        .setOrigin(0.5)
        .setVisible(false);
      this.add([this.pips, this.bodyText]);
      this.drawBody();

      // The ruled lines: Mind first when the card has it, then Attack, then a line of flavor.
      let line = 0;
      if (this.sheet.mind !== undefined) {
        this.writeMind(line, this.sheet.mind);
        line += 1;
      }
      this.attackLine = line;
      this.writeAttack();
      line += 1;
      if (line < FRONT.lineY.length && spec.flavor) {
        const flavor = scene.add
          .text(ux(300), uy(FRONT.lineY[line]) - 3, spec.flavor, {
            fontFamily: FONT_BODY,
            fontSize: '13px',
            fontStyle: 'italic',
            color: INK_SOFT,
            resolution: 2,
          })
          .setOrigin(0.5, 1);
        const lineRoom = (FRONT.lineRight - FRONT.lineLeft) / 2;
        if (flavor.width > lineRoom) {
          flavor.setScale(lineRoom / flavor.width);
        }
        this.add(flavor);
      }
    } else {
      const art = scene.add.image(ux(FRONT.gearArt.x), uy(FRONT.gearArt.y), spec.art);
      fitImage(art, FRONT.gearArt.w / 2, FRONT.gearArt.h / 2);
      const stats = scene.add
        .text(ux(FRONT.gearStats.x), uy(FRONT.gearStats.y), spec.stats, { fontFamily: FONT_DISPLAY, fontSize: '23px', color: ink, resolution: 2 })
        .setOrigin(0.5);
      const rules = scene.add
        .text(ux(FRONT.gearRules.x), uy(FRONT.gearRules.top), spec.rules, {
          fontFamily: FONT_BODY,
          fontSize: '16px',
          color: INK_DARK,
          align: 'center',
          wordWrap: { width: FRONT.gearRules.room / 2 },
          resolution: 2,
        })
        .setOrigin(0.5, 0);
      const flavor = scene.add
        .text(ux(FRONT.gearFlavor.x), uy(FRONT.gearFlavor.bottom), spec.flavor, {
          fontFamily: FONT_BODY,
          fontSize: '12px',
          fontStyle: 'italic',
          color: INK_SOFT,
          align: 'center',
          wordWrap: { width: FRONT.gearFlavor.room / 2 },
          resolution: 2,
        })
        .setOrigin(0.5, 1);
      // Flavor only shows when it does not run into the rules text.
      flavor.setVisible(rules.y + rules.height + 4 < flavor.y - flavor.height);
      this.add([art, name, label, stats, rules, flavor]);
    }

    this.setSize(CARD_W, CARD_H);
    scene.add.existing(this);
  }

  /** Body points now.  A lost point turns from a pip into an empty ring. */
  setBody(body: number): void {
    if (this.sheet) {
      this.sheet.body = body;
      this.drawBody();
    }
  }

  /** The attack a bump makes, when the readied weapon changes. */
  setAttack(attack: CardAttack): void {
    if (this.sheet) {
      this.sheet.attack = attack;
      this.writeAttack();
    }
  }

  /** One pip to a box, filling the top row first. */
  private drawBody(): void {
    const sheet = this.sheet;
    const g = this.pips;
    if (!sheet || !g || !this.bodyText) {
      return;
    }
    g.clear();
    if (sheet.maxBody > MAX_BOXES) {
      // More Body than boxes: write the number across the grid.
      this.bodyText.setText(`BODY ${sheet.body} / ${sheet.maxBody}`).setVisible(true);
      return;
    }
    this.bodyText.setVisible(false);
    const fill = BODY_PIP[this.spec.face === 'enemy' ? 'enemy' : 'hero'];
    const across = FRONT.boxX.length;
    for (let i = 0; i < sheet.maxBody; i += 1) {
      const x = ux(FRONT.boxX[i % across]);
      const y = uy(FRONT.boxY[Math.floor(i / across)]);
      if (i < sheet.body) {
        g.fillStyle(PIP_EDGE, 1);
        g.fillCircle(x, y, 9.6);
        g.fillStyle(fill, 1);
        g.fillCircle(x, y, 8);
        g.fillStyle(0xffffff, 0.35);
        g.fillCircle(x - 2.5, y - 2.7, 2.4);
      } else {
        g.lineStyle(1.8, PIP_EDGE, 0.5);
        g.strokeCircle(x, y, 8);
      }
    }
  }

  /** A word in small capitals at the left end of a ruled line. */
  private lineWord(line: number, word: string): Phaser.GameObjects.Text {
    const text = this.scene.add
      .text(ux(FRONT.lineLeft), uy(FRONT.lineY[line]) - 4, word, {
        fontFamily: FONT_BODY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: INK[this.spec.face],
        resolution: 2,
      })
      .setOrigin(0, 1);
    this.add(text);
    return text;
  }

  /** Mind: a short row of small boxes on a ruled line, one pip to a box. */
  private writeMind(line: number, mind: number): void {
    const word = this.lineWord(line, 'MIND');
    const start = word.x + word.width + 9;
    const side = 15;
    const gap = 4;
    const bottom = uy(FRONT.lineY[line]) - 3.5;
    const g = this.scene.add.graphics();
    for (let i = 0; i < mind; i += 1) {
      const x = start + i * (side + gap);
      g.fillStyle(0xf4ecdc, 0.85);
      g.fillRect(x, bottom - side, side, side);
      g.lineStyle(1.5, 0x3b3f47, 1);
      g.strokeRect(x, bottom - side, side, side);
      g.fillStyle(PIP_EDGE, 1);
      g.fillCircle(x + side / 2, bottom - side / 2, 5);
      g.fillStyle(MIND_PIP, 1);
      g.fillCircle(x + side / 2, bottom - side / 2, 3.9);
    }
    this.add(g);
  }

  /** Attack: the dice, then what the attack is made with. */
  private writeAttack(): void {
    const sheet = this.sheet;
    if (!sheet) {
      return;
    }
    this.attackParts.forEach((part) => part.destroy());
    const line = this.attackLine;
    const y = uy(FRONT.lineY[line]);
    const word = this.lineWord(line, 'ATTACK');
    const dice = this.scene.add
      .text(word.x + word.width + 8, y - 1, String(sheet.attack.dice), { fontFamily: FONT_DISPLAY, fontSize: '19px', color: INK_DARK, resolution: 2 })
      .setOrigin(0, 1);
    const note = this.scene.add
      .text(dice.x + dice.width + 8, y - 3.5, sheet.attack.note, { fontFamily: FONT_BODY, fontSize: '13px', color: INK_DARK, resolution: 2 })
      .setOrigin(0, 1);
    const noteRoom = ux(FRONT.lineRight) - note.x;
    if (note.width > noteRoom) {
      note.setScale(noteRoom / note.width);
    }
    this.add([dice, note]);
    this.attackParts = [word, dice, note];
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
