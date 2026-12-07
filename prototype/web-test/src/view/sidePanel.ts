import * as Phaser from 'phaser';
import type { Tone } from '../game/world';
import { BOARD, COLOR, CSS, DEPTH, FONT_BODY, FONT_DISPLAY, SIDE_W, VIEW_H } from './theme';

/*
 * The panel down the right side: the title and version, the last roll shown as
 * dice, the message log, and the controls.
 */

const X = BOARD.w;
const PAD = 22;
const LOG_TOP = 348;
/** The controls list holds ten lines.  The log ends just above its caption. */
const CONTROLS_TOP = VIEW_H - 296;
const LOG_BOTTOM = CONTROLS_TOP - 16;

const TONE_COLOR: Record<Tone, string> = {
  info: '#cfc7b2',
  hit: CSS.mustard,
  block: CSS.cyan,
  miss: CSS.steel,
  death: '#ff6f6a',
  good: CSS.green,
  bad: '#ff9063',
  system: '#9cc0ff',
  // Words a hero says out loud.
  voice: '#f3e9cf',
};

export interface RollShown {
  attacker: string;
  via: string;
  attackRolls: number[];
  hitOn: number;
  defender: string;
  defendRolls: number[];
  blockOn: number;
  result: string;
  tone: Tone;
}

export class SidePanel {
  private readonly status: Phaser.GameObjects.Text;
  private readonly rollTitle: Phaser.GameObjects.Text;
  private readonly rollResult: Phaser.GameObjects.Text;
  private readonly attackLabel: Phaser.GameObjects.Text;
  private readonly defendLabel: Phaser.GameObjects.Text;
  private readonly controls: Phaser.GameObjects.Text;
  private readonly music: Phaser.GameObjects.Text;
  private readonly volume: Phaser.GameObjects.Text;
  private dice: Phaser.GameObjects.Image[] = [];
  private lines: Phaser.GameObjects.Text[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    onKeys: () => void,
    onMusic: () => void,
    onVolume: (by: number) => void,
  ) {
    const depth = DEPTH.panels + 1;
    // The tiny music switch Nathan asked for, in the corner.  M still silences everything.
    this.music = scene.add
      .text(X + SIDE_W - PAD, 22, '', { fontFamily: FONT_BODY, fontSize: '14.5px', color: CSS.cyan })
      .setOrigin(1, 0)
      .setDepth(depth)
      .setInteractive({ useHandCursor: true });
    this.music.on('pointerdown', () => onMusic());
    // Volume, under the switch: a minus, the step, a plus.  It turns music and sounds together.
    const right = X + SIDE_W - PAD;
    const button = (x: number, word: string, by: number): void => {
      scene.add
        .text(x, 59, word, { fontFamily: FONT_BODY, fontSize: '24px', color: CSS.cyan, padding: { x: 9, y: 2 } })
        .setOrigin(0.5)
        .setDepth(depth)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => onVolume(by));
    };
    button(right - 12, '+', 1);
    button(right - 104, '\u2212', -1);
    this.volume = scene.add
      .text(right - 58, 59, '', { fontFamily: FONT_BODY, fontSize: '14.5px', color: CSS.cyan })
      .setOrigin(0.5)
      .setDepth(depth);
    scene.add
      .text(X + PAD, 22, 'THE SPACECOW\nPROTOCOL', {
        fontFamily: FONT_DISPLAY,
        fontSize: '34px',
        color: CSS.cream,
        lineSpacing: -4,
      })
      .setDepth(depth);
    // Three stripes under the title.
    const stripes = scene.add.graphics().setDepth(depth);
    [COLOR.brown, COLOR.orange, COLOR.mustard].forEach((color, i) => {
      stripes.fillStyle(color, 1);
      stripes.fillRect(X + PAD, 108 + i * 7, SIDE_W - PAD * 2, 5);
    });
    scene.add
      .text(X + PAD, 136, `Web test  v${__APP_VERSION__}`, { fontFamily: FONT_DISPLAY, fontSize: '20px', color: CSS.orange })
      .setDepth(depth);
    this.status = scene.add
      .text(X + SIDE_W - PAD, 140, '', { fontFamily: FONT_BODY, fontSize: '14px', color: CSS.dim, align: 'right' })
      .setOrigin(1, 0)
      .setDepth(depth);

    // The last roll.
    this.caption('LAST ROLL', 178);
    this.rollTitle = scene.add
      .text(X + PAD, 202, 'No dice rolled yet.', { fontFamily: FONT_BODY, fontSize: '15px', color: '#cfc7b2' })
      .setDepth(depth);
    this.attackLabel = scene.add
      .text(X + PAD, 236, '', { fontFamily: FONT_BODY, fontSize: '13px', fontStyle: 'bold', color: CSS.dim })
      .setDepth(depth);
    this.defendLabel = scene.add
      .text(X + PAD, 280, '', { fontFamily: FONT_BODY, fontSize: '13px', fontStyle: 'bold', color: CSS.dim })
      .setDepth(depth);
    this.rollResult = scene.add
      .text(X + SIDE_W - PAD, 198, '', { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.mustard })
      .setOrigin(1, 0)
      .setDepth(depth);

