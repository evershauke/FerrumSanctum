import { Ev, type EventQueue } from '../core/events';
import type { World } from '../sim/world';
import { Sequencer } from './music';
import { prerenderSfx, Snd as S, synthSfx, synthStep } from './synth';

/** Pro Sound: [max. gleichzeitige Stimmen (<= MAXV), Mindestabstand s, Lautstaerke]. Reihenfolge = Snd. */
export const LIM: ReadonlyArray<readonly [number, number, number]> = [
  [1, 0, 1], [1, 0, 1], [2, 0.07, 0.5], [3, 0.05, 0.45], [2, 0.07, 0.5], [6, 0.02, 0.65], [6, 0.04, 0.82], [4, 0.08, 0.92],
  [1, 0, 1], [1, 0.2, 1], [1, 0.05, 0.6], [3, 0.03, 0.7], [1, 0.3, 1], [1, 0.1, 1], [1, 0.5, 1], [1, 0.5, 0.9],
  [1, 2, 0.9], [3, 0.1, 0.6], [2, 0.12, 0.5], [2, 0.1, 0.8], [1, 0.3, 0.8], [1, 1, 1], [1, 1, 1], [1, 0.3, 1],
  [2, 0.03, 0.8], [2, 0.03, 0.8], [2, 0.03, 0.8], [1, 0.3, 0.9], [1, 0.5, 1], [1, 2, 0.85],
];
const MAXV = 6;
const PICKUP_NOTE_S = 0.055;
// Kills in quick succession climb a quarter tone each, up to four semitones; closer than KILL_STEP_S (a bomb) is one step.
const KILL_CHAIN_S = 0.6;
const KILL_STEP_S = 0.04;
const KILL_CHAIN_MAX = 8;
/** Random value in 1 ± spread, so rapid repeats never sound identical. */
const jitter = (spread: number): number => 1 + (Math.random() * 2 - 1) * spread;
/** Shot sound per ship class (Pilger, Zealot, Bastion): playback rate and gain. */
const SHOT_RATE = [1.3, 1, 0.62];
// Large kills get a second layer per stage: metal clang (forge), hissing wreck, cracking rock, deep bell.
const BIG_KILL = [S.Clink, S.Shield, S.Impact, S.Telegraph];
const BIG_KILL_RATE = [0.55, 0.6, 0.45, 0.4];
const SHOT_GAIN = [0.8, 1, 1.35];
/** Continuous fire: full level for FIRE_HOLD_S, then it settles to FIRE_SETTLE of it. */
const FIRE_HOLD_S = 0.6;
const FIRE_SETTLE = 0.5;

// Voice layers: [playback rate, gain, delay s]. The choir is one recording, detuned and smeared.
const SOLO = [[1, 1, 0]] as const;
const CHOIR = [[1, 0.5, 0], [0.94, 0.4, 0.03], [1.06, 0.35, 0.05], [0.89, 0.3, 0.09]] as const;

/** Radio voice: band-limited (300 Hz to 3.2 kHz) and bit-crushed, so all recordings sound like one channel. */
function radioChain(ctx: AudioContext, out: AudioNode): GainNode {
  const hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), crush = ctx.createWaveShaper(), g = ctx.createGain();
  hp.type = 'highpass';
  hp.frequency.value = 300;
  lp.type = 'lowpass';
  lp.frequency.value = 3200;
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) curve[i] = Math.round(((i / (curve.length - 1)) * 2 - 1) * 12) / 12;
  crush.curve = curve;
  g.gain.value = 1.3;
  g.connect(hp).connect(crush).connect(lp).connect(out);
  return g;
}

/** Prozedurales Audio (WebAudio). Vor unlock() sind alle Methoden wirkungslos (Musikwunsch wird gemerkt). */
export class AudioEngine {
  volumes = { master: 0.8, music: 0.6, sfx: 0.8, shot: 0.6 };
  private ctx: AudioContext | null = null;
  private bufs: AudioBuffer[] = [];
  private master!: GainNode;
  private musicBus!: GainNode;
  private musicFilter!: BiquadFilterNode;
  private sfxBus!: GainNode;
  private seq!: Sequencer;
  private readonly ends = new Float64Array(LIM.length * MAXV);
  private readonly last = new Float64Array(LIM.length).fill(-1);
  private paused = false;
  private pendingMusic = 'none';
  private worldMusic = '';
  private fireSrc: AudioBufferSourceNode | null = null;
  private fireGain: GainNode | null = null;
  private fireFocus = false;
  private fireAt = 0;
  private focus = false;
  private pickupChain = 0;
  private lastPickup = -9;
  private killChain = 0;
  private lastKill = -9;
  private radioIn!: GainNode;
  private readonly voices = new Map<string, Promise<AudioBuffer | null>>();
  private readonly voiceSrc: AudioBufferSourceNode[] = [];
  private voiceGen = 0;

  constructor() {
    prerenderSfx();
  }

