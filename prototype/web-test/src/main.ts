import * as Phaser from 'phaser';
import heroesUrl from '../../../art/source/heroes-eight-sheet.png';
import roomUrl from '../../../art/source/room-6.png';

/*
 * TOOLCHAIN CHECK.  This is a stand-in scene, and WO-001 replaces it.
 *
 * It proves four things and nothing more: Phaser boots, repository art loads,
 * the keyboard steps a token around a grid, and Web Audio plays with panning.
 * Every number below is a PLACEHOLDER.
 */

const VIEW_W = 960;
const VIEW_H = 640;

// room-6.png is 1536 x 1024.  The interior box and cell counts come from WO-001's measured cuts.
const ROOM_SRC_W = 1536;
const ROOM_SCALE = VIEW_W / ROOM_SRC_W;
const INTERIOR = { x0: 139, y0: 116, x1: 1396, y1: 922 };
const COLS = 17;
const ROWS = 11;
const CELL_W = ((INTERIOR.x1 - INTERIOR.x0) / COLS) * ROOM_SCALE;
const CELL_H = ((INTERIOR.y1 - INTERIOR.y0) / ROWS) * ROOM_SCALE;

// Heavy headshot crop box from WO-001.
const HEAVY_CROP = { x: 845, y: 548, size: 140 };

const STEP_MS = 90;
const HUD_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: 'ui-monospace, "DejaVu Sans Mono", Consolas, monospace',
  fontSize: '15px',
  color: '#d7f3ff',
  backgroundColor: '#0b1320',
  padding: { x: 8, y: 5 },
};

class ToolchainCheck extends Phaser.Scene {
  private col = 8;
  private row = 5;
  private turn = 0;
  private started = false;
  private moving = false;
  private token!: Phaser.GameObjects.Image;
  private hud!: Phaser.GameObjects.Text;

  constructor() {
    super('ToolchainCheck');
  }

  preload(): void {
    this.load.image('room', roomUrl);
    this.load.image('heroes', heroesUrl);
  }

  create(): void {
    this.add.image(0, 0, 'room').setOrigin(0).setScale(ROOM_SCALE);

    this.makeHeavyToken();
    const start = this.cellCenter(this.col, this.row);
    this.token = this.add.image(start.x, start.y, 'heavy-token');
    this.token.setDisplaySize(CELL_W * 0.92, CELL_W * 0.92);

    this.hud = this.add.text(10, 10, '', HUD_STYLE);
    this.add
      .text(VIEW_W - 10, VIEW_H - 10, 'Arrows or WASD: step    Space: wait', HUD_STYLE)
      .setOrigin(1, 1);
    this.refreshHud();

    this.showStartCurtain();
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKey(event));
  }

  /** Cuts the Heavy's headshot out of the hero sheet into a round token with a cyan ring. */
  private makeHeavyToken(): void {
    const { x, y, size } = HEAVY_CROP;
    const sheet = this.textures.get('heroes').getSourceImage() as HTMLImageElement;
    const texture = this.textures.createCanvas('heavy-token', size, size);
    if (!texture) {
      throw new Error('Could not create the heavy-token texture');
    }
    const ctx = texture.getContext();
    const half = size / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half - 5, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(sheet, x, y, size, size, 0, 0, size, size);
    ctx.restore();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#19e3ff';
    ctx.beginPath();
    ctx.arc(half, half, half - 5, 0, Math.PI * 2);
    ctx.stroke();
    texture.refresh();
  }

  /** Browsers hold audio until the first click, so the check starts behind one. */
  private showStartCurtain(): void {
    const shade = this.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x05080f, 0.72).setOrigin(0);
    const prompt = this.add
      .text(VIEW_W / 2, VIEW_H / 2, 'Click to start', {
        ...HUD_STYLE,
        fontSize: '30px',
        padding: { x: 22, y: 14 },
      })
      .setOrigin(0.5);

    this.input.once('pointerdown', () => {
      void this.audioContext()?.resume();
      shade.destroy();
      prompt.destroy();
      this.started = true;
      this.blip(660, 0);
      this.refreshHud();
    });
  }

  private onKey(event: KeyboardEvent): void {
    const steps: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      KeyW: [0, -1],
      ArrowDown: [0, 1],
      KeyS: [0, 1],
      ArrowLeft: [-1, 0],
      KeyA: [-1, 0],
      ArrowRight: [1, 0],
      KeyD: [1, 0],
    };
    const step = steps[event.code];
    const isWait = event.code === 'Space';
    if (!step && !isWait) {
      return;
    }
    // Keep the arrows and Space from scrolling the page the game sits in.
    event.preventDefault();
    if (!this.started || this.moving || event.repeat) {
      return;
    }

    if (isWait) {
      this.turn += 1;
      this.blip(330, this.panFor(this.col));
      this.refreshHud();
      return;
    }

    const nextCol = this.col + step[0];
    const nextRow = this.row + step[1];
    if (nextCol < 0 || nextCol >= COLS || nextRow < 0 || nextRow >= ROWS) {
      // Bumped a wall.  No turn passes.
      this.blip(110, this.panFor(this.col));
      return;
    }

    this.col = nextCol;
    this.row = nextRow;
    this.turn += 1;
    this.moving = true;
    const target = this.cellCenter(nextCol, nextRow);
    this.tweens.add({
      targets: this.token,
      x: target.x,
      y: target.y,
      duration: STEP_MS,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this.moving = false;
      },
    });
    this.blip(520, this.panFor(nextCol));
    this.refreshHud();
  }

  private cellCenter(col: number, row: number): { x: number; y: number } {
    return {
      x: INTERIOR.x0 * ROOM_SCALE + (col + 0.5) * CELL_W,
      y: INTERIOR.y0 * ROOM_SCALE + (row + 0.5) * CELL_H,
    };
  }

  /** Stereo position for a column: -1 is hard left, 1 is hard right. */
  private panFor(col: number): number {
    return (col / (COLS - 1)) * 2 - 1;
  }

  private audioContext(): AudioContext | null {
    return this.sound instanceof Phaser.Sound.WebAudioSoundManager ? this.sound.context : null;
  }

  /** A short synthesized beep, panned left to right.  PLACEHOLDER sound. */
  private blip(frequency: number, pan: number): void {
    const ctx = this.audioContext();
    if (!ctx || ctx.state !== 'running') {
      return;
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    osc.type = 'square';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    panner.pan.value = Phaser.Math.Clamp(pan, -1, 1);
    osc.connect(gain).connect(panner).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  private refreshHud(): void {
    const renderer = this.game.renderer.type === Phaser.WEBGL ? 'WebGL' : 'Canvas';
    const audio = this.audioContext()?.state ?? 'unavailable';
    this.hud.setText([
      `The SpaceCow Protocol   toolchain check v${__APP_VERSION__}`,
      `Phaser ${Phaser.VERSION}   ${renderer}   audio ${audio}`,
      `turn ${this.turn}   cell ${this.col},${this.row}`,
    ]);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#05080f',
  // Embedded pages may not grab focus on load.  The start click focuses the game instead.
  autoFocus: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: VIEW_W,
    height: VIEW_H,
  },
  scene: ToolchainCheck,
});
