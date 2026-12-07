import * as Phaser from 'phaser';
import type { HeroDef } from '../data/types';
import type { Actor } from '../game/world';
import { heroAttack } from './cards';
import { CSS, FONT_BODY, FONT_DISPLAY } from './theme';

/*
 * The dossier: the hero's full sheet.  Clicking the hero's card opens it.
 *
 * Set by Nathan on 2026-12-06: the hero's card should also be "a place we can store other
 * info," and the card in the hand stays lean.
 *
 * The frame is Nathan's wide panel with a title bar.  What is written on it, and where, is a
 * PLACEHOLDER layout: it will change to fit a dossier frame with its own panels when he draws
 * one.  Credits come from kills and loot since v0.1.17.  Cows rescued and status have no rules
 * in the web test yet.
 */

/** The dossier on screen.  It keeps the shape of Nathan's panel. */
export const DOSSIER_W = 1100;
export const DOSSIER_H = 548;

/*
 * Where things sit on the panel, measured on 2026-12-06 with the panel drawn 1100 by 548.
 * The title bar's middle is 69 down.  The open face is clear from 56 to 1044 across and from
 * 122 to 490 down.
 */
const TITLE_Y = 69;
const TOP = 122;
/** The middle of the picture's column. */
const COL_A = 190;
const COL_B = 348;
const COL_C = 710;
const RIGHT = 1038;

const BODY_PIP = 0x1c8f99;
const MIND_PIP = 0x6a3fb8;
const PIP_EDGE = 0x2a1a10;
const INK_SOFT = '#6f5236';
const INK_HERO = '#a3410f';

/** Builds the dossier for one hero.  Its origin is its center. */
export function makeDossier(scene: Phaser.Scene, hero: Actor, credits = 0): Phaser.GameObjects.Container {
  const def = hero.hero as HeroDef;
  const root = scene.add.container(0, 0);
  root.add(scene.add.image(0, 0, 'panel-wide-title').setDisplaySize(DOSSIER_W, DOSSIER_H));
  const g = scene.add.graphics();
  root.add(g);
  // Every place below is given from the panel's top left corner.
  const left = -DOSSIER_W / 2;
  const top = -DOSSIER_H / 2;

  const write = (x: number, y: number, text: string, style: Phaser.Types.GameObjects.Text.TextStyle): Phaser.GameObjects.Text => {
    const made = scene.add.text(left + x, top + y, text, { resolution: 2, ...style });
    root.add(made);
    return made;
  };
  const word = (x: number, y: number, text: string): Phaser.GameObjects.Text =>
    write(x, y, text, { fontFamily: FONT_BODY, fontSize: '13px', fontStyle: 'bold', color: INK_HERO });
  const value = (x: number, y: number, text: string): Phaser.GameObjects.Text =>
    write(x, y, text, { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.brown });
  const small = (x: number, y: number, text: string): Phaser.GameObjects.Text =>
    write(x, y, text, { fontFamily: FONT_BODY, fontSize: '15px', color: INK_SOFT });
  const pips = (x: number, y: number, now: number, max: number, color: number): void => {
    for (let i = 0; i < max; i += 1) {
      const cx = left + x + i * 27;
      const cy = top + y;
      if (i < now) {
        g.fillStyle(PIP_EDGE, 1);
        g.fillCircle(cx, cy, 10.5);
        g.fillStyle(color, 1);
        g.fillCircle(cx, cy, 8.6);
      } else {
        g.lineStyle(2, PIP_EDGE, 0.5);
        g.strokeCircle(cx, cy, 8.6);
      }
    }
  };
  const rule = (x: number): void => {
    g.lineStyle(1.5, 0x3d2414, 0.28);
    g.lineBetween(left + x, top + TOP + 6, left + x, top + 484);
  };

  // The title bar.
  write(140, TITLE_Y, 'DOSSIER', { fontFamily: FONT_DISPLAY, fontSize: '28px', color: CSS.brown }).setOrigin(0, 0.5);
  write(960, TITLE_Y, def.name, { fontFamily: FONT_DISPLAY, fontSize: '26px', color: INK_HERO }).setOrigin(1, 0.5);

  // The picture.
  const art = scene.add.image(left + COL_A, top + 300, def.art);
  art.setScale(Math.min(244 / art.width, 300 / art.height));
  root.add(art);
  word(COL_A, 462, def.role.toUpperCase()).setOrigin(0.5, 0);
  rule(332);

  // The numbers.
  const attack = heroAttack(hero);
  word(COL_B, TOP, 'BODY');
  pips(COL_B + 12, TOP + 32, hero.body, def.body, BODY_PIP);
  write(676, TOP + 32, `${hero.body} / ${def.body}`, { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.brown }).setOrigin(1, 0.5);

  word(COL_B, TOP + 56, 'MIND');
  pips(COL_B + 12, TOP + 88, def.mind, def.mind, MIND_PIP);
  write(676, TOP + 88, String(def.mind), { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.brown }).setOrigin(1, 0.5);

  word(COL_B, TOP + 114, 'DEFEND');
  const defend = value(COL_B, TOP + 130, `${def.defendDice} dice`);
  small(defend.x - left + defend.width + 12, TOP + 136, `A die blocks on ${def.blockOn} or higher.`);

  word(COL_B, TOP + 168, 'ATTACK');
  value(COL_B, TOP + 184, `${attack.dice} dice, ${attack.note}`);
  small(COL_B, TOP + 212, `Bare hands roll ${def.unarmedDice}.`);

  word(COL_B, TOP + 248, 'NOTES');
  write(COL_B, TOP + 266, `${def.flavor}  Bump an enemy to swing.  Drag gear onto a target to use it.`, {
    fontFamily: FONT_BODY,
    fontSize: '14px',
    color: CSS.brown,
    wordWrap: { width: 326 },
    lineSpacing: 2,
  });
  rule(693);

  // What the hero carries.
  word(COL_C, TOP, 'GEAR');
  const shown = hero.hand.slice(0, 5);
  shown.forEach((card, i) => {
    const y = TOP + 22 + i * 46;
    write(COL_C, y, card.gear.name, { fontFamily: FONT_DISPLAY, fontSize: '18px', color: CSS.brown });
    write(COL_C, y + 22, card.gear.text, { fontFamily: FONT_BODY, fontSize: '14px', color: INK_SOFT });
  });
  if (hero.hand.length === 0) {
    small(COL_C, TOP + 24, 'Nothing.');
  } else if (hero.hand.length > shown.length) {
    write(RIGHT, TOP, `and ${hero.hand.length - shown.length} more`, { fontFamily: FONT_BODY, fontSize: '13px', color: INK_SOFT }).setOrigin(1, 0);
  }

  // What the hero has earned, and what ails the hero.
  const tally = (x: number, title: string, text: string, size: string): void => {
    word(x, TOP + 284, title);
    write(x, TOP + 302, text, { fontFamily: FONT_DISPLAY, fontSize: size, color: CSS.brown });
  };
  tally(COL_C, 'COWS RESCUED', '0', '40px');
  tally(COL_C + 134, 'CREDITS', String(credits), '40px');
  tally(COL_C + 226, 'STATUS', 'None', '26px');

  root.setSize(DOSSIER_W, DOSSIER_H);
  return root;
}
