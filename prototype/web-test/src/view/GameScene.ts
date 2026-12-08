import * as Phaser from 'phaser';
import { WEB_TEST } from '../data/levels';
import type { MonsterDef } from '../data/types';
import { EFFECTS } from '../data/effects';
import { DEFAULT_FOG, TICK_MS, World, type FogMode, type GameEvent, type Mark } from '../game/world';
import { preloadArt } from './art';
import { sharedSound, type Sound, type Spot } from './audio';
import { BoardView, FLOAT, RAT_TARGET } from './board';
import { type CardSpec, gearSpec, makeDrawnTextures, monsterSpec } from './cards';
import { makeDossier } from './dossier';
import { EffectStack, effectSpec } from './effects';
import { makeOpenCard } from './expanded';
import { EnemyRow } from './enemyRow';
import { HINT_ROOM, HandView } from './hand';
import { KeyMap } from './keys';
import { KeysPanel } from './keysPanel';
import { SidePanel } from './sidePanel';
import { nope } from '../data/nope';
import { VOICE } from '../data/voice';
import { BOARD, COLOR, CSS, DEPTH, FONT_BODY, FONT_DISPLAY, HAND_H, SIDE_W, TOP_H, VIEW_H, VIEW_W } from './theme';

/*
 * The one scene of the web test.
 *
 * It owns the rules (World) and the things on screen, and it sits between them:
 * a key or a card becomes one call to the rules, and the events that come back
 * are played out as motion and sound, in order.
 */

/**
 * The turns into a fight at which its music steps up: stage 1 at once, then 2, 3 and 4.
 * PROVISIONAL picks.  Nathan: "The longer it is, the more funk we throw into the music."
 */
const FIGHT_STAGE_TURNS = [0, 4, 9, 15];

export class GameScene extends Phaser.Scene {
  /** The turn the hero became engaged, for the fight music.  Null outside a fight. */
  private fightFrom: number | null = null;
  private world!: World;
  private board!: BoardView;
  private hand!: HandView;
  private row!: EnemyRow;
  private side!: SidePanel;
  private sfx!: Sound;
  private hint!: Phaser.GameObjects.Text;
  /** What the hand last put on the hint line, and the cover view's line while X is held. */
  private handHint: string | null = null;
  private coverHint: string | null = null;
  private coverHeld = false;

  private started = false;
  private busy = false;
  private modal: Phaser.GameObjects.Container | null = null;
  private banner: Phaser.GameObjects.Container | null = null;
  /** Events from the first look, held until the player clicks to start. */
  private pending: GameEvent[] = [];
  /** Cells a sound can reach from the hero without passing a closed door. */
  private earshot: Uint8Array = new Uint8Array(0);
  /** Diagonal steps are on.  Set by Nathan, 2026-12-06.  The 8 key switches them off for testing. */
  private eightWay = true;
  private readonly keys = new KeyMap();
  private keysPanel: KeysPanel | null = null;
  private fog: FogMode = DEFAULT_FOG;
  /** True while the fog switch plays out, so its reveal is the slow fade. */
  private softFog = false;
  private seed = 0;
  /** Time since the last tick of the clock outside a fight, in milliseconds. */
  private tickClock = 0;
  /** The small "engaged" tag by the hero's card.  Nathan: "We should put a tiny <engaged> near the hero card." */
  private engagedTag: Phaser.GameObjects.Container | null = null;
  /** True after R with more than one thing in reach: the next direction key picks which. */
  /** The frame rate readout, while P has it on. */
  private perf: Phaser.GameObjects.Text | null = null;
  private perfFrames = 0;
  private perfSince = 0;
  private perfLast = 0;
  private perfWorst = 0;
  private picking = false;
  /** While switching out on a pile: which card of the pile is on offer.  Null when not switching. */
  private switching: number | null = null;
  /** The hero's active effects, as small cards over the hero's card. */
  private effects: EffectStack | null = null;

  constructor() {
    super('Game');
  }

  preload(): void {
    preloadArt(this);
  }

