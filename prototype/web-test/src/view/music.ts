/*
 * The music: Nathan's master theme, "Overture", and the pieces cut or made from it.
 *
 * Music sets the feel and is never a mechanic.  It follows the hero's situation, not the room:
 * the theme on the title, a long quiet bed while exploring, and the theme's own drums and bass
 * coming in while the hero is engaged.
 *
 * Every level and timing in MIX is a first guess that nobody has heard in play yet.  All of the
 * audio gets one polish pass at the end of the project (Nathan's call), so tune here, not in
 * the files.
 *
 * The long pieces are streamed through plain audio elements, two per piece, so a slow machine
 * never has to hold minutes of sound in memory.  A piece loops by fading its second player in
 * over the tail of the first.
 */

/** Every sound file in src/audio/, by name and type.  The files are made from the masters in the project's audio folder. */
const files = import.meta.glob('../audio/*.{ogg,mp3}', { eager: true, import: 'default' }) as Record<string, string>;

let chosenType: 'ogg' | 'mp3' | null = null;

/** Ogg where the browser plays it, MP3 everywhere else. */
function fileType(): 'ogg' | 'mp3' {
  if (!chosenType) {
    const probe = document.createElement('audio');
    chosenType = probe.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';
  }
  return chosenType;
}

/** The address of one sound file, or null when the build does not hold it. */
export function audioUrl(name: string): string | null {
  return files[`../audio/${name}.${fileType()}`] ?? null;
}

export type MusicMode = 'silent' | 'title' | 'explore' | 'uneasy' | 'engaged' | 'won';

/** Levels from 0 to 1 and times in seconds.  PROVISIONAL, all of it. */
/**
 * The two volume channels, one number each.  These are the defaults a player's sliders will
 * start from when there are sliders.  Nathan, on v0.1.32: the music "needs to be about 2/3rds
 * of what it is."  Music was 0.8, so it is 0.53.  The game's own sounds are as they were.
 */
export const CHANNEL = {
  music: 0.53,
  sfx: 1,
};

export const MIX = {
  /** Everything musical, under the game's own sounds.  Set in CHANNEL above. */
  bus: CHANNEL.music,
  /** Overture on the title screen. */
  title: 0.55,
  /** Overture after the all clear. */
  won: 0.5,
  /** The exploration beds.  The files are already about 10 under Overture. */
  bed: 1,
  /** The bed while a fight is on: it stays, lower, under the drums and bass. */
  bedUnderFight: 0.5,
  /** Overture's drums and bass, in while the hero is engaged. */
  combat: 0.6,
  /** How long a change of scene takes. */
  fade: 1.8,
  /** How fast the drums and bass arrive when a fight starts. */
  fightIn: 0.7,
  /** How far the music drops under the death sting, and for how long. */
  duckTo: 0.3,
  duckFor: 4.5,
  /** The overlap when a piece loops. */
  loopOverlap: 3,
} as const;

const TICK_MS = 200;

/** One long piece that loops for as long as it is wanted. */
class LoopTrack {
  private readonly players: { el: HTMLAudioElement; gain: GainNode }[] = [];
  private readonly out: GainNode;
  private active = 0;
  private level = 0;
  /** When the piece may be paused after fading out, in the audio clock's seconds. */
  private restAt = 0;

  constructor(
    private readonly ctx: AudioContext,
    dest: AudioNode,
    url: string,
  ) {
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(dest);
    for (let i = 0; i < 2; i += 1) {
      const el = new Audio();
      el.preload = 'auto';
      el.src = url;
      const gain = ctx.createGain();
      gain.gain.value = i === 0 ? 1 : 0;
      ctx.createMediaElementSource(el).connect(gain).connect(this.out);
      this.players.push({ el, gain });
    }
  }

  get wanted(): number {
    return this.level;
  }

  /** True while the piece is sounding: wanted, and its player running. */
  get sounding(): boolean {
    return this.level > 0 && !this.players[this.active].el.paused;
  }

  setLevel(level: number, seconds: number): void {
    const now = this.ctx.currentTime;
    this.level = level;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(level, now, Math.max(0.02, seconds / 3));
    if (level > 0) {
      this.start();
    } else {
      this.restAt = now + seconds * 2 + 0.5;
    }
  }

  private start(): void {
    const { el } = this.players[this.active];
    if (el.paused) {
      // Browsers refuse this until the first key or click.  tick() asks again.
      void el.play().catch(() => undefined);
    }
  }

