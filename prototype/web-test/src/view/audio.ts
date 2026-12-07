/*
 * Sound, synthesized in code.  Every sound here is a PLACEHOLDER.
 *
 * The hero is the listener.  A sound with a place on the board pans left or right
 * and fades with distance by where it sits relative to the hero.  The hero's own
 * sounds sit in the center.  A sound that can only reach the hero through a closed
 * door is muffled.
 */

import * as Phaser from 'phaser';
import { CHANNEL, Music, audioUrl } from './music';

/** The short recorded cues.  Everything else here is still made in code. */
export type Sting = 'question' | 'alert' | 'death';

/**
 * How loud each cue plays.  Nathan, on v0.1.34: "pings are WAY too loud at the moment."  The two
 * pings came down 12 dB (0.85 and 0.8 before), then 5 more: "lets drop them just a bit more,
 * They are really high pitched, so they come through all right."  The death cue came down 4.4 dB (1 before), which
 * keeps it where it sat against the music before the music dropped to two thirds.
 */
const STING: Record<Sting, { file: string; level: number }> = {
  question: { file: 'sting-question', level: 0.12 },
  alert: { file: 'sting-alert', level: 0.11 },
  death: { file: 'sting-death', level: 0.6 },
};

/**
 * Recorded sounds that come in several takes: the hero's voice and the ray gun.  Each bank is a
 * run of files named `<file>-1`, `<file>-2` and so on in src/audio/.  A bank plays its takes in a
 * shuffled order and never the same take twice running.
 *
 * `level` is how loud the bank plays (the files are all normalized, so the mix is set here).
 * `gap` is the shortest time in seconds between two sounds from the bank.  `spoken` banks are
 * words: a new line cuts off the one before it, so the hero never talks over himself.
 * `wobble` shifts the pitch of each play by up to that fraction, so repeated shots differ.
 *
 * Nathan, on the voice: "no shouting, he's talking to himself."  So the spoken lines sit at a
 * quiet talking level, under the fight sounds.  PROVISIONAL, all of it: nobody has heard these
 * levels in play.
 */
export type Bank = 'spawn' | 'respawn' | 'hurt' | 'die' | 'ray';

const BANK: Record<Bank, { file: string; level: number; gap: number; spoken?: boolean; wobble?: number }> = {
  spawn: { file: 'ermess-spawn', level: 0.6, gap: 1, spoken: true },
  respawn: { file: 'ermess-respawn', level: 0.6, gap: 1, spoken: true },
  hurt: { file: 'ermess-hurt', level: 0.55, gap: 0.25, spoken: true },
  die: { file: 'ermess-die', level: 0.6, gap: 1, spoken: true },
  // The shots have a bright top end, and bright sounds cut through, so they sit low.
  ray: { file: 'ray', level: 0.35, gap: 0.04, wobble: 0.05 },
};

/** The same cue will not start twice inside this many seconds, so three enemies noticing at once is one ping. */
const STING_GAP = 0.3;

/** A place on the board, in cells.  Fractions are fine. */
export interface Spot {
  x: number;
  y: number;
}

interface ToneOptions {
  type?: OscillatorType;
  from: number;
  to?: number;
  dur: number;
  vol: number;
  delay?: number;
  attack?: number;
}

interface NoiseOptions {
  filter: BiquadFilterType;
  from: number;
  to?: number;
  q?: number;
  dur: number;
  vol: number;
  delay?: number;
}

/**
 * The player's volume: steps from 0 to VOLUME_MAX, kept by the browser.  It turns everything up
 * or down together, music and sounds.  VOLUME_START is the mix as it was before there were
 * buttons; the top step is about 3 dB over it, and each step down is a little more than the last.
 */
export const VOLUME_MAX = 10;
const VOLUME_START = 8;
const VOLUME_KEY = 'spacecow.volume';

function readVolume(): number {
  try {
    const kept = window.localStorage.getItem(VOLUME_KEY);
    const step = kept === null ? NaN : Number(kept);
    return Number.isInteger(step) && step >= 0 && step <= VOLUME_MAX ? step : VOLUME_START;
  } catch {
    return VOLUME_START;
  }
}