    this.caption('LOG', LOG_TOP - 26);

    this.caption('CONTROLS', CONTROLS_TOP);
    // The same screen the K key opens, for a mouse.
    const change = scene.add
      .text(X + SIDE_W - PAD, CONTROLS_TOP, 'change keys', { fontFamily: FONT_BODY, fontSize: '14.5px', color: CSS.cyan })
      .setOrigin(1, 0)
      .setDepth(depth)
      .setInteractive({ useHandCursor: true });
    change.on('pointerdown', () => onKeys());
    this.controls = scene.add
      .text(X + PAD, CONTROLS_TOP + 24, '', { fontFamily: FONT_BODY, fontSize: '14.5px', color: '#a9b1c0', lineSpacing: 7 })
      .setDepth(depth);
  }

  /** The controls list.  The scene writes it from the keys in use. */
  setControls(lines: string[]): void {
    this.controls.setText(lines.join('\n'));
  }

  private caption(text: string, y: number): void {
    this.scene.add
      .text(X + PAD, y, text, { fontFamily: FONT_DISPLAY, fontSize: '15px', color: CSS.orange })
      .setDepth(DEPTH.panels + 1);
    const line = this.scene.add.graphics().setDepth(DEPTH.panels + 1);
    line.fillStyle(COLOR.panelEdge, 1);
    line.fillRect(X + PAD, y + 20, SIDE_W - PAD * 2, 2);
  }

  setMusic(on: boolean): void {
    this.music.setText(on ? 'music: on' : 'music: off');
  }

  setVolume(step: number): void {
    this.volume.setText(`vol ${step}`);
  }

  setStatus(text: string): void {
    this.status.setText(text);
  }

  /** Shows a roll as dice.  Dice that hit light up orange, and dice that block light up cyan. */
  showRoll(roll: RollShown): void {
    this.dice.forEach((die) => die.destroy());
    this.dice = [];
    const depth = DEPTH.panels + 1;
    this.rollTitle.setText(`${roll.attacker}: ${roll.via}`);
    this.rollResult.setText(roll.result).setColor(TONE_COLOR[roll.tone]);
    this.attackLabel.setText(`ATTACK  hits on ${roll.hitOn}+`);
    this.defendLabel.setText(roll.defendRolls.length > 0 ? `${roll.defender.toUpperCase()} DEFENDS  blocks on ${roll.blockOn}+` : '');
    const row = (rolls: number[], y: number, good: number, lit: number): void => {
      rolls.forEach((value, i) => {
        const on = value >= good;
        const die = this.scene.add
          .image(X + SIDE_W - PAD - 15 - (rolls.length - 1 - i) * 36, y, `die-${value}`)
          .setDisplaySize(30, 30)
          .setTint(on ? lit : 0x596070)
          .setDepth(depth);
        this.dice.push(die);
        this.scene.tweens.add({ targets: die, angle: { from: -40, to: 0 }, scale: { from: die.scale * 1.5, to: die.scale }, duration: 200, delay: i * 30, ease: 'Back.easeOut' });
      });
    };
    row(roll.attackRolls, 245, roll.hitOn, COLOR.mustard);
    row(roll.defendRolls, 289, roll.blockOn, COLOR.cyan);
  }

  /**
   * Adds a line at the bottom of the log.  Older lines slide up and fade.  A line with a `key`
   * takes the place of the line before it when that one has the same key, so a switch pressed
   * ten times leaves one line.
   */
  log(text: string, tone: Tone, key?: string): void {
    const last = this.lines[this.lines.length - 1];
    if (key && last && last.getData('key') === key) {
      this.lines.pop();
      last.destroy();
    }
    const line = this.scene.add
      .text(X + PAD, 0, text, {
        fontFamily: FONT_BODY,
        fontSize: '14.5px',
        color: TONE_COLOR[tone],
        wordWrap: { width: SIDE_W - PAD * 2 },
        lineSpacing: 2,
      })
      .setDepth(DEPTH.panels + 1);
    if (key) {
      line.setData('key', key);
    }
    this.lines.push(line);
    let y = LOG_BOTTOM;
    for (let i = this.lines.length - 1; i >= 0; i -= 1) {
      const current = this.lines[i];
      y -= current.height + 8;
      if (y < LOG_TOP) {
        this.lines.splice(0, i + 1).forEach((old) => old.destroy());
        break;
      }
      current.setY(y);
      const age = this.lines.length - 1 - i;
      current.setAlpha(age === 0 ? 1 : Math.max(0.35, 0.9 - age * 0.06));
    }
  }

  clear(): void {
    this.lines.forEach((line) => line.destroy());
    this.lines = [];
    this.dice.forEach((die) => die.destroy());
    this.dice = [];
    this.rollTitle.setText('No dice rolled yet.');
    this.rollResult.setText('');
    this.attackLabel.setText('');
    this.defendLabel.setText('');
  }
}
