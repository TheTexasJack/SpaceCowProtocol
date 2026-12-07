import * as Phaser from 'phaser';
import { sharedSound } from './audio';
import { LOGO_FRAME, preloadArt } from './art';
import { KeyMap } from './keys';
import { CSS, FONT_BODY, FONT_DISPLAY, VIEW_H, VIEW_W } from './theme';

/*
 * The intro and the title screen.
 *
 * Nathan's poster fills the screen and stays still.  His logo arrives in the open sky on the
 * left, which he left clear for the menu, and plays his two frame sets: the scan once on the
 * way in, then a twinkle now and then.
 *
 * Before any of that comes a blank screen with one line on it.  Nathan: "we can have a blank
 * screen with 'Prepare for Adventure...' then have it lead to the title page."  Browsers hold
 * sound until the first key or click, so that screen takes the key or click, and the master
 * theme then plays from its first note as the intro begins.  The game starts only from START
 * GAME: a click on it, or Enter.  Nathan, on the build before: "you can't have a 'press a key
 * to play music' and then 'press a key to start'.  you hear a second and it moves on."
 *
 * Rules kept here: the poster's people and monsters do not move, and nothing blinks faster
 * than three times a second.
 *
 * Everything laid out below (where the logo sits, the menu words, the timing) is a
 * PLACEHOLDER pick, not Nathan's call.  The art is his.
 */

/** The one center line the logo and the menu share, in the open sky left of the poster's figures. */
const AXIS_X = 340;
/** Where the logo sits and how wide it is drawn, in screen units.  The galaxy stays clear above it. */
const LOGO = { x: AXIS_X, y: 335, w: 640 };
const MENU_X = AXIS_X;
/** Frames a second.  The scan crosses in about a second; the twinkle takes a second and a half. */
const SCAN_FPS = 14;
const TWINKLE_FPS = 10;
/** The wait between two logo effects once the title has settled, in milliseconds. */
const IDLE_GAP_MS = 5200;
/** Small glints in the open sky: x, y, size, and the time of one slow swell in milliseconds. */
const GLINTS: [number, number, number, number][] = [
  [82, 452, 1.0, 3400],
  [508, 96, 0.7, 4300],
  [148, 742, 0.6, 3900],
  [690, 520, 0.5, 4700],
  [44, 168, 0.55, 5200],
  [318, 968, 0.7, 4100],
  [612, 216, 0.45, 3600],
];
/** Keys that belong to the browser or mean nothing alone.  They do nothing here. */
const QUIET_KEYS = /^(Shift|Control|Alt|Meta|OS|Tab|CapsLock|NumLock|ScrollLock|ContextMenu|PrintScreen|F\d+)/;

export class TitleScene extends Phaser.Scene {
  private logo!: Phaser.GameObjects.Sprite;
  private poster!: Phaser.GameObjects.Image;
  private menu!: Phaser.GameObjects.Container;
  private prompt!: Phaser.GameObjects.Text;
  private startWord!: Phaser.GameObjects.Text;
  private musicButton!: Phaser.GameObjects.Text;
  private volumeDown!: Phaser.GameObjects.Text;
  private volumeUp!: Phaser.GameObjects.Text;
  private volumeWord!: Phaser.GameObjects.Text;
  /** The blank opening screen.  Null once the player has gone past it. */
  private gate: Phaser.GameObjects.Container | null = null;
  private glints: Phaser.GameObjects.Image[] = [];
  /** True once the intro has played out and the menu is up. */
  settled = false;
  private leaving = false;
  private idleCount = 0;
  private idleTimer: Phaser.Time.TimerEvent | null = null;

  constructor() {
    super('Title');
  }

  preload(): void {
    // A plain bar while the art comes in.  The whole game loads here, so Start is instant.
    const bar = this.add.rectangle(VIEW_W / 2 - 240, VIEW_H / 2, 0, 6, 0xe9a52b).setOrigin(0, 0.5);
    const rail = this.add.rectangle(VIEW_W / 2, VIEW_H / 2, 480, 6, 0x283044);
    rail.setDepth(-1);
    this.load.on('progress', (value: number) => {
      bar.width = 480 * value;
    });
    this.load.once('complete', () => {
      bar.destroy();
      rail.destroy();
    });
    preloadArt(this);
  }