export class Sound {
  /** Where the hero stands.  The game updates this on every step. */
  listener: Spot = { x: 0, y: 0 };
  /** Set by the game: true when a sound at this spot must pass a closed door to reach the hero. */
  muffled: (spot: Spot) => boolean = () => false;

  /** The music.  Null when the browser has no Web Audio. */
  music: Music | null = null;

  private master: GainNode | null = null;
  /** Every sound that is not music passes through here.  Its level is CHANNEL.sfx in music.ts. */
  private effects: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private isMuted = false;
  private volumeStep = readVolume();
  private readonly stings = new Map<Sting, AudioBuffer>();
  private readonly lastSting = new Map<Sting, number>();
  /** The takes of each bank.  A slot is null until its file has loaded. */
  private readonly takes = new Map<Bank, (AudioBuffer | null)[]>();
  /** The takes of each bank still to play before it is shuffled again. */
  private readonly bags = new Map<Bank, number[]>();
  private readonly lastTake = new Map<Bank, number>();
  private readonly lastClip = new Map<Bank, number>();
  /** The spoken line sounding now, so the next one can cut it off. */
  private speaking: { src: AudioBufferSourceNode; out: GainNode; ends: number } | null = null;
  /** Every take picked so far, newest last.  For tests. */
  readonly said: { bank: Bank; take: number }[] = [];

  constructor(private readonly ctx: AudioContext | null) {
    for (const bank of Object.keys(BANK) as Bank[]) {
      const urls: string[] = [];
      for (let url = audioUrl(`${BANK[bank].file}-1`); url; url = audioUrl(`${BANK[bank].file}-${urls.length + 1}`)) {
        urls.push(url);
      }
      this.takes.set(bank, urls.map(() => null));
      if (ctx) {
        urls.forEach((url, i) => void this.loadTake(bank, i, url));
      }
    }
    if (!ctx) {
      return;
    }
    this.master = ctx.createGain();
    this.master.gain.value = this.masterLevel;
    this.master.connect(ctx.destination);
    this.effects = ctx.createGain();
    this.effects.gain.value = CHANNEL.sfx;
    this.effects.connect(this.master);
    const length = ctx.sampleRate;
    this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.music = new Music(ctx, this.master);
    for (const name of Object.keys(STING) as Sting[]) {
      void this.loadSting(name);
    }
  }

  private async loadSting(name: Sting): Promise<void> {
    const url = audioUrl(STING[name].file);
    if (!url || !this.ctx) {
      return;
    }
    try {
      const data = await (await fetch(url)).arrayBuffer();
      this.stings.set(name, await this.ctx.decodeAudioData(data));
    } catch {
      // The cue is missing or will not decode.  The game falls back to the sound made in code.
    }
  }

  private async loadTake(bank: Bank, take: number, url: string): Promise<void> {
    try {
      const data = await (await fetch(url)).arrayBuffer();
      (this.takes.get(bank) as (AudioBuffer | null)[])[take] = await (this.ctx as AudioContext).decodeAudioData(data);
    } catch {
      // The take is missing or will not decode.  It stays silent.
    }
  }

  /** How many takes a bank holds in this build. */
  takesIn(bank: Bank): number {
    return this.takes.get(bank)?.length ?? 0;
  }