  unlock(): void {
    if (this.ctx) { void this.ctx.resume(); return; }
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = (this.ctx = new Ctor({ latencyHint: 'interactive' }));
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
    comp.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.connect(comp);
    this.sfxBus = ctx.createGain();
    this.sfxBus.connect(this.master);
    this.musicFilter = ctx.createBiquadFilter();
    this.musicFilter.frequency.value = 20000;
    this.musicFilter.connect(this.master);
    this.musicBus = ctx.createGain();
    this.musicBus.connect(this.musicFilter);
    // A very early first keypress must not finish the idle pre-render synchronously (long task); SFX stay silent until it is done.
    const ready = (): void => { if (synthStep()) this.bufs = synthSfx(ctx); else setTimeout(ready, 20); };
    ready();
    this.radioIn = radioChain(ctx, this.sfxBus);
    this.seq = new Sequencer(ctx, this.musicBus);
    setInterval(() => this.seq.tick(), 40);
    this.applyVolumes();
    void ctx.resume();
    this.seq.play(this.pendingMusic);
  }

  applyVolumes(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, v = this.volumes;
    this.master.gain.setTargetAtTime(v.master, t, 0.02);
    this.musicBus.gain.setTargetAtTime(v.music * (this.paused ? 0.6 : 1), t, 0.05);
    this.sfxBus.gain.setTargetAtTime(v.sfx, t, 0.02);
  }

  setPaused(p: boolean): void {
    this.paused = p;
    if (!this.ctx) return;
    this.musicFilter.frequency.setTargetAtTime(p ? 500 : 20000, this.ctx.currentTime, 0.08);
    this.applyVolumes();
    if (p) this.stopFire();
  }

  playMusic(id: string): void {
    this.pendingMusic = id;
    this.seq?.play(id);
  }

  ui(kind: 'move' | 'select' | 'back' | 'record'): void {
    this.play(kind === 'move' ? S.Move : kind === 'select' ? S.Select : kind === 'back' ? S.Back : S.Record);
  }

  /** Typewriter tick of a dialogue voice; `rate` gives each speaker its own pitch. */
  voice(rate: number): void {
    this.play(S.Move, 0.45, rate);
  }

