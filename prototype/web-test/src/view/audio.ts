/*
 * Sound, synthesized in code.  Every sound here is a PLACEHOLDER.
 *
 * The hero is the listener.  A sound with a place on the board pans left or right
 * and fades with distance by where it sits relative to the hero.  The hero's own
 * sounds sit in the center.  A sound that can only reach the hero through a closed
 * door is muffled.
 */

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

export class Sound {
  /** Where the hero stands.  The game updates this on every step. */
  listener: Spot = { x: 0, y: 0 };
  /** Set by the game: true when a sound at this spot must pass a closed door to reach the hero. */
  muffled: (spot: Spot) => boolean = () => false;

  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private humStarted = false;
  private isMuted = false;

  constructor(private readonly ctx: AudioContext | null) {
    if (!ctx) {
      return;
    }
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(ctx.destination);
    const length = ctx.sampleRate;
    this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  get muted(): boolean {
    return this.isMuted;
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.isMuted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
    return this.isMuted;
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
    panner.connect(this.master as GainNode);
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
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(o.vol, t0 + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(filter).connect(env).connect(out);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + o.dur + 0.02);
  }

  // --- The room ------------------------------------------------------------------------------

  /** A low hum bed.  It runs for the whole game. */
  startHum(): void {
    if (!this.ready || this.humStarted) {
      return;
    }
    this.humStarted = true;
    const ctx = this.ctx as AudioContext;
    const bed = ctx.createGain();
    bed.gain.value = 0.05;
    bed.connect(this.master as GainNode);
    for (const [freq, level] of [
      [55, 1],
      [82.4, 0.35],
      [110.6, 0.18],
    ]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.value = level;
      osc.connect(g).connect(bed);
      osc.start();
    }
    // A slow swell, so the hum breathes.
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 0.11;
    depth.gain.value = 0.018;
    lfo.connect(depth).connect(bed.gain);
    lfo.start();
    // Air moving through vents.
    const air = ctx.createBufferSource();
    air.buffer = this.noiseBuffer;
    air.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 240;
    band.Q.value = 0.6;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.35;
    air.connect(band).connect(airGain).connect(bed);
    air.start();
  }

  /** The ting of a fluorescent tube. */
  ting(spot: Spot): void {
    const out = this.bus(spot, 0.9);
    if (!out) return;
    this.tone(out, { from: 3140, dur: 0.5, vol: 0.05 });
    this.tone(out, { from: 4712, dur: 0.32, vol: 0.03 });
    this.tone(out, { from: 6283, dur: 0.2, vol: 0.02 });
    this.noise(out, { filter: 'highpass', from: 5000, dur: 0.02, vol: 0.05 });
    this.noise(out, { filter: 'bandpass', from: 120, q: 8, dur: 0.25, vol: 0.2, delay: 0.02 });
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

  /** A ray gun shot. */
  ray(spot: Spot): void {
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
