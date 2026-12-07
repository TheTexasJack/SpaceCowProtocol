import * as Phaser from 'phaser';
import type { HeroDef } from '../data/types';
import type { Actor } from '../game/world';
import { heroAttack } from './cards';
import { COLOR, CSS, FONT_BODY, FONT_DISPLAY } from './theme';

/*
 * The dossier: the hero's full sheet.  Clicking the hero's card opens it.
 *
 * Set by Nathan on 2026-12-06: the hero's card should also be "a place we can store other
 * info," the card in the hand stays lean, and he is drawing the dossier frame himself.
 *
 * Until his frame arrives this is a PLACEHOLDER drawn in code.  The panels and their order
 * will change to fit his art.  Cows rescued and credits have no rules in the web test yet.
 */

export const DOSSIER_W = 1040;
export const DOSSIER_H = 600;

const PAPER = 0xf7efd9;
const PAPER_EDGE = 0xb9a274;
const BODY_PIP = 0x1c8f99;
const MIND_PIP = 0x6a3fb8;
const PIP_EDGE = 0x2a1a10;
const INK_SOFT = '#6f5236';

/** Builds the dossier for one hero.  Its origin is its center. */
export function makeDossier(scene: Phaser.Scene, hero: Actor): Phaser.GameObjects.Container {
  const def = hero.hero as HeroDef;
  const root = scene.add.container(0, 0);
  const g = scene.add.graphics();
  root.add(g);
  // Every place below is given from the dossier's top left corner.
  const left = -DOSSIER_W / 2;
  const top = -DOSSIER_H / 2;

  const write = (x: number, y: number, text: string, style: Phaser.Types.GameObjects.Text.TextStyle): Phaser.GameObjects.Text => {
    const made = scene.add.text(left + x, top + y, text, { resolution: 2, ...style });
    root.add(made);
    return made;
  };
  const panel = (x: number, y: number, w: number, h: number, title: string): void => {
    g.fillStyle(PAPER, 1);
    g.fillRoundedRect(left + x, top + y, w, h, 8);
    g.lineStyle(2, PAPER_EDGE, 1);
    g.strokeRoundedRect(left + x, top + y, w, h, 8);
    write(x + 14, y + 10, title, { fontFamily: FONT_BODY, fontSize: '13px', fontStyle: 'bold', color: CSS.orangeDark });
  };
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

  // The folder: a steel edge, a paper face, and a band across the top.
  g.fillStyle(COLOR.steelDark, 1);
  g.fillRoundedRect(left, top, DOSSIER_W, DOSSIER_H, 22);
  g.lineStyle(3, COLOR.steel, 1);
  g.strokeRoundedRect(left, top, DOSSIER_W, DOSSIER_H, 22);
  g.fillStyle(COLOR.cream, 1);
  g.fillRoundedRect(left + 12, top + 12, DOSSIER_W - 24, DOSSIER_H - 24, 14);
  g.fillStyle(COLOR.orangeDark, 1);
  g.fillRoundedRect(left + 12, top + 12, DOSSIER_W - 24, 58, { tl: 14, tr: 14, bl: 0, br: 0 });
  write(36, 41, 'DOSSIER', { fontFamily: FONT_DISPLAY, fontSize: '30px', color: CSS.cream }).setOrigin(0, 0.5);
  write(DOSSIER_W - 36, 41, def.name, { fontFamily: FONT_DISPLAY, fontSize: '26px', color: CSS.cream }).setOrigin(1, 0.5);

  // The picture.
  panel(28, 86, 290, 396, def.role.toUpperCase());
  const art = scene.add.image(left + 173, top + 286, def.art);
  art.setScale(Math.min(262 / art.width, 340 / art.height));
  root.add(art);

  // The numbers.
  const attack = heroAttack(hero);
  panel(334, 86, 350, 396, 'VITALS');
  const row = (y: number, word: string): void => {
    write(352, y, word, { fontFamily: FONT_BODY, fontSize: '13px', fontStyle: 'bold', color: INK_SOFT });
  };
  const value = (y: number, text: string): Phaser.GameObjects.Text =>
    write(352, y, text, { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.brown });
  const small = (y: number, text: string): Phaser.GameObjects.Text =>
    write(352, y, text, { fontFamily: FONT_BODY, fontSize: '15px', color: INK_SOFT });

  row(122, 'BODY');
  pips(364, 158, hero.body, def.body, BODY_PIP);
  write(666, 158, `${hero.body} / ${def.body}`, { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.brown }).setOrigin(1, 0.5);

  row(190, 'MIND');
  pips(364, 226, def.mind, def.mind, MIND_PIP);
  write(666, 226, String(def.mind), { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.brown }).setOrigin(1, 0.5);

  row(258, 'DEFEND');
  value(276, `${def.defendDice} dice`);
  small(304, `A die blocks on ${def.blockOn} or higher.`);

  row(338, 'ATTACK');
  value(356, `${attack.dice} dice, ${attack.note}`);
  small(384, `Bare hands roll ${def.unarmedDice}.`);

  row(420, 'STATUS');
  value(438, 'None');

  // What the hero carries, and what the hero has earned.
  panel(700, 86, 312, 250, 'GEAR');
  const shown = hero.hand.slice(0, 4);
  shown.forEach((card, i) => {
    const y = 116 + i * 50;
    write(716, y, card.gear.name, { fontFamily: FONT_DISPLAY, fontSize: '18px', color: CSS.brown });
    write(716, y + 23, card.gear.text, { fontFamily: FONT_BODY, fontSize: '14px', color: INK_SOFT });
  });
  if (hero.hand.length === 0) {
    write(716, 120, 'Nothing.', { fontFamily: FONT_BODY, fontSize: '15px', color: INK_SOFT });
  } else if (hero.hand.length > shown.length) {
    write(996, 96, `and ${hero.hand.length - shown.length} more`, { fontFamily: FONT_BODY, fontSize: '13px', color: INK_SOFT }).setOrigin(1, 0);
  }

  panel(700, 348, 150, 134, 'COWS RESCUED');
  write(775, 428, '0', { fontFamily: FONT_DISPLAY, fontSize: '44px', color: CSS.brown }).setOrigin(0.5);
  panel(862, 348, 150, 134, 'CREDITS');
  write(937, 428, '0', { fontFamily: FONT_DISPLAY, fontSize: '44px', color: CSS.brown }).setOrigin(0.5);

  // Notes.
  panel(28, 494, 984, 62, 'NOTES');
  write(100, 504, `${def.flavor}  Bump an enemy to swing.  Drag gear onto a target to use it.`, {
    fontFamily: FONT_BODY,
    fontSize: '15px',
    color: CSS.brown,
    wordWrap: { width: 896 },
    lineSpacing: 3,
  });

  write(DOSSIER_W / 2, 572, 'Placeholder frame, drawn in code.  The real dossier frame is on its way.', {
    fontFamily: FONT_BODY,
    fontSize: '12px',
    fontStyle: 'italic',
    color: INK_SOFT,
  }).setOrigin(0.5);

  root.setSize(DOSSIER_W, DOSSIER_H);
  return root;
}
