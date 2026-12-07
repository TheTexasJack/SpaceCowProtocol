import * as Phaser from 'phaser';
import { type CardSpec, INK, INK_DARK, INK_SOFT, fitImage, shieldBadge, statRow } from './cards';
import { FONT_BODY, FONT_DISPLAY } from './theme';

/*
 * An opened card: a gear card or an enemy's card, large, with room to read.
 *
 * Set by Nathan on 2026-12-06: a right click opens a card, gear cards included, and flavor
 * text for lore can be added to them later.  The frame is his tall frame.  The open space
 * under the rules text is where that flavor text goes.
 *
 * The hero's card opens the dossier instead (dossier.ts).
 */

/** The opened card on screen.  It keeps the shape of Nathan's tall frame. */
export const OPEN_W = 510;
export const OPEN_H = 682;

/*
 * Where things sit on the frame, measured on 2026-12-06 with the frame drawn 510 by 682.
 * The open face is clear from 50 to 460 across and from 120 to 610 down.
 */
const PLATE = { x: 255, y: 60, room: 300 };
const LABEL_Y = 124;
const ART = { x: 255, y: 250, w: 330, h: 216 };
const SHIELD = { x: 96, y: 318, w: 80 };
const STATS = { x: 255, wordY: 392, numberY: 424, span: 330, ruleTop: 372, ruleBottom: 450, ruleLeft: 70, ruleRight: 440 };
const TEXT = { x: 255, top: 466, room: 372, bottom: 606 };

/** Builds the opened card.  Its origin is its center. */
export function makeOpenCard(scene: Phaser.Scene, spec: CardSpec): Phaser.GameObjects.Container {
  const root = scene.add.container(0, 0);
  const left = -OPEN_W / 2;
  const top = -OPEN_H / 2;
  const ink = INK[spec.face];
  root.add(scene.add.image(0, 0, 'panel-tall').setDisplaySize(OPEN_W, OPEN_H));

  const name = scene.add
    .text(left + PLATE.x, top + PLATE.y, spec.name, { fontFamily: FONT_DISPLAY, fontSize: '32px', color: ink, resolution: 2 })
    .setOrigin(0.5);
  if (name.width > PLATE.room) {
    name.setScale(PLATE.room / name.width);
  }
  const label = scene.add
    .text(left + PLATE.x, top + LABEL_Y, spec.label, { fontFamily: FONT_BODY, fontSize: '14px', fontStyle: 'bold', color: INK_SOFT, resolution: 2 })
    .setOrigin(0.5);
  const art = scene.add.image(left + ART.x, top + ART.y, spec.art);
  fitImage(art, ART.w, ART.h);
  root.add([name, label, art]);
  if (spec.defend !== undefined) {
    shieldBadge(scene, root, left + SHIELD.x, top + SHIELD.y, SHIELD.w, spec.defend);
  }

  // The stats as numbers, between two thin rules.
  const rules = scene.add.graphics();
  rules.lineStyle(1.5, 0x3d2414, 0.3);
  rules.lineBetween(left + STATS.ruleLeft, top + STATS.ruleTop, left + STATS.ruleRight, top + STATS.ruleTop);
  rules.lineBetween(left + STATS.ruleLeft, top + STATS.ruleBottom, left + STATS.ruleRight, top + STATS.ruleBottom);
  root.add(rules);
  statRow(
    scene,
    root,
    spec.blocks,
    { x: left + STATS.x, wordY: top + STATS.wordY, numberY: top + STATS.numberY, span: STATS.span },
    { word: 14, number: 34 },
    ink,
  );

  // What the card does, then its flavor text.  More lore fits under it later.
  const text = scene.add
    .text(left + TEXT.x, top + TEXT.top, spec.rules, {
      fontFamily: FONT_BODY,
      fontSize: '19px',
      color: INK_DARK,
      align: 'center',
      wordWrap: { width: TEXT.room },
      resolution: 2,
    })
    .setOrigin(0.5, 0);
  const flavor = scene.add
    .text(left + TEXT.x, text.y + text.height + 14, spec.flavor, {
      fontFamily: FONT_BODY,
      fontSize: '17px',
      fontStyle: 'italic',
      color: INK_SOFT,
      align: 'center',
      wordWrap: { width: TEXT.room },
      lineSpacing: 3,
      resolution: 2,
    })
    .setOrigin(0.5, 0);
  // Text that runs past the frame's open face shrinks to stay inside it.
  const room = top + TEXT.bottom - flavor.y;
  if (flavor.height > room && room > 0) {
    flavor.setScale(room / flavor.height);
  }
  root.add([text, flavor]);

  root.setSize(OPEN_W, OPEN_H);
  return root;
}