  create(): void {
    makeDrawnTextures(this);
    // One Sound for the whole game: the title screen may have made it already, with the music playing.
    this.sfx = sharedSound(this);
    this.sfx.muffled = (spot) => this.isMuffled(spot);

    this.drawPanels();
    this.side = new SidePanel(
      this,
      () => this.openKeys(),
      () => {
        const music = this.sfx.music;
        if (music) {
          music.setEnabled(!music.enabled);
          this.side.setMusic(music.enabled);
        }
      },
      (by) => {
        this.side.setVolume(this.sfx.nudgeVolume(by));
        // A small tick, so the new level can be heard at once.
        this.sfx.countTick();
      },
    );
    this.side.setVolume(this.sfx.volume);
    this.side.setMusic(this.sfx.music?.enabled ?? true);
    this.showControls();
    this.hint = this.add
      .text(BOARD.w - 20, VIEW_H - HAND_H + 12, '', {
        fontFamily: FONT_BODY,
        fontSize: '16px',
        color: CSS.dim,
        align: 'right',
        wordWrap: { width: HINT_ROOM - 30 },
      })
      .setOrigin(1, 0)
      .setDepth(DEPTH.panels + 2);

    const asked = Number(new URLSearchParams(window.location.search).get('seed'));
    this.newGame(Number.isFinite(asked) && asked > 0 ? Math.floor(asked) : this.freshSeed());

    if (this.registry.get('fromTitle')) {
      // The title screen took the first key or click, so sound is already unlocked.
      this.sfx.resume();
      this.cameras.main.fadeIn(380, 6, 8, 15);
      this.started = true;
      this.syncMusic();
      const first = this.pending;
      this.pending = [];
      void this.play(first);
      this.speak('spawn', 0.9);
    } else {
      this.showCurtain();
    }
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKey(event));
    // The cover view lasts for as long as X is down.  It also ends when the window loses the keys.
    this.input.keyboard?.on('keyup', (event: KeyboardEvent) => {
      if (event.code === 'KeyX') {
        this.setCover(false);
      }
    });
    this.game.events.on(Phaser.Core.Events.BLUR, () => this.setCover(false));
    // A handle for automated checks in a headless browser.  The game does not use it.
    (window as unknown as { spacecow?: GameScene }).spacecow = this;
    this.input.mouse?.disableContextMenu();
  }

  update(_time: number, delta: number): void {
    if (this.perf) {
      this.measure();
    }
    if (this.started) {
      this.board.update(delta);
      this.hand.update(delta);
      this.runClock(delta);
    }
  }

  /**
   * The frame rate readout, for the optimization pass.  P shows and hides it.  It gives the
   * frames drawn in the last second and the longest wait between two of them, which is the
   * number that shows a hitch.  A test switch.
   */
  private togglePerf(): void {
    if (this.perf) {
      this.perf.destroy();
      this.perf = null;
      return;
    }
    this.perf = this.add
      .text(BOARD.x + 14, BOARD.y + 10, 'frame rate: measuring', { fontFamily: FONT_BODY, fontSize: '20px', color: CSS.cyan, backgroundColor: '#070a12' })
      .setPadding(8, 4, 8, 4)
      .setDepth(DEPTH.popup - 2);
    this.perfFrames = 0;
    this.perfWorst = 0;
    this.perfLast = 0;
  }

  /** Counts by the wall clock, since the engine smooths and caps the delta it hands out. */
  private measure(): void {
    const now = performance.now();
    if (this.perfLast > 0) {
      this.perfFrames += 1;
      this.perfWorst = Math.max(this.perfWorst, now - this.perfLast);
    } else {
      this.perfSince = now;
    }
    this.perfLast = now;
    const span = now - this.perfSince;
    if (span < 1000) {
      return;
    }
    const fps = Math.round((this.perfFrames * 1000) / span);
    this.perf?.setText(`${fps} frames a second   longest frame ${Math.round(this.perfWorst)} ms`);
    this.perfFrames = 0;
    this.perfWorst = 0;
    this.perfSince = now;
  }

  /**
   * The universal tick.  Outside a fight it comes about once a second and moves everything but
   * the hero.  It holds still in a fight, where each of the hero's moves is the tick, and while a
   * card or the keys screen is open.  A tick that falls due in the middle of a move waits for it.
   */
  private runClock(delta: number): void {
    const { world } = this;
    if (world.over || world.engaged || this.modal || this.keysPanel) {
      return;
    }
    this.tickClock += delta;
    if (this.tickClock < TICK_MS || this.busy) {
      return;
    }
    this.tickClock = 0;
    const events = world.tick();
    if (events.length === 0) {
      return;
    }
    // A patrol walking on must not hold up the hero's keys.  Only a tick that has something to
    // show, such as an enemy coming into view, plays out in full.
    const quiet = events.every((event) => event.type === 'move' || event.type === 'mark' || event.type === 'log');
    if (quiet) {
      this.playQuiet(events);
    } else {
      void this.play(events);
    }
  }

  /** Plays a tick with nothing to stop for.  The hero can keep moving while it shows. */
  private playQuiet(events: GameEvent[]): void {
    const { world, board, sfx } = this;
    for (const event of events) {
      if (event.type === 'log') {
        this.side.log(event.text, event.tone);
      } else if (event.type === 'move') {
        // Only steps the hero can see make a sound.
        if (world.visible[world.grid.index(event.toX, event.toY)]) {
          sfx.step({ x: event.toX, y: event.toY });
        }
        void board.moveToken(event.actor, event.toX, event.toY);
      } else if (event.type === 'mark') {
        this.showMark(event.actor, event.mark);
      }
    }
    board.syncTokens();
  }

  private showMark(id: number, mark: Mark): void {
    const actor = this.world.actors[id];
    this.board.setMark(id, mark);
    if (mark === '!') {
      // The recorded double ping, built from the "?" ping.  The old code-made sting is the fallback.
      if (!this.sfx.sting('alert', actor)) {
        this.sfx.engaged(actor);
      }
      this.board.float(actor.x, actor.y - 0.5, '!', FLOAT.hurt);
    } else if (mark === '?') {
      // Nathan kept this one: the echoing ping.
      if (!this.sfx.sting('question', actor)) {
        this.sfx.noticed(actor);
      }
    }
    this.syncMusic();
  }

  /**
   * Points the music at the hero's situation.  It follows the hero, not the room: the exploring
   * pieces in turn, and fight music while engaged that grows the longer the fight lasts.  Music
   * sets the feel and is never a mechanic.
   */
  private syncMusic(): void {
    const music = this.sfx.music;
    if (!music || !this.started) {
      return;
    }
    const world = this.world;
    if (!world.engaged || world.over) {
      this.fightFrom = null;
    }
    if (world.over === 'won') {
      music.setMode('won');
    } else if (world.engaged) {
      this.fightFrom ??= world.turn;
      const turns = world.turn - this.fightFrom;
      music.setFightStage(FIGHT_STAGE_TURNS.filter((mark) => turns >= mark).length);
      music.setMode('engaged');
    } else if (world.actors.some((a) => a.alive && a.type === 'monster' && world.markOf(a) === '?')) {
      music.setMode('uneasy');
    } else {
      music.setMode('explore');
    }
  }

  private setEngaged(on: boolean): void {
    this.engagedTag?.destroy();
    this.engagedTag = null;
    this.tickClock = 0;
    if (!on) {
      return;
    }
    const x = this.hand.heroCardSpot().x;
    const y = VIEW_H - HAND_H - 20;
    const plate = this.add.rectangle(0, 0, 150, 30, 0x1a0508, 0.95).setStrokeStyle(2, COLOR.ruby);
    const label = this.add.text(0, 0, 'ENGAGED', { fontFamily: FONT_DISPLAY, fontSize: '18px', color: CSS.ruby }).setOrigin(0.5);
    this.engagedTag = this.add.container(x, y, [plate, label]).setDepth(DEPTH.panels + 3);
    this.engagedTag.setScale(0.3);
    this.tweens.add({ targets: this.engagedTag, scale: 1, duration: 180, ease: 'Back.easeOut' });
  }

  private freshSeed(): number {
    return 1 + Math.floor(Math.random() * 999999);
  }

  // --- Setting up ---------------------------------------------------------------------------

  /** The dark bars the cards and the log sit on.  They cover whatever the board scrolls under them. */
  private drawPanels(): void {
    const g = this.add.graphics().setDepth(DEPTH.panels);
    g.fillStyle(COLOR.panel, 1);
    g.fillRect(0, 0, BOARD.w, TOP_H);
    g.fillRect(0, VIEW_H - HAND_H, BOARD.w, HAND_H);
    g.fillRect(BOARD.w, 0, SIDE_W, VIEW_H);
    // Three stripes along each inner edge.
    const stripes = [COLOR.brown, COLOR.orange, COLOR.mustard];
    stripes.forEach((color, i) => {
      g.fillStyle(color, 1);
      g.fillRect(0, TOP_H - 9 + i * 3, BOARD.w, 3);
      g.fillRect(0, VIEW_H - HAND_H + i * 3, BOARD.w, 3);
    });
    g.fillStyle(COLOR.panelEdge, 1);
    g.fillRect(BOARD.w, 0, 3, VIEW_H);
    this.add
      .text(20, 14, 'ENEMIES', { fontFamily: FONT_DISPLAY, fontSize: '15px', color: CSS.orange })
      .setDepth(DEPTH.panels + 1);
  }

  private newGame(seed: number): void {
    this.board?.destroy();
    this.hand?.destroy();
    this.row?.destroy();
    this.banner?.destroy();
    this.banner = null;
    this.engagedTag?.destroy();
    this.engagedTag = null;
    this.tickClock = 0;
    this.picking = false;
    this.switching = null;
    this.effects?.destroy();
    this.effects = new EffectStack(this, (def, stepsLeft) => {
      if (!this.busy && this.started && !this.hand.holding) {
        this.showInfo(effectSpec(def, stepsLeft));
      }
    });
    this.side.clear();
    this.tweens.killAll();
    this.time.removeAllEvents();

    this.seed = seed;
    this.world = new World(WEB_TEST, ['ermess'], seed, this.fog);
    this.world.eightWay = this.eightWay;
    this.board = new BoardView(this, this.world, this.sfx);
    // A new board starts with no outlines.  X has to be pressed again.
    this.coverHeld = false;
    this.coverHint = null;
    this.row = new EnemyRow(
      this,
      this.sfx,
      (def) => this.showMonster(def),
      () => this.showUnknown(),
    );
    this.hand = new HandView(
      this,
      this.world.hero,
      {
        locked: () => this.busy || !this.started || this.modal !== null || this.keysPanel !== null || this.world.over !== null,
        validTargets: (uid) => this.targetsFor(uid),
        targetAt: (x, y) => this.board.actorAt(x, y) ?? (this.board.ratAt(x, y) ? RAT_TARGET : null),
        use: (uid, target) => void this.useCard(uid, target),
        blockedTargets: (uid) => this.world.blockedTargets(this.world.hero, uid),
        explain: (uid, target) => this.explain(uid, target),
        refuse: (target, why) => this.refuse(target, why),
        showTargets: (ids, color, blocked) => this.board.showTargets(ids, color, blocked),
        hoverTarget: (id) => this.board.hoverTarget(id),
        clearTargets: () => this.board.clearTargets(),
        openCard: (uid) => this.openCard(uid),
        notReady: (uid) => {
          const card = this.world.hero.hand.find((held) => held.uid === uid);
          return card ? this.world.notReady(this.world.hero, card) : null;
        },
        pick: (uid) => this.pickForSwitch(uid),
        hint: (text) => this.setHint(text),
      },
      this.sfx,
    );
    this.busy = false;
    this.setHint(null);
    this.hearFrom();
    this.refreshStatus();
    this.side.log(`${this.world.hero.hero!.name} steps out of the tube.`, 'system');

    const first = this.world.start();
    if (this.started) {
      void this.play(first);
      this.speak('spawn', 0.9);
    } else {
      this.pending = first;
    }
  }

  /**
   * The hero says one of his lines out loud, quietly, and the log shows the words.  Nothing
   * happens while the build holds no recording for it.
   */
  private speak(kind: 'spawn' | 'respawn', delay = 0): void {
    this.time.delayedCall(delay * 1000, () => {
      const hero = this.world.hero.hero!;
      const take = this.sfx.clip(kind, null);
      const words = VOICE[hero.id]?.[kind][take];
      if (take >= 0 && words) {
        this.side.log(`${hero.short}: "${words}"`, 'voice');
      }
    });
  }

  private setHint(text: string | null): void {
    this.handHint = text;
    this.drawHint();
  }

  /** The hint line.  The cover view's line sits over whatever the hand last said. */
  private drawHint(): void {
    const offer = this.switching === null ? null : this.world.pileUnder(this.world.hero)?.cards[this.switching];
    const pick = this.picking
      ? 'R: which one?  Press a direction.  Esc cancels.'
      : offer
        ? `Switch out: click a card of yours to leave it and take the ${offer.gear.name}.  R: the next thing here.  Esc cancels.`
        : null;
    const text = pick ?? this.coverHint ?? this.handHint;
    this.hint.setText(text ?? 'Drag a card onto a target.  Or click a card, then click the target.');
    this.hint.setColor(pick || this.coverHint ? CSS.cyan : text ? CSS.mustard : CSS.dim);
  }

  /**
   * Nathan: "holding down x highlights what can be hidden behind/blocks shots."  While X is
   * down, every tall piece the hero has seen wears a glowing outline.  It costs no turn.
   */
  private setCover(on: boolean): void {
    if (on === this.coverHeld || !this.board) {
      return;
    }
    this.coverHeld = on;
    const count = this.board.showCover(on);
    this.coverHint = !on
      ? null
      : count > 0
        ? 'The glowing pieces block shots and hide what is behind them.'
        : 'Nothing found so far blocks a shot.';
    this.drawHint();
  }

  private refreshStatus(): void {
    const mode = this.world.eightWay ? '' : '   no diagonals';
    const sound = this.sfx.muted ? '   sound off' : '';
    const fog = this.fog === 'room' ? 'fog by room' : 'fog by sight';
    this.side.setStatus(`credits ${this.world.credits}   turn ${this.world.turn}\n${fog}   seed ${this.seed}${mode}${sound}`);
  }

  /**
   * Browsers hold audio until the first click, so the game starts behind one.
   * Only seen with `?notitle`: the title screen (TitleScene.ts) does this job otherwise.
   */
  private showCurtain(): void {
    const shade = this.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x04060b, 0.8).setOrigin(0).setInteractive();
    const title = this.add
      .text(VIEW_W / 2, 360, 'THE SPACECOW PROTOCOL', { fontFamily: FONT_DISPLAY, fontSize: '92px', color: CSS.cream })
      .setOrigin(0.5);
    const stripes = this.add.graphics();
    [COLOR.brown, COLOR.orange, COLOR.mustard].forEach((color, i) => {
      stripes.fillStyle(color, 1);
      stripes.fillRect(VIEW_W / 2 - 520, 430 + i * 12, 1040, 9);
    });
    const sub = this.add
      .text(VIEW_W / 2, 510, `Web test  v${__APP_VERSION__}`, { fontFamily: FONT_DISPLAY, fontSize: '34px', color: CSS.orange })
      .setOrigin(0.5);
    const how = this.add
      .text(
        VIEW_W / 2,
        640,
        `${this.keys.stepKeys()} to step.  ${this.keys.diagonalKeys()} step on the diagonals.\nBump an enemy to hit it.  Drag a card onto a target to use it.  K changes the keys.`,
        { fontFamily: FONT_BODY, fontSize: '24px', color: '#b9c1cf', align: 'center', lineSpacing: 10 },
      )
      .setOrigin(0.5);
    const go = this.add
      .text(VIEW_W / 2, 790, 'Click to start', { fontFamily: FONT_DISPLAY, fontSize: '46px', color: CSS.mustard })
      .setOrigin(0.5);
    this.tweens.add({ targets: go, alpha: 0.45, duration: 700, yoyo: true, repeat: -1 });
    const curtain = this.add.container(0, 0, [shade, title, stripes, sub, how, go]).setDepth(DEPTH.curtain);

    shade.once('pointerdown', () => {
      this.sfx.resume();
      this.tweens.killTweensOf(go);
      curtain.destroy();
      this.started = true;
      this.syncMusic();
      const first = this.pending;
      this.pending = [];
      void this.play(first);
      this.speak('spawn', 0.9);
    });
  }

  // --- Sound helpers ------------------------------------------------------------------------

  /** Works out which cells are in earshot of the hero without a closed door in the way. */
  private hearFrom(): void {
    const hero = this.world.hero;
    this.sfx.listener = { x: hero.x, y: hero.y };
    this.earshot = this.world.grid.reachableFrom(hero.x, hero.y);
  }

  private isMuffled(spot: Spot): boolean {
    const { grid } = this.world;
    const cx = Math.round(spot.x);
    const cy = Math.round(spot.y);
    // A fixture hangs on a wall, so the cells beside it count too.
    for (const [dx, dy] of [
      [0, 0],
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      if (grid.inside(cx + dx, cy + dy) && this.earshot[grid.index(cx + dx, cy + dy)]) {
        return false;
      }
    }
    return true;
  }

  // --- Input --------------------------------------------------------------------------------

  private onKey(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    // The keys screen takes every key while it is up, so a new key can be picked.
    if (this.keysPanel) {
      event.preventDefault();
      if (!event.repeat) {
        this.keysPanel.key(event);
      }
      return;
    }
    const action = this.keys.actionFor(event.code);
    const step = action?.step ?? null;
    const known = action || ['KeyR', 'KeyM', 'KeyF', 'KeyK', 'KeyX', 'KeyB', 'KeyP', 'Digit8', 'Escape', 'Backspace', 'Backslash'].includes(event.code);
    if (!known) {
      return;
    }
    // Keep the arrows and Space from scrolling the page the game sits in.
    event.preventDefault();
    if (!this.started) {
      return;
    }
    if (event.code === 'Escape') {
      if (this.modal) {
        this.closeInfo();
      } else if (this.picking) {
        this.setPicking(false);
      } else if (this.switching !== null) {
        this.setSwitching(null);
      } else {
        this.hand.cancel();
      }
      return;
    }
    if (event.repeat && !step) {
      return;
    }
    if (event.code === 'KeyM') {
      this.sfx.toggleMute();
      this.refreshStatus();
      return;
    }
    if (this.modal) {
      return;
    }
    if (event.code === 'KeyX') {
      this.setCover(true);
      return;
    }
    if (event.code === 'KeyK') {
      this.setCover(false);
      this.openKeys();
      return;
    }
    if (event.code === 'Backspace') {
      // The restart.  PLACEHOLDER key: R is the interact key now, and Nathan has not named a new one.
      if (!this.busy) {
        this.newGame(this.freshSeed());
        this.syncMusic();
      }
      return;
    }
    if (event.code === 'KeyR') {
      this.pressInteract();
      return;
    }
    if (event.code === 'Backslash') {
      // Nathan: a \ key at the all clear to keep playing, for more testing.
      if (!this.busy && this.world.over) {
        const events = this.world.keepPlaying();
        this.banner?.destroy();
        this.banner = null;
        void this.play(events);
      }
      return;
    }
    if (event.code === 'KeyP') {
      this.togglePerf();
      return;
    }
    if (event.code === 'KeyB') {
      // A switch for testing.  It breaks the fight off, the way a teleporter will, so the search
      // and the walk back can be seen before teleporters exist.  The hero stays where they are.
      if (!this.busy && this.world.engaged) {
        this.hand.cancel();
        void this.play(this.world.breakOff());
      }
      return;
    }
    if (event.code === 'KeyF') {
      // A switch for testing: line of sight is the game's rule, and this tries whole rooms beside
      // it.  The game carries on where it is.  Only the fog moves, and it fades.  No card is
      // dealt again.
      if (!this.busy) {
        this.fog = this.fog === 'room' ? 'sight' : 'room';
        this.hand.cancel();
        this.side.log(
          this.fog === 'room'
            ? 'Test switch: fog now lifts a whole room at a time, with no shade.  F goes back to line of sight.'
            : 'Fog lifts by line of sight again.  Bright cells are in view from where the hero stands.  Shaded cells are out of view, and out of the line of fire.',
          'system',
          'fog',
        );
        this.softFog = true;
        void this.play(this.world.setFog(this.fog)).then(() => {
          this.softFog = false;
          this.refreshStatus();
        });
        this.refreshStatus();
      }
      return;
    }
    if (event.code === 'Digit8') {
      this.eightWay = !this.eightWay;
      this.world.eightWay = this.eightWay;
      this.hand.cancel();
      this.side.log(
        this.eightWay
          ? `Diagonal steps are on, for the hero and the enemies.  ${this.keys.diagonalKeys()} step on the diagonals.`
          : 'Diagonal steps are off, for the hero and the enemies.',
        'system',
        'steps',
      );
      this.refreshStatus();
      return;
    }
    if (this.busy || this.world.over) {
      return;
    }
    if (!action) {
      return;
    }
    const hero = this.world.hero;
    this.hand.cancel();
    this.setSwitching(null);
    if (this.picking) {
      // R was pressed with more than one thing in reach.  This direction picks one.
      this.setPicking(false);
      if (step) {
        const picked = this.world.interact(hero, step[0], step[1]);
        if (picked.length > 0) {
          void this.play(picked);
        } else {
          this.side.log('Nothing to use that way.', 'system', 'interact');
        }
      }
      return;
    }
    const events = step ? this.world.step(hero, step[0], step[1]) : this.world.wait(hero);
    if (events.length > 0) {
      void this.play(events);
    }
  }

  /**
   * The interact key.  Nathan: "R next to a door opens and closes it."  With one thing in reach
   * it acts at once.  With more than one, "R and Direction works": the next direction key picks.
   */
  private pressInteract(): void {
    if (this.busy || this.world.over) {
      return;
    }
    const hero = this.world.hero;
    this.hand.cancel();
    // Standing on things that did not fit: R offers them one at a time, then moves on to
    // whatever else is in reach.
    const pile = this.world.pileUnder(hero);
    if (pile && !this.picking) {
      const next = this.switching === null ? 0 : this.switching + 1;
      if (next < pile.cards.length) {
        this.setSwitching(next);
        return;
      }
    }
    this.setSwitching(null);
    const targets = this.world.interactTargets(hero);
    if (targets.length === 0) {
      this.setPicking(false);
      this.side.log('Nothing here to use.  Stand next to a door or a case and press R.', 'system', 'interact');
      return;
    }
    if (targets.length === 1) {
      this.setPicking(false);
      const events = this.world.interact(hero);
      if (events.length > 0) {
        void this.play(events);
      }
      return;
    }
    this.setPicking(true);
  }

  private setSwitching(index: number | null): void {
    if (this.switching === index) {
      return;
    }
    this.switching = index;
    this.drawHint();
  }

  /** A click on a gear card while a switch is on offer: that card goes down and the offer comes up. */
  private pickForSwitch(uid: number): boolean {
    if (this.switching === null) {
      return false;
    }
    const hero = this.world.hero;
    const offer = this.world.pileUnder(hero)?.cards[this.switching];
    this.setSwitching(null);
    if (!offer || this.busy) {
      return false;
    }
    const events = this.world.switchOut(hero, uid, offer.uid);
    if (events.length > 0) {
      void this.play(events);
    }
    return true;
  }

  private setPicking(on: boolean): void {
    this.picking = on;
    this.drawHint();
  }

  /** Opens the keys screen, where every step and the wait can be put on other keys. */
  private openKeys(): void {
    if (!this.started || this.busy || this.modal || this.keysPanel) {
      return;
    }
    this.hand.cancel();
    this.sfx.cardPick();
    this.keysPanel = new KeysPanel(
      this,
      this.keys,
      this.sfx,
      () => this.showControls(),
      () => {
        this.sfx.cardBack();
        this.keysPanel?.destroy();
        this.keysPanel = null;
      },
    );
  }

  /** Writes the controls list from the keys in use, so it never names a key that was moved. */
  private showControls(): void {
    this.side.setControls([
      `${this.keys.stepKeys()}   step, or bump to hit`,
      `${this.keys.diagonalKeys()}   diagonal steps`,
      `${this.keys.waitKeys()}   wait a turn`,
      'Drag a card onto a target, or click both',
      'Right click a card to open it',
      'Hold X   show what blocks shots',
      'K   change keys          8   diagonals on or off',
      'Tests:   F  fog by room    B  break off    P  frames',
      'R   use what is next to you: a door, a case',
      'M   sound on or off     Backspace   restart',
    ]);
  }

  /** Everything a card can be used on right now.  A ranged card can also take a shot at the rat. */
  private targetsFor(uid: number): number[] {
    const hero = this.world.hero;
    const targets = this.world.validTargets(hero, uid);
    const effect = hero.hand.find((c) => c.uid === uid)?.gear.effect;
    if (effect?.type === 'attack' && effect.reach > 1 && this.board.ratInReach(effect.reach)) {
      targets.push(RAT_TARGET);
    }
    return targets;
  }

  /** Why a held card cannot be used on an actor.  The board points at whatever blocks the shot. */
  private explain(uid: number, targetId: number | null): string | null {
    const why = targetId === null || targetId === RAT_TARGET ? null : this.world.whyNot(this.world.hero, uid, targetId);
    this.board.showStop(why?.at ?? null);
    return why?.text ?? null;
  }

  /** A card was let go on an enemy it cannot be used on.  No turn is spent, and the reason stays in the log. */
  private refuse(targetId: number, why: string): void {
    const target = this.world.actors[targetId];
    if (target) {
      this.board.float(target.x, target.y - 0.3, why.startsWith('No clear line') ? 'NO LINE' : nope().toUpperCase(), FLOAT.miss);
    }
    this.sfx.bump();
    this.side.log(why, 'system', 'refused');
  }

  private async useCard(uid: number, targetId: number): Promise<void> {
    const hero = this.world.hero;
    const card = hero.hand.find((c) => c.uid === uid);
    if (targetId === RAT_TARGET) {
      const spot = this.board.ratScreen();
      if (this.busy || !card || !spot) {
        this.hand.layout(true);
        return;
      }
      this.busy = true;
      this.sfx.cardPlay();
      await this.hand.flyTo(uid, spot);
      await this.play(this.world.potShot(hero, uid, 'rat'));
      return;
    }
    const target = this.world.actors[targetId];
    if (this.busy || !card || !target || !this.world.canUse(hero, card, target)) {
      this.hand.layout(true);
      return;
    }
    this.busy = true;
    this.sfx.cardPlay();
    const spot = this.board.tokenScreen(targetId) ?? this.hand.heroCardSpot();
    await this.hand.flyTo(uid, spot);
    await this.play(this.world.useCard(hero, uid, targetId));
  }

  // --- Playing events back ------------------------------------------------------------------

  private pause(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, () => resolve()));
  }

  /** Plays a list of events from the rules as motion and sound, in order. */
  private async play(events: GameEvent[]): Promise<void> {
    this.busy = true;
    const { board } = this;
    const world0 = this.world;
    let result: 'won' | null = null;

    try {
      result = await this.playEach(events, world0);
    } catch (error) {
      // A fault in the show must never lock the game.  The rules hold the true state, so the
      // board snaps to it and play goes on.
      console.error(error);
      if (this.world === world0) {
        board.settle();
        result = world0.over;
      }
    }

    if (this.world !== world0) {
      return;
    }
    this.hearFrom();
    board.follow();
    board.syncShade();
    this.hand.layout(true);
    this.refreshStatus();
    this.syncMusic();
    if (result) {
      this.showBanner();
    }
    this.busy = false;
  }

  private async playEach(events: GameEvent[], world0: World): Promise<'won' | null> {
    const { world, board, sfx } = this;
    const hero = world.hero;
    let result: 'won' | null = null;
    for (let i = 0; i < events.length; i += 1) {
      // A restart in the middle of playback drops the rest.
      if (this.world !== world0) {
        return null;
      }
      const event = events[i];
      switch (event.type) {
        case 'log':
          this.side.log(event.text, event.tone);
          break;

        case 'blocked':
          sfx.bump();
          break;

        case 'wait':
          sfx.wait();
          board.float(hero.x, hero.y, '...', CSS.steel);
          break;

        case 'move': {
          // Steps that follow one another play together, so a turn stays quick.
          const batch = [event];
          while (i + 1 < events.length && events[i + 1].type === 'move') {
            i += 1;
            batch.push(events[i] as typeof event);
          }
          await Promise.all(
            batch.map((move) => {
              const isHero = move.actor === hero.id;
              if (isHero) {
                sfx.listener = { x: move.toX, y: move.toY };
              }
              sfx.step(isHero ? null : { x: move.toX, y: move.toY });
              return board.moveToken(move.actor, move.toX, move.toY);
            }),
          );
          this.hearFrom();
          board.follow();
          // What is in view changes with every step the hero takes.
          board.syncShade();
          break;
        }

        case 'door':
          if (event.open) {
            board.openDoor(event.door);
          } else {
            board.closeDoor(event.door);
          }
          board.syncShade();
          // What the hero can hear changes with the door.
          this.earshot = world.grid.reachableFrom(hero.x, hero.y);
          sfx.doorHiss(board.doorSpot(event.door));
          await this.pause(160);
          break;

        case 'reveal':
          board.reveal(event.cells, false, this.softFog);
          board.syncShade();
          break;

        case 'shroud':
          board.shroud(event.cells);
          board.syncShade();
          break;

        case 'discover': {
          const actor = world.actors[event.actor];
          const def = actor.monster as MonsterDef;
          // The board slides first, so the card grows out of a head the player can see.
          await board.follow();
          board.spawnToken(actor, true, event.x, event.y);
          const at = { x: event.x, y: event.y };
          if (event.newKind) {
            sfx.alert(at);
          }
          // An enemy with a face-down card in the row: that card turns over.  Any other enemy
          // sends a small card up from its head.
          const turned = event.wasUnknown && this.row.holds(event.actor);
          if (turned) {
            sfx.cardFlip();
          } else {
            sfx.cardSpawn(at);
          }
          this.row.discover(def, board.toScreen(event.x, event.y), event.newKind, event.count, event.actor);
          await this.pause(turned ? 260 : event.newKind ? 170 : 110);
          break;
        }

        case 'unknown':
          // Someone is in the room, out of sight.  A card is dealt face down.
          sfx.cardDeal();
          this.row.dealUnknown(event.actor);
          await this.pause(120);
          break;

        case 'unknown-gone':
          this.row.dropUnknown(event.actor);
          break;

        case 'attack': {
          const attacker = world.actors[event.attacker];
          const target = world.actors[event.target];
          const from = board.tokenCell(event.attacker) ?? attacker;
          const to = board.tokenCell(event.target) ?? target;
          if (event.card !== null && attacker.type === 'hero') {
            this.hand.pulse(event.card);
          }
          if (event.ranged) {
            sfx.ray(from);
            board.beam(event.attacker, event.target, attacker.type === 'hero' ? COLOR.orange : COLOR.green);
            await this.pause(70);
          } else {
            await board.nudge(event.attacker, to.x, to.y);
          }
          const hurtHero = target.type === 'hero';
          let shown: string;
          if (event.hits === 0) {
            sfx.miss(to);
            board.float(to.x, to.y, 'MISS', FLOAT.miss);
            shown = 'Miss';
          } else if (event.damage === 0) {
            sfx.block(to);
            board.float(to.x, to.y, 'BLOCK', FLOAT.block);
            board.struck(event.target, false);
            shown = 'Blocked';
          } else {
            sfx.hit(to);
            board.float(to.x, to.y, `-${event.damage}`, hurtHero ? FLOAT.hurt : FLOAT.hit);
            board.struck(event.target, true);
            board.setPips(event.target, event.body);
            if (hurtHero) {
              this.hand.setHeroBody(event.body, true);
              this.cameras.main.shake(90, 0.004);
              if (event.body > 0) {
                // A grunt.  The blow that kills him gets the death sound instead.
                sfx.clip('hurt', null);
              }
            }
            shown = `${event.damage} damage`;
          }
          this.side.showRoll({
            attacker: attacker.name,
            via: event.via,
            attackRolls: event.attackRolls,
            hitOn: event.hitOn,
            defender: target.name,
            defendRolls: event.defendRolls,
            blockOn: event.blockOn,
            result: shown,
            tone: event.hits === 0 ? 'miss' : event.damage === 0 ? 'block' : hurtHero ? 'bad' : 'hit',
          });
          await this.pause(event.ranged ? 150 : 110);
          break;
        }

        case 'pot-shot': {
          // The rat may have slipped away while the card flew.  Then the shot just misses.
          const hit = event.hits > 0 && board.ratScreen() !== null;
          this.hand.pulse(event.card);
          sfx.ray(board.tokenCell(event.actor) ?? hero);
          board.shootRat(event.actor, hit, COLOR.orange);
          this.side.showRoll({
            attacker: world.actors[event.actor].name,
            via: event.via,
            attackRolls: event.attackRolls,
            hitOn: event.hitOn,
            defender: event.what,
            defendRolls: [],
            blockOn: 6,
            result: hit ? 'Zap' : 'Miss',
            tone: hit ? 'hit' : 'miss',
          });
          await this.pause(220);
          break;
        }

        case 'death': {
          const at = board.tokenCell(event.actor) ?? world.actors[event.actor];
          if (event.kind || sfx.clip('die', null) < 0) {
            sfx.death(at);
          }
          if (!event.kind) {
            // The hero.  Nathan's death sting, with the music held down under it.
            if (sfx.sting('death', null)) {
              sfx.music?.duck();
            } else {
              sfx.lose();
            }
          }
          board.killToken(event.actor);
          if (event.kind) {
            this.row.kill(event.kind, event.count);
          }
          await this.pause(150);
          break;
        }

        case 'heal': {
          const target = world.actors[event.target];
          const at = board.tokenCell(event.target) ?? target;
          sfx.heal(at);
          board.float(at.x, at.y, `+${event.amount}`, FLOAT.heal);
          board.setPips(event.target, event.body);
          if (target.type === 'hero') {
            this.hand.setHeroBody(event.body, false);
          }
          await this.pause(170);
          break;
        }

        case 'card-used':
          if (!event.kept) {
            this.hand.consume(event.card);
          }
          break;

        case 'effect-on': {
          const actor = world.actors[event.actor];
          const def = EFFECTS[event.effect];
          const at = board.tokenCell(event.actor) ?? actor;
          board.float(at.x, at.y - 0.4, def.name.toUpperCase(), def.kind === 'burn' ? FLOAT.hurt : FLOAT.block);
          if (actor.type === 'hero') {
            sfx.heal(at);
            this.effects?.add(event.uid, event.effect, event.stepsLeft);
          } else {
            sfx.noticed(at);
          }
          await this.pause(180);
          break;
        }

        case 'effect-steps':
          this.effects?.setSteps(event.uid, event.stepsLeft);
          break;

        case 'effect-off':
          this.effects?.remove(event.uid);
          break;

        case 'effect-damage': {
          const actor = world.actors[event.actor];
          const at = board.tokenCell(event.actor) ?? actor;
          sfx.hit(at);
          board.float(at.x, at.y, `-${event.amount}`, actor.type === 'hero' ? FLOAT.hurt : FLOAT.hit);
          board.struck(event.actor, true);
          board.setPips(event.actor, event.body);
          if (actor.type === 'hero') {
            if (event.body > 0) {
              sfx.clip('hurt', null);
            }
            this.hand.setHeroBody(event.body, true);
          }
          await this.pause(120);
          break;
        }

        case 'trap':
          if (event.disarmed) {
            sfx.loot({ x: event.x, y: event.y });
            board.float(event.x, event.y - 0.3, 'TRAP DISARMED', FLOAT.heal);
          } else {
            sfx.engaged({ x: event.x, y: event.y });
            board.float(event.x, event.y - 0.3, `TRAP: ${event.kind.toUpperCase()}`, FLOAT.hurt);
          }
          await this.pause(260);
          break;

        case 'teleport':
          sfx.doorHiss({ x: event.fromX, y: event.fromY });
          await board.teleportToken(event.actor, event.toX, event.toY);
          sfx.listener = { x: event.toX, y: event.toY };
          this.hearFrom();
          await board.follow();
          board.syncShade();
          break;

        case 'credits':
          board.float(event.x, event.y + 0.35, `+${event.amount} cr`, FLOAT.hit);
          this.refreshStatus();
          break;

        case 'pile':
          board.setPile(event.id, event.x, event.y, event.count);
          break;

        case 'card-charge':
          this.hand.setCharge(event.card, event.wait, event.usesLeft);
          break;

        case 'prop-opened': {
          board.popProp(event.prop);
          const prop = world.grid.props[event.prop];
          sfx.loot({ x: prop.def.x, y: prop.def.y });
          break;
        }

        case 'hidden': {
          board.setGhost(event.actor, event.on);
          if (event.on) {
            const at = board.tokenCell(event.actor) ?? world.actors[event.actor];
            board.float(at.x, at.y - 0.4, 'UNSEEN', FLOAT.block);
          }
          break;
        }

        case 'fountain': {
          const target = world.actors[event.target];
          const at = board.tokenCell(event.target);
          board.setPips(event.target, event.body);
          if (target.type === 'hero') {
            this.hand.setHeroBody(event.body, false);
          }
          // An enemy healing out of the hero's view is not shown.
          if (at && (target.type === 'hero' || world.visible[world.grid.index(target.x, target.y)])) {
            sfx.heal(at);
            board.float(at.x, at.y, `+${event.amount}`, FLOAT.heal);
            await this.pause(120);
          }
          break;
        }

        case 'card-lost':
          this.hand.consume(event.card);
          break;

        case 'respawn': {
          // The clone steps out of the tube.  The game goes on.
          await this.pause(350);
          board.spawnToken(world.actors[event.actor], true, event.x, event.y);
          board.setPips(event.actor, event.body);
          this.hand.setHeroBody(event.body, false);
          sfx.listener = { x: event.x, y: event.y };
          this.hearFrom();
          await board.follow();
          board.syncShade();
          sfx.doorHiss({ x: event.x, y: event.y });
          board.float(event.x, event.y - 0.4, `CLONE ${event.deaths}`, FLOAT.block);
          // Nathan: the death sound "may still be playing on a respawn."  The new line waits for
          // it to end, and a spoken line always cuts off the one before it, so the two never overlap.
          this.speak('respawn', Math.max(0.7, sfx.speechLeft + 0.35));
          this.refreshStatus();
          await this.pause(300);
          break;
        }

        case 'card-gained':
          this.hand.addCard(event.card, board.toScreen(event.x, event.y));
          await this.pause(220);
          break;

        case 'turn':
          break;

        case 'mark':
          this.showMark(event.actor, event.mark);
          if (event.mark === '!') {
            await this.pause(160);
          }
          break;

        case 'engaged':
          this.setEngaged(event.on);
          this.syncMusic();
          if (!event.on && !world.over) {
            sfx.standDown();
          }
          this.refreshStatus();
          break;

        case 'over':
          result = event.result;
          break;
      }
    }
    return result;
  }

  // --- Big cards and banners ----------------------------------------------------------------

  private showMonster(def: MonsterDef): void {
    if (this.busy || !this.started || this.hand.holding) {
      return;
    }
    this.showInfo(monsterSpec(def));
  }

  /** Shows one card large, in the middle of the screen.  Any click puts it away. */
  private showInfo(spec: CardSpec): void {
    if (this.modal) {
      return;
    }
    const card = makeOpenCard(this, spec);
    card.setPosition(BOARD.w / 2, VIEW_H / 2 - 22).setScale(0.6);
    this.openModal(card, 1, []);
  }

  /** A click or a right click on a card in the hand: the dossier for the hero, the large card for gear. */
  private openCard(uid: number): void {
    if (uid === -1) {
      this.showDossier();
      return;
    }
    const card = this.world.hero.hand.find((held) => held.uid === uid);
    if (card) {
      this.showInfo(gearSpec(card.gear));
    }
  }

  /** The hero's dossier: the full sheet behind the lean card in the hand.  Any click puts it away. */
  private showDossier(): void {
    if (this.modal) {
      return;
    }
    const dossier = makeDossier(this, this.world.hero, this.world.credits);
    dossier.setPosition(BOARD.w / 2, VIEW_H / 2 - 24);
    this.openModal(dossier, 1, [], true);
  }

  /** A face-down card, large: all the crew knows is that something is there. */
  private showUnknown(): void {
    if (this.busy || !this.started || this.hand.holding || this.modal) {
      return;
    }
    const back = this.add.image(BOARD.w / 2, VIEW_H / 2 - 40, 'card-back-enemy');
    const full = 420 / back.height;
    back.setScale(full * 0.5);
    const lines = this.add
      .text(
        BOARD.w / 2,
        VIEW_H / 2 + 222,
        'Unknown\nSomething is in the room, out of sight.\nThis card turns over when the hero sees it.',
        { fontFamily: FONT_BODY, fontSize: '22px', color: CSS.cream, align: 'center', lineSpacing: 6 },
      )
      .setOrigin(0.5);
    this.openModal(back, full, [lines]);
  }

  /** Puts one big thing in the middle of the screen over a dark shade.  Any click puts it away. */
  private openModal(
    main: Phaser.GameObjects.Image | Phaser.GameObjects.Container,
    scale: number,
    extra: Phaser.GameObjects.GameObject[],
    turn = false,
  ): void {
    this.hand.cancel();
    this.sfx.cardPick();
    const shade = this.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x04060b, 0.72).setOrigin(0).setInteractive();
    const note = this.add
      .text(BOARD.w / 2, VIEW_H / 2 + 330, 'Click anywhere to put it away', { fontFamily: FONT_BODY, fontSize: '18px', color: CSS.dim })
      .setOrigin(0.5);
    this.modal = this.add.container(0, 0, [shade, main, ...extra, note]).setDepth(DEPTH.popup);
    if (turn) {
      // Opens like a card turned over: edge on first, then its full width.
      main.setScale(0.04, scale);
      this.tweens.add({ targets: main, scaleX: scale, duration: 220, ease: 'Cubic.easeOut' });
    } else {
      this.tweens.add({ targets: main, scale, duration: 200, ease: 'Back.easeOut' });
    }
    // A short wait, so the click that opened the card does not also close it.
    this.time.delayedCall(120, () => shade.once('pointerdown', () => this.closeInfo()));
  }

  private closeInfo(): void {
    if (!this.modal) {
      return;
    }
    this.sfx.cardBack();
    this.modal.destroy();
    this.modal = null;
  }

  /** The level is cleared.  There is no banner for a death: the clone carries on. */
  private showBanner(): void {
    this.sfx.win();
    const cx = BOARD.w / 2;
    const cy = BOARD.y + BOARD.h / 2;
    const plate = this.add.rectangle(cx, cy, 860, 250, 0x070a12, 0.9).setStrokeStyle(4, COLOR.mustard);
    const title = this.add.text(cx, cy - 46, 'ALL CLEAR', { fontFamily: FONT_DISPLAY, fontSize: '76px', color: CSS.mustard }).setOrigin(0.5);
    const deaths = this.world.deaths;
    const cost = deaths === 0 ? 'no clones' : deaths === 1 ? '1 clone' : `${deaths} clones`;
    const sub = this.add
      .text(cx, cy + 58, `Every enemy is down, in ${this.world.turn} turns and ${cost}.\nBackspace plays again.   \\ keeps playing.`, {
        fontFamily: FONT_BODY,
        fontSize: '24px',
        color: '#cfc7b2',
        align: 'center',
      })
      .setOrigin(0.5);
    this.banner = this.add.container(0, 0, [plate, title, sub]).setDepth(DEPTH.popup - 1);
    this.banner.setAlpha(0);
    this.tweens.add({ targets: this.banner, alpha: 1, duration: 300, delay: 250 });
  }
}