  /** The next take of a bank: shuffled, every take once before any comes round again, never the same one twice running. */
  private nextTake(bank: Bank): number {
    const count = this.takesIn(bank);
    if (count === 0) {
      return -1;
    }
    let bag = this.bags.get(bank) ?? [];
    if (bag.length === 0) {
      bag = Array.from({ length: count }, (_, i) => i);
      for (let i = bag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      // The bag is drawn from its end.  Do not open a new bag with the take that closed the last one.
      if (count > 1 && bag[bag.length - 1] === this.lastTake.get(bank)) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
      this.bags.set(bank, bag);
    }
    const take = bag.pop() as number;
    this.lastTake.set(bank, take);
    return take;
  }

  /**
   * Plays one take of a bank, from a spot on the board or, with no spot, from the hero.
   * Returns which take was picked, counted from 0, so the caller can show its words.  Returns -1
   * when the build holds no takes for the bank or the bank sounded a moment ago.  The pick is
   * made even when the sound cannot play (no click yet, or the file is still loading).
   */
  clip(bank: Bank, spot: Spot | null): number {
    const def = BANK[bank];
    const now = this.ctx ? this.ctx.currentTime : performance.now() / 1000;
    if (this.takesIn(bank) === 0 || now - (this.lastClip.get(bank) ?? -10) < def.gap) {
      return -1;
    }
    const take = this.nextTake(bank);
    this.lastClip.set(bank, now);
    this.said.push({ bank, take });
    if (this.said.length > 40) {
      this.said.shift();
    }
    this.playTake(bank, take, spot);
    return take;
  }

  /** How many seconds are left of what the hero is saying now.  0 when he is quiet. */
  get speechLeft(): number {
    return this.speaking && this.ctx ? Math.max(0, this.speaking.ends - this.ctx.currentTime) : 0;
  }

  private playTake(bank: Bank, take: number, spot: Spot | null): boolean {
    const def = BANK[bank];
    const buffer = this.takes.get(bank)?.[take];
    const out = buffer ? this.bus(spot, def.level) : null;
    if (!buffer || !out || !this.ctx) {
      return false;
    }
    const at = this.ctx.currentTime;
    if (def.spoken && this.speaking) {
      // Fade the line before this one out fast instead of cutting it, so there is no click.
      const old = this.speaking;
      old.out.gain.setTargetAtTime(0, at, 0.03);
      old.src.stop(at + 0.2);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    if (def.wobble) {
      src.playbackRate.value = 1 + (Math.random() * 2 - 1) * def.wobble;
    }
    src.connect(out);
    src.start(at);
    if (def.spoken) {
      const mine = { src, out, ends: at + buffer.duration / src.playbackRate.value };
      this.speaking = mine;
      src.onended = () => {
        if (this.speaking === mine) {
          this.speaking = null;
        }
      };
    }
    return true;
  }

  /**
   * Plays a recorded cue, from a spot on the board or, with no spot, from the hero.
   * Returns false when the cue is not loaded, so the caller can play the old sound instead.
   */
  sting(name: Sting, spot: Spot | null): boolean {
    const buffer = this.stings.get(name);
    if (!buffer || !this.ctx) {
      return false;
    }
    const now = this.ctx.currentTime;
    if (now - (this.lastSting.get(name) ?? -1) < STING_GAP) {
      return true;
    }
    const out = this.bus(spot, STING[name].level);
    if (!out) {
      return true;
    }
    this.lastSting.set(name, now);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(out);
    src.start();
    return true;
  }

  get muted(): boolean {
    return this.isMuted;
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    this.applyMaster();
    return this.isMuted;
  }

  /** The player's volume step, 0 to VOLUME_MAX. */
  get volume(): number {
    return this.volumeStep;
  }

  /** Moves the volume by whole steps and remembers it.  Returns the new step. */
  nudgeVolume(by: number): number {
    this.volumeStep = Math.max(0, Math.min(VOLUME_MAX, this.volumeStep + by));
    try {
      window.localStorage.setItem(VOLUME_KEY, String(this.volumeStep));
    } catch {
      // Not remembered, then.  It still holds for this visit.
    }
    this.applyMaster();
    return this.volumeStep;
  }

  private get masterLevel(): number {
    return 0.9 * (this.volumeStep / VOLUME_START) ** 1.5;
  }

  private applyMaster(): void {
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.isMuted ? 0 : this.masterLevel, this.ctx.currentTime, 0.02);
    }
  }

  /** Browsers hold audio until the first click.  Call this from that click. */
  resume(): void {
    void this.ctx?.resume();
  }

  private get ready(): boolean {
    return Boolean(this.ctx && this.master && this.ctx.state === 'running');
  }