  /**
   * Optional recorded line (URL) through the radio/bitcrusher filter; the Iron Choir is layered from detuned copies.
   * A missing or broken file stays silent, so only the text runs.
   */
  speak(url: string, choir: boolean): void {
    const ctx = this.ctx;
    this.stopVoice();
    if (!ctx) return;
    let p = this.voices.get(url);
    if (!p) {
      p = fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(url))))
        .then((b) => ctx.decodeAudioData(b))
        .catch(() => null);
      this.voices.set(url, p);
    }
    const gen = this.voiceGen;
    void p.then((buf) => {
      if (!buf || gen !== this.voiceGen) return;
      for (const [rate, gain, delay] of choir ? CHOIR : SOLO) {
        const s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = buf;
        s.playbackRate.value = rate;
        g.gain.value = gain;
        s.connect(g).connect(this.radioIn);
        s.start(ctx.currentTime + delay);
        this.voiceSrc.push(s);
      }
    });
  }

  stopVoice(): void {
    this.voiceGen++;
    for (const s of this.voiceSrc) s.stop();
    this.voiceSrc.length = 0;
  }

  private multStep = 1;

  /** New run: multiplier chimes start at ×1 again. Pauses and results keep the last in-game step. */
  resetRun(): void {
    this.multStep = 1;
  }

  handle(ev: EventQueue, w: World | null): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    for (let i = 0; i < ev.count; i++) {
      const a = ev.a[i];
      switch (ev.type[i]) {
        case Ev.PlayerShot: {
          // Per class: Pilger higher and lighter, Bastion deep and heavy.
          const c = w?.player.cls ?? 1;
          this.focus = a === 1;
          this.play(S.Shot, (this.focus ? 1.1 : 1) * SHOT_GAIN[c] * this.fireLevel(), (this.focus ? 0.8 : 1) * SHOT_RATE[c]);
          break;
        }
        case Ev.ShotImpact:
          if (a === 1) this.play(S.Impact, jitter(0.12), jitter(0.1));
          else this.play(S.Clink, jitter(0.1), jitter(0.04));
          break;
        case Ev.EnemyKilled: {
          const gap = ctx.currentTime - this.lastKill;
          if (gap >= KILL_STEP_S) {
            this.killChain = gap < KILL_CHAIN_S ? Math.min(this.killChain + 1, KILL_CHAIN_MAX) : 0;
            this.lastKill = ctx.currentTime;
          }
          this.play(a < 9 ? S.ExpS : a < 16 ? S.ExpM : S.ExpL, 1, 2 ** (this.killChain / 24));
          const st = w ? w.stageIndex & 3 : 0;
          if (a >= 16) this.play(BIG_KILL[st], 1.2, BIG_KILL_RATE[st]);
          break;
        }
        case Ev.BossKilled: this.play(S.BossDie); break;
        case Ev.BossPhase: this.play(S.BossPhase); break;
        case Ev.BossTimeout: this.play(S.Escape, 1.2, a === 1 ? 0.85 : 1.1); break; // deeper when the boss gets away
        case Ev.Graze: this.play(S.Graze, 1.2, 1 + a * 0.7 + Math.random() * 0.05); break; // pitch climbs with the graze bar
        case Ev.PointBlank: this.play(S.Select, 0.8, 1.9); break;
        case Ev.GrazePulse:
          this.play(S.Shield, 1.2, 1.5);
          this.play(S.Upgrade, 1, 1.7);
          break;
        case Ev.ItemPickup: {
          // A stream of items plays a rising run: one semitone per audible note, not per item.
          const t = ctx.currentTime;
          if (t - this.lastPickup < PICKUP_NOTE_S) break;
          this.pickupChain = t - this.lastPickup < 0.35 ? Math.min(this.pickupChain + 1, 18) : 0;
          this.lastPickup = t;
          this.play(S.Pickup, 1, 2 ** (this.pickupChain / 12));
          break;
        }
        case Ev.Bomb: this.play(S.Bomb); break;
        case Ev.PlayerHit: this.play(S.Hit); break;
        case Ev.PlayerDeath: this.play(S.Death); break;
        case Ev.ExtraLife: this.play(S.Extra); break;
        case Ev.Warning: this.play(S.Warning); break;
        case Ev.Telegraph: this.play(S.Telegraph); break;
        case Ev.BeamFire: this.play(S.Bomb, 0.5, 2.2); break;
        case Ev.EnemyFire: this.play(S.EnemyFire, 1, 1 + a * 0.12); break;
        case Ev.ShieldBreak: this.play(S.Shield); break;
        case Ev.ShieldDown: this.play(S.Shield, 0.7, 0.8); break;
        case Ev.Repair: this.play(a ? S.Upgrade : S.Pickup, 1, a ? 1.4 : 1); break;
        case Ev.Respawn: this.play(S.Respawn); break;
        case Ev.StageClear: this.play(S.Clear); break;
        case Ev.GameOver: this.play(S.GameOver); break;
        case Ev.Upgrade: this.play(S.Upgrade); break;
        case Ev.PhaseClean: this.play(S.Extra, 1, 1.25); break;
      }
    }
    // Audible multiplier steps: a rising chime each time the multiplier crosses a whole number.
    // Only update while a world exists so pause/results do not retrigger the chime on resume.
    if (w) {
      const step = Math.floor(w.scoring.mult);
      if (step > this.multStep) this.play(S.Select, 0.9, 2 ** ((step - 2) / 6));
      this.multStep = step;
    }
    const firing = w !== null && w.player.firing && !this.paused;
    if (!firing) this.stopFire();
    else if (!this.fireSrc || this.fireFocus !== this.focus) this.startFire(this.focus);
    if (w && w.music !== this.worldMusic) {
      this.worldMusic = w.music;
      this.playMusic(w.music || 'none');
    }
  }

  private play(id: number, gain = 1, rate = 1): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime, l = LIM[id], base = id * MAXV;
    if (now - this.last[id] < l[1]) return;
    let slot = -1;
    for (let k = 0; k < l[0]; k++) if (this.ends[base + k] <= now) { slot = k; break; }
    if (slot < 0) return;
    const buf = this.bufs[id];
    if (!buf) return;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf;
    src.playbackRate.value = rate;
    g.gain.value = gain * l[2];
    src.connect(g).connect(this.sfxBus);
    src.start();
    this.ends[base + slot] = now + buf.duration / rate;
    this.last[id] = now;
  }

  private startFire(focus: boolean): void {
    const ctx = this.ctx;
    if (!ctx || !this.bufs.length) return;
    this.stopFire();
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = this.bufs[focus ? S.FireF : S.Fire];
    src.loop = true;
    // Full bite when firing starts or switches mode, then it steps back behind hits and explosions.
    const full = (focus ? 0.45 : 0.4) * this.volumes.shot * 1.6, now = ctx.currentTime;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(full, now + 0.02);
    g.gain.setTargetAtTime(full * FIRE_SETTLE, now + FIRE_HOLD_S, 0.25);
    this.fireAt = now;
    src.connect(g).connect(this.sfxBus);
    src.start();
    this.fireSrc = src;
    this.fireGain = g;
    this.fireFocus = focus;
  }

  /** Shot volume factor for single shot sounds: same envelope as the loop. */
  private fireLevel(): number {
    const settled = this.fireSrc && this.ctx && this.ctx.currentTime - this.fireAt > FIRE_HOLD_S;
    return this.volumes.shot * 1.6 * (settled ? FIRE_SETTLE : 1);
  }

  private stopFire(): void {
    const src = this.fireSrc, g = this.fireGain, ctx = this.ctx;
    if (!src || !g || !ctx) return;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
    src.stop(ctx.currentTime + 0.1);
    this.fireSrc = null;
    this.fireGain = null;
  }

  /** Level transition: the new fittings click into place (kind 'latch') or the afterburner lights (kind 'ignite'). */
  transitBoost(kind: 'latch' | 'ignite' = 'ignite'): void {
    if (kind === 'ignite') this.play(S.Ignite);
    else {
      this.play(S.Clink, 1.3, 0.7);
      this.play(S.Impact, 1, 0.8);
    }
  }
}
