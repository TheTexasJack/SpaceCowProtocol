import * as Phaser from 'phaser';
import '@fontsource/righteous/latin-400.css';
import { GameScene } from './view/GameScene';
import { TitleScene } from './view/TitleScene';
import { VIEW_H, VIEW_W } from './view/theme';

/*
 * The SpaceCow Protocol: web test (WO-001).
 *
 * One room, one door, a short corridor.  Step-based movement, a hand of cards,
 * dice combat, fog of war, and sound that follows the hero.
 *
 * Where things live:
 *   src/data/   heroes, monsters, gear, and the level, as plain tables
 *   src/game/   the rules, with no drawing (tested by `npm test`)
 *   src/view/   everything on screen and everything heard
 */

function start(): void {
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#06080f',
    // Embedded pages may not grab focus on load.  The start click focuses the game instead.
    autoFocus: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: VIEW_W,
      height: VIEW_H,
    },
    render: { antialias: true, roundPixels: false },
    // The title screen comes first.  `?notitle` in the address skips it, for tests and quick checks.
    scene: new URLSearchParams(window.location.search).has('notitle') ? [GameScene] : [TitleScene, GameScene],
  });
}

// Text is drawn to a canvas, so the display font has to be loaded before the first card is made.
const font = document.fonts?.load('24px Righteous');
if (font) {
  // If the font fails to load, the game still starts, in the fallback face.
  void Promise.race([font, new Promise((resolve) => setTimeout(resolve, 1500))]).then(start, start);
} else {
  start();
}