  /** Builds the path a sound takes to the speakers: volume, an optional muffle, and a pan. */
  private bus(spot: Spot | null, level: number): GainNode | null {
    if (!this.ready) {
      return null;
    }
    const ctx = this.ctx as AudioContext;
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    let volume = level;
    let pan = 0;
    let muffle = false;
    if (spot) {
      const dx = spot.x - this.listener.x;
      const dy = spot.y - this.listener.y;
      const distance = Math.hypot(dx, dy);
      volume *= 1 / (1 + (distance / 7) ** 2);
      pan = Math.max(-1, Math.min(1, dx / 7));
      muffle = this.muffled(spot);
    }
    gain.gain.value = muffle ? volume * 0.6 : volume;
    panner.pan.value = pan;
    if (muffle) {
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 380;
      gain.connect(lowpass).connect(panner);
    } else {
      gain.connect(panner);
    }
    panner.connect(this.effects as GainNode);
    return gain;
  }

  private tone(out: GainNode, o: ToneOptions): void {
    const ctx = this.ctx as AudioContext;
    const t0 = ctx.currentTime + (o.delay ?? 0);
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(o.from, t0);
    if (o.to !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), t0 + o.dur);
    }
    // Start closed.  A gain is fully open until its first scheduled value, and a sound that starts
    // a hair before that value lands would leak one loud sample: a click.
    env.gain.value = 0.0001;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(o.vol, t0 + (o.attack ?? 0.004));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    osc.connect(env).connect(out);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.02);
  }

  private noise(out: GainNode, o: NoiseOptions): void {
    const ctx = this.ctx as AudioContext;
    const t0 = ctx.currentTime + (o.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = o.filter;
    filter.Q.value = o.q ?? 1;
    filter.frequency.setValueAtTime(o.from, t0);
    if (o.to !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), t0 + o.dur);
    }
    const env = ctx.createGain();
    // Start closed.  A gain is fully open until its first scheduled value, and a sound that starts
    // a hair before that value lands would leak one loud sample: a click.
    env.gain.value = 0.0001;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(o.vol, t0 + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(filter).connect(env).connect(out);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + o.dur + 0.02);
  }

  // --- The room ------------------------------------------------------------------------------

  /*
   * There is no hum.  Nathan cut it after the first play-test: the room's quiet is
   * filled by long tones made from his master theme, and those live in music.ts.
   * Nothing in this file drones.
   */

  /**
   * A failing fluorescent tube: a run of dry electric snaps with a short buzz behind each.
   * `strikes` are the moments the tube catches, in seconds from now, and `buzz` is how long
   * it holds each time.  The board flickers the light on the same beats.
   */
  crackle(spot: Spot, strikes: { at: number; buzz: number }[]): void {
    // Half the level of the first crackle.  Nathan's call after hearing it.
    const out = this.bus(spot, 0.45);
    if (!out) return;
    for (const strike of strikes) {
      // The snap as the arc jumps: a hard click with no pitch to it.
      this.noise(out, { filter: 'highpass', from: 2600 + Math.random() * 1800, dur: 0.012 + Math.random() * 0.01, vol: 0.24, delay: strike.at });
      this.noise(out, { filter: 'bandpass', from: 1500 + Math.random() * 900, q: 0.8, dur: 0.02, vol: 0.15, delay: strike.at });
      // Now and then a second, smaller snap right behind it.
      if (Math.random() < 0.6) {
        this.noise(out, { filter: 'highpass', from: 4200, dur: 0.008, vol: 0.12, delay: strike.at + 0.012 + Math.random() * 0.02 });
      }
      this.buzz(out, strike.at + 0.004, strike.buzz, 0.065);
      // Fine static while the tube holds.
      const grains = Math.floor(strike.buzz * 70);
      for (let i = 0; i < grains; i += 1) {
        this.noise(out, { filter: 'highpass', from: 5200, dur: 0.005, vol: 0.045 + Math.random() * 0.045, delay: strike.at + Math.random() * strike.buzz });
      }
    }
  }

  /** The rasp of mains power through a bad ballast.  Only the harsh top of the wave is kept, so it never hums. */
  private buzz(out: GainNode, delay: number, dur: number, vol: number): void {
    const ctx = this.ctx as AudioContext;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 120;
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 1400;
    high.Q.value = 0.7;
    const env = ctx.createGain();
    // Start closed.  A gain is fully open until its first scheduled value, and a sound that starts
    // a hair before that value lands would leak one loud sample: a click.
    env.gain.value = 0.0001;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vol, t0 + 0.003);
    env.gain.setValueAtTime(vol, t0 + Math.max(0.004, dur - 0.01));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(high).connect(env).connect(out);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /** The rat's last word. */
  squeak(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.tone(out, { type: 'triangle', from: 2300, to: 3900, dur: 0.07, vol: 0.12 });
    this.tone(out, { type: 'triangle', from: 3600, to: 1900, dur: 0.11, vol: 0.1, delay: 0.07 });
  }

  /** One burst of small feet. */
  skitter(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    let at = 0;
    const ticks = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < ticks; i += 1) {
      this.noise(out, { filter: 'highpass', from: 2600 + Math.random() * 1800, dur: 0.018, vol: 0.09, delay: at });
      at += 0.028 + Math.random() * 0.03;
    }
  }

  doorHiss(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.noise(out, { filter: 'bandpass', from: 4200, to: 500, q: 0.8, dur: 0.7, vol: 0.3 });
    this.tone(out, { from: 62, to: 44, dur: 0.3, vol: 0.4, delay: 0.5 });
    this.tone(out, { type: 'square', from: 660, dur: 0.06, vol: 0.05, delay: 0.72 });
    this.tone(out, { type: 'square', from: 990, dur: 0.1, vol: 0.05, delay: 0.8 });
  }

  // --- Steps and combat ----------------------------------------------------------------------

  step(spot: Spot | null): void {
    const out = this.bus(spot, spot ? 0.7 : 1);
    if (!out) return;
    this.noise(out, { filter: 'lowpass', from: 420, to: 140, dur: 0.07, vol: 0.16 });
    this.tone(out, { from: 96, to: 62, dur: 0.06, vol: 0.12 });
  }

  bump(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.tone(out, { type: 'square', from: 84, to: 52, dur: 0.09, vol: 0.09 });
  }

  wait(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.tone(out, { type: 'triangle', from: 330, dur: 0.05, vol: 0.05 });
  }

  hit(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.noise(out, { filter: 'bandpass', from: 1100, to: 180, q: 0.9, dur: 0.14, vol: 0.45 });
    this.tone(out, { from: 150, to: 48, dur: 0.16, vol: 0.5 });
  }

  miss(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.noise(out, { filter: 'bandpass', from: 900, to: 3200, q: 1.4, dur: 0.16, vol: 0.14 });
  }

  block(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.tone(out, { type: 'square', from: 620, dur: 0.07, vol: 0.09 });
    this.tone(out, { type: 'square', from: 932, dur: 0.07, vol: 0.07 });
    this.tone(out, { type: 'triangle', from: 1244, to: 1170, dur: 0.2, vol: 0.1 });
  }

  death(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.tone(out, { type: 'sawtooth', from: 320, to: 52, dur: 0.42, vol: 0.16 });
    this.noise(out, { filter: 'lowpass', from: 1400, to: 160, dur: 0.36, vol: 0.2 });
  }

  /** A ray gun shot: one of the recorded takes, or the old sound made in code while there are none. */
  ray(spot: Spot): void {
    if (this.ready && this.takesIn('ray') > 0) {
      const take = this.clip('ray', spot);
      if (take < 0 || this.takes.get('ray')?.[take]) {
        // It played, or two shots fell inside a few hundredths of a second and one sound is enough.
        return;
      }
    }
    const out = this.bus(spot, 1);
    if (!out) return;
    this.tone(out, { type: 'sawtooth', from: 1900, to: 210, dur: 0.24, vol: 0.12 });
    this.tone(out, { from: 2600, to: 420, dur: 0.2, vol: 0.12 });
  }

  heal(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    [392, 523, 659, 784].forEach((freq, i) => {
      this.tone(out, { type: 'triangle', from: freq, dur: 0.16, vol: 0.12, delay: i * 0.07 });
    });
  }

  /** An alien beep and boop when a new enemy comes into view. */
  alert(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.tone(out, { type: 'square', from: 740, dur: 0.06, vol: 0.06 });
    this.tone(out, { type: 'square', from: 554, to: 988, dur: 0.11, vol: 0.06, delay: 0.07 });
  }

  /** An enemy has noticed something: a short rising "hm?". */
  noticed(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.tone(out, { type: 'triangle', from: 420, to: 640, dur: 0.14, vol: 0.07 });
  }

  /** An enemy goes to "!": a sharp two-note sting. */
  engaged(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.tone(out, { type: 'square', from: 880, dur: 0.07, vol: 0.07 });
    this.tone(out, { type: 'square', from: 1320, dur: 0.16, vol: 0.07, delay: 0.08 });
  }

  /** The fight is over and the clock runs again: a soft falling note. */
  standDown(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.tone(out, { type: 'triangle', from: 520, to: 330, dur: 0.22, vol: 0.05 });
  }

  loot(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.noise(out, { filter: 'bandpass', from: 700, q: 2, dur: 0.06, vol: 0.2 });
    [523, 659, 880].forEach((freq, i) => {
      this.tone(out, { type: 'triangle', from: freq, dur: 0.14, vol: 0.1, delay: 0.06 + i * 0.06 });
    });
  }

  // --- Cards ---------------------------------------------------------------------------------

  cardPick(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.noise(out, { filter: 'highpass', from: 2200, dur: 0.035, vol: 0.09 });
    this.tone(out, { from: 720, to: 900, dur: 0.04, vol: 0.04 });
  }

  cardPlay(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.noise(out, { filter: 'bandpass', from: 500, to: 2800, q: 1.2, dur: 0.1, vol: 0.16 });
  }

  cardBack(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.noise(out, { filter: 'bandpass', from: 1800, to: 420, q: 1.2, dur: 0.09, vol: 0.1 });
  }

  /** A small card pops out of an enemy's head. */
  cardSpawn(spot: Spot): void {
    const out = this.bus(spot, 1);
    if (!out) return;
    this.tone(out, { from: 520, to: 1040, dur: 0.12, vol: 0.09 });
    this.noise(out, { filter: 'highpass', from: 3000, dur: 0.03, vol: 0.05, delay: 0.1 });
  }

  /** A card is dealt face down into the enemy row. */
  cardDeal(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.noise(out, { filter: 'bandpass', from: 3200, to: 900, q: 0.9, dur: 0.11, vol: 0.1 });
    this.tone(out, { from: 240, to: 150, dur: 0.06, vol: 0.05, delay: 0.09 });
  }

  /** A face-down card turns over. */
  cardFlip(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.noise(out, { filter: 'bandpass', from: 700, to: 3400, q: 1.1, dur: 0.09, vol: 0.12 });
    this.noise(out, { filter: 'highpass', from: 2600, dur: 0.03, vol: 0.08, delay: 0.13 });
    this.tone(out, { from: 660, to: 990, dur: 0.07, vol: 0.05, delay: 0.13 });
  }

  countTick(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.tone(out, { type: 'square', from: 880, dur: 0.045, vol: 0.05 });
  }

  cardLeave(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    this.tone(out, { type: 'triangle', from: 700, to: 200, dur: 0.24, vol: 0.09 });
    this.noise(out, { filter: 'bandpass', from: 2400, to: 500, q: 1, dur: 0.2, vol: 0.08 });
  }

  win(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    [392, 494, 587, 784, 988].forEach((freq, i) => {
      this.tone(out, { type: 'triangle', from: freq, dur: 0.3, vol: 0.12, delay: i * 0.11 });
      this.tone(out, { type: 'square', from: freq / 2, dur: 0.12, vol: 0.03, delay: i * 0.11 });
    });
  }

  lose(): void {
    const out = this.bus(null, 1);
    if (!out) return;
    [392, 330, 262, 196].forEach((freq, i) => {
      this.tone(out, { type: 'sawtooth', from: freq, to: freq * 0.94, dur: 0.34, vol: 0.08, delay: i * 0.2 });
    });
  }
}

/**
 * The one Sound the whole game shares, so the music carries on from the title screen into play.
 */
export function sharedSound(scene: Phaser.Scene): Sound {
  const registry = scene.game.registry;
  let sound = registry.get('sound') as Sound | undefined;
  if (!sound) {
    const ctx = scene.sound instanceof Phaser.Sound.WebAudioSoundManager ? scene.sound.context : null;
    sound = new Sound(ctx);
    registry.set('sound', sound);
  }
  return sound;
}