  create(): void {
    this.settled = false;
    this.leaving = false;
    this.idleCount = 0;
    this.glints = [];
    this.makeGlintTexture();
    this.makeAnimations();
    this.poster = this.add.image(0, 0, 'title-poster').setOrigin(0).setDisplaySize(VIEW_W, VIEW_H).setAlpha(0);
    for (const [x, y, size] of GLINTS) {
      this.glints.push(this.add.image(x, y, 'title-glint').setScale(size).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD));
    }

    this.logo = this.add.sprite(LOGO.x, LOGO.y, 'title-logo', LOGO_FRAME.rest).setAlpha(0);
    this.logo.setScale(LOGO.w / LOGO_FRAME.w);
    this.menu = this.buildMenu().setAlpha(0);

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (QUIET_KEYS.test(event.key) || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      event.preventDefault();
      this.advance(event.key === 'Enter');
    });
    this.input.on('pointerdown', (_pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (!this.gate && over.includes(this.musicButton)) {
        this.toggleMusic();
        return;
      }
      if (!this.gate && (over.includes(this.volumeDown) || over.includes(this.volumeUp))) {
        this.wakeSound();
        sharedSound(this).nudgeVolume(over.includes(this.volumeUp) ? 1 : -1);
        this.refreshPrompt();
        return;
      }
      this.advance(over.includes(this.startWord));
    });
    this.input.mouse?.disableContextMenu();
    // A handle for automated checks in a headless browser.  The game does not use it.
    (window as unknown as { spacecowTitle?: TitleScene }).spacecowTitle = this;

    this.showGate();
  }

  // --- The opening screen -------------------------------------------------------------------

  /** A blank screen with Nathan's line on it.  It waits for the key or click that sound needs. */
  private showGate(): void {
    const line = this.add
      .text(VIEW_W / 2, VIEW_H / 2, 'Prepare for Adventure...', { fontFamily: FONT_DISPLAY, fontSize: '64px', color: CSS.cream })
      .setOrigin(0.5)
      .setAlpha(0);
    const hint = this.add
      .text(VIEW_W / 2, VIEW_H / 2 + 86, 'press any key', { fontFamily: FONT_DISPLAY, fontSize: '24px', color: CSS.mustard })
      .setOrigin(0.5)
      .setAlpha(0);
    this.gate = this.add.container(0, 0, [line, hint]);
    this.tweens.add({ targets: line, alpha: 1, duration: 700, ease: 'Sine.easeOut' });
    // The small line comes up a moment later and breathes slowly, far under the flash limit.
    this.tweens.add({ targets: hint, alpha: 0.8, delay: 1500, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** The key or click on the opening screen: sound may play now, so the theme and the intro begin. */
  private openGate(): void {
    const gate = this.gate;
    if (!gate) {
      return;
    }
    this.gate = null;
    this.tweens.killTweensOf(gate.list);
    this.tweens.add({ targets: gate, alpha: 0, duration: 350, onComplete: () => gate.destroy() });
    this.wakeSound();
    sharedSound(this).music?.setMode('title');
    this.refreshPrompt();
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (calm) {
      // The player's system asks for less motion: show the finished title, with no logo effects.
      this.settle(false);
    } else {
      this.playIntro();
    }
  }

  // --- The intro ----------------------------------------------------------------------------

  private playIntro(): void {
    const rest = LOGO.w / LOGO_FRAME.w;
    this.tweens.add({ targets: this.poster, alpha: 1, duration: 1400, ease: 'Sine.easeOut' });
    this.logo.setScale(rest * 0.9);
    this.tweens.add({
      targets: this.logo,
      alpha: 1,
      scale: rest,
      delay: 1200,
      duration: 750,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.logo.play('title-scan');
        this.logo.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
          if (!this.settled) {
            this.settle(true);
          }
        });
      },
    });
  }

  /** Puts the finished title on screen, from wherever the intro had got to. */
  private settle(lively: boolean): void {
    this.settled = true;
    this.tweens.killTweensOf([this.poster, this.logo]);
    this.logo.anims.stop();
    this.logo.setFrame(LOGO_FRAME.rest).setScale(LOGO.w / LOGO_FRAME.w);
    this.tweens.add({ targets: [this.poster, this.logo, this.menu], alpha: 1, duration: 450, ease: 'Sine.easeOut' });
    // One slow breath every 1.6 seconds, far under the flash limit.
    this.tweens.add({ targets: this.startWord, alpha: 0.72, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.refreshPrompt();
    if (!lively) {
      return;
    }
    this.glints.forEach((glint, i) => {
      const swell = GLINTS[i][3];
      this.tweens.add({ targets: glint, alpha: 0.85, duration: swell, delay: i * 620, yoyo: true, repeat: -1, hold: 300, repeatDelay: swell * 0.6, ease: 'Sine.easeInOut' });
    });
    this.idleTimer = this.time.addEvent({ delay: IDLE_GAP_MS, loop: true, callback: () => this.idleEffect() });
  }

  /** Two twinkles, then a scan, and round again. */
  private idleEffect(): void {
    if (this.leaving || this.logo.anims.isPlaying) {
      return;
    }
    this.idleCount += 1;
    this.logo.play(this.idleCount % 3 === 0 ? 'title-scan' : 'title-twinkle');
  }

  // --- The menu -----------------------------------------------------------------------------

  private buildMenu(): Phaser.GameObjects.Container {
    const keys = new KeyMap();
    const shadow = (text: Phaser.GameObjects.Text): Phaser.GameObjects.Text => text.setShadow(0, 3, '#05030c', 10, true, true);
    const start = shadow(
      this.add.text(MENU_X, 560, 'START GAME', { fontFamily: FONT_DISPLAY, fontSize: '58px', color: CSS.cream }).setOrigin(0.5),
    );
    start.setInteractive({ useHandCursor: true });
    start.on('pointerover', () => start.setColor(CSS.mustard));
    start.on('pointerout', () => start.setColor(CSS.cream));
    this.startWord = start;
    // Character select is later work.  The line marks its place in the menu and does nothing yet.
    const heroes = shadow(
      this.add.text(MENU_X, 636, 'CHOOSE A HERO  (later)', { fontFamily: FONT_DISPLAY, fontSize: '30px', color: '#8f86ad' }).setOrigin(0.5),
    );
    this.prompt = shadow(
      this.add.text(MENU_X, 716, '', { fontFamily: FONT_DISPLAY, fontSize: '24px', color: CSS.mustard }).setOrigin(0.5),
    );
    // The tiny music switch Nathan asked for.  It is remembered by the browser.
    this.musicButton = shadow(
      this.add.text(24, 20, '', { fontFamily: FONT_DISPLAY, fontSize: '20px', color: '#cfc8e6' }).setOrigin(0, 0),
    );
    this.musicButton.setInteractive({ useHandCursor: true });
    // Volume, under the switch: a minus, the step, a plus.  Also remembered by the browser.
    const small = { fontFamily: FONT_DISPLAY, fontSize: '20px', color: '#cfc8e6' };
    const big = { fontFamily: FONT_DISPLAY, fontSize: '28px', color: '#cfc8e6', padding: { x: 10, y: 2 } };
    this.volumeDown = shadow(this.add.text(42, 68, '\u2212', big).setOrigin(0.5)).setInteractive({ useHandCursor: true });
    this.volumeWord = shadow(this.add.text(118, 68, '', small).setOrigin(0.5));
    this.volumeUp = shadow(this.add.text(194, 68, '+', big).setOrigin(0.5)).setInteractive({ useHandCursor: true });
    const how = shadow(
      this.add
        .text(
          MENU_X,
          860,
          `${keys.stepKeys()} to step.\n${keys.diagonalKeys()} step on the diagonals.\nBump an enemy to hit it.\nDrag a card onto a target to use it.\nK changes the keys.`,
          { fontFamily: FONT_BODY, fontSize: '21px', color: '#cfc8e6', align: 'center', lineSpacing: 7 },
        )
        .setOrigin(0.5),
    );
    const version = shadow(
      this.add.text(24, VIEW_H - 20, `Web test  v${__APP_VERSION__}`, { fontFamily: FONT_DISPLAY, fontSize: '22px', color: CSS.orange }).setOrigin(0, 1),
    );
    return this.add.container(0, 0, [start, heroes, this.prompt, how, version, this.musicButton, this.volumeDown, this.volumeWord, this.volumeUp]);
  }

  // --- Input --------------------------------------------------------------------------------

  /** Any key or click counts as the gesture a browser wants before it will play sound. */
  private wakeSound(): void {
    if (this.sound instanceof Phaser.Sound.WebAudioSoundManager) {
      void this.sound.context.resume().catch(() => undefined);
    }
  }

  private toggleMusic(): void {
    const music = sharedSound(this).music;
    this.wakeSound();
    if (music) {
      music.setEnabled(!music.enabled);
    }
    this.refreshPrompt();
  }

  /** The small line under the menu, and the music switch's words. */
  private refreshPrompt(): void {
    const music = sharedSound(this).music;
    this.musicButton.setText(music ? `MUSIC: ${music.enabled ? 'ON' : 'OFF'}` : '');
    this.volumeWord.setText(`VOLUME ${sharedSound(this).volume}`);
    this.prompt.setText('Enter or click to start');
  }

  /**
   * A key or a click.  On the opening screen it leads into the title.  During the intro it
   * jumps to the finished title.  After that the game starts, but only when `start` is true:
   * Enter, or a click on START GAME.
   */
  private advance(start: boolean): void {
    this.wakeSound();
    if (this.leaving) {
      return;
    }
    if (this.gate) {
      this.openGate();
      return;
    }
    if (!this.settled) {
      this.settle(true);
      return;
    }
    if (!start) {
      return;
    }
    this.leaving = true;
    this.idleTimer?.remove();
    this.registry.set('fromTitle', true);
    this.cameras.main.fadeOut(380, 6, 8, 15);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('Game'));
  }

  // --- Drawn pieces -------------------------------------------------------------------------

  private makeAnimations(): void {
    const { rest, scan, twinkle } = LOGO_FRAME;
    const run = ([from, to]: readonly [number, number]): number[] => {
      const frames: number[] = [rest];
      for (let n = from; n <= to; n++) {
        frames.push(n);
      }
      frames.push(rest);
      return frames;
    };
    if (!this.anims.exists('title-scan')) {
      this.anims.create({ key: 'title-scan', frames: this.anims.generateFrameNumbers('title-logo', { frames: run(scan) }), frameRate: SCAN_FPS });
    }
    if (!this.anims.exists('title-twinkle')) {
      this.anims.create({ key: 'title-twinkle', frames: this.anims.generateFrameNumbers('title-logo', { frames: run(twinkle) }), frameRate: TWINKLE_FPS });
    }
  }

  /** A soft four-point star, drawn once.  Light only: it is added over the poster's sky. */
  private makeGlintTexture(): void {
    if (this.textures.exists('title-glint')) {
      return;
    }
    const size = 96;
    const half = size / 2;
    const canvas = this.textures.createCanvas('title-glint', size, size);
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext();
    const glow = ctx.createRadialGradient(half, half, 0, half, half, half * 0.5);
    glow.addColorStop(0, 'rgba(255,255,255,0.95)');
    glow.addColorStop(0.25, 'rgba(210,225,255,0.45)');
    glow.addColorStop(1, 'rgba(160,180,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    for (const [w, h] of [[size, 3], [3, size]]) {
      const ray = ctx.createRadialGradient(half, half, 0, half, half, half);
      ray.addColorStop(0, 'rgba(255,255,255,0.9)');
      ray.addColorStop(1, 'rgba(200,215,255,0)');
      ctx.fillStyle = ray;
      ctx.fillRect(half - w / 2, half - h / 2, w, h);
    }
    canvas.refresh();
  }
}