  tick(): void {
    const now = this.ctx.currentTime;
    const current = this.players[this.active];
    if (this.level === 0) {
      if (now > this.restAt) {
        // Faded out.  It rests where it is and picks up from there next time.
        for (const { el } of this.players) {
          if (!el.paused) el.pause();
        }
      }
      return;
    }
    const length = current.el.duration;
    if (current.el.ended) {
      current.el.currentTime = 0;
    }
    if (current.el.paused) {
      this.start();
      return;
    }
    if (Number.isFinite(length) && length > MIX.loopOverlap * 3 && current.el.currentTime >= length - MIX.loopOverlap) {
      // The loop: the other player comes in from the top over this one's tail.
      const next = this.players[1 - this.active];
      next.el.currentTime = 0;
      void next.el.play().catch(() => undefined);
      current.gain.gain.cancelScheduledValues(now);
      current.gain.gain.setValueAtTime(current.gain.gain.value, now);
      current.gain.gain.linearRampToValueAtTime(0, now + MIX.loopOverlap);
      next.gain.gain.cancelScheduledValues(now);
      next.gain.gain.setValueAtTime(0, now);
      next.gain.gain.linearRampToValueAtTime(1, now + MIX.loopOverlap);
      this.active = 1 - this.active;
    }
  }
}

type TrackName = 'overture' | 'combat' | 'drift' | 'uneasy';

const TRACK_FILE: Record<TrackName, string> = {
  overture: 'overture',
  combat: 'combat-layer',
  drift: 'bed-drift',
  uneasy: 'bed-uneasy',
};

/** Where the browser remembers that the player switched the music off. */
const PREF_KEY = 'spacecow.music';

function readPref(): boolean {
  try {
    return window.localStorage.getItem(PREF_KEY) !== 'off';
  } catch {
    // Storage can be closed to the page.  The music is then simply on.
    return true;
  }
}

export class Music {
  /** What the music is doing now.  Tests read this. */
  mode: MusicMode = 'silent';
  private on = readPref();
  private readonly bus: GainNode;
  private readonly tracks: Partial<Record<TrackName, LoopTrack>> = {};
  /** The bed that was playing before a fight, so the fight keeps it underneath. */
  private bed: 'drift' | 'uneasy' = 'drift';

  constructor(
    private readonly ctx: AudioContext,
    dest: AudioNode,
  ) {
    this.bus = ctx.createGain();
    this.bus.gain.value = MIX.bus;
    this.bus.connect(dest);
    for (const name of Object.keys(TRACK_FILE) as TrackName[]) {
      const url = audioUrl(TRACK_FILE[name]);
      if (url) {
        this.tracks[name] = new LoopTrack(ctx, this.bus, url);
      }
    }
    window.setInterval(() => {
      for (const track of Object.values(this.tracks)) {
        track.tick();
      }
    }, TICK_MS);
  }

  /** Which pieces are sounding right now.  For tests. */
  get sounding(): TrackName[] {
    return (Object.keys(this.tracks) as TrackName[]).filter((name) => this.tracks[name]?.sounding);
  }

  /** The player's own music switch.  It is separate from M, which silences everything. */
  get enabled(): boolean {
    return this.on;
  }

  setEnabled(on: boolean): void {
    this.on = on;
    try {
      window.localStorage.setItem(PREF_KEY, on ? 'on' : 'off');
    } catch {
      // Not remembered, then.  It still switches for this visit.
    }
    this.apply(0.4);
  }

  setMode(mode: MusicMode): void {
    if (mode === this.mode) {
      return;
    }
    const was = this.mode;
    this.mode = mode;
    if (mode === 'explore') this.bed = 'drift';
    if (mode === 'uneasy') this.bed = 'uneasy';
    this.apply(mode === 'engaged' ? MIX.fightIn : was === 'silent' ? 0.6 : MIX.fade);
  }

  private apply(seconds: number): void {
    const mode: MusicMode = this.on ? this.mode : 'silent';
    const want: Record<TrackName, number> = { overture: 0, combat: 0, drift: 0, uneasy: 0 };
    switch (mode) {
      case 'title':
        want.overture = MIX.title;
        break;
      case 'won':
        want.overture = MIX.won;
        break;
      case 'explore':
        want.drift = MIX.bed;
        break;
      case 'uneasy':
        want.uneasy = MIX.bed;
        break;
      case 'engaged':
        want[this.bed] = MIX.bed * MIX.bedUnderFight;
        want.combat = MIX.combat;
        break;
      case 'silent':
        break;
    }
    for (const name of Object.keys(want) as TrackName[]) {
      const track = this.tracks[name];
      if (track && track.wanted !== want[name]) {
        track.setLevel(want[name], seconds);
      }
    }
  }

  /** Drops the music for a moment so a sting can be heard, then brings it back. */
  duck(seconds: number = MIX.duckFor): void {
    const now = this.ctx.currentTime;
    const gain = this.bus.gain;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(MIX.bus * MIX.duckTo, now, 0.08);
    gain.setTargetAtTime(MIX.bus, now + seconds, 0.5);
  }
}
