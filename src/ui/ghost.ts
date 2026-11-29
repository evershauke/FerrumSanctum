import { Recorder } from '../sim/replay';
import { TICK_HZ } from '../sim/tuning';
import type { World } from '../sim/world';
import { load, store } from './save';

/** One sample every EVERY sim ticks (15 per second). */
export const EVERY = 8;
/** shortcut: 30 minutes of samples; a longer run keeps the previous ghost. */
const CAP = (TICK_HZ * 60 * 30) / EVERY;
/** Stages of both loops. */
const SEGS = 8;
/** Positions are stored in 1/8 pixel. */
const SUB = 8;
/** A ghost from other sim rules or stage data is meaningless: it is tied to the replay version. */
const SIM_V: number = new Recorder(0).finish(0, 0, 1).v;

/** One stage of a run: ship level and flat samples x, y, score (x = -1 while the ship was gone). */
export interface GhostSeg {
  lv: number;
  d: number[];
}

export interface GhostData {
  v: number;
  score: number;
  cls: number;
  /** Index = stage + (loop - 1) * stage count. */
  segs: (GhostSeg | null)[];
}

const int = (v: unknown, min: number, max: number): boolean => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

export function isGhost(v: unknown): v is GhostData {
  if (!v || typeof v !== 'object') return false;
  const g = v as Partial<GhostData>;
  return g.v === SIM_V && int(g.score, 1, Number.MAX_SAFE_INTEGER) && int(g.cls, 0, 2)
    && Array.isArray(g.segs) && g.segs.length === SEGS
    && g.segs.every((s) => s === null || (!!s && int(s.lv, 0, 3) && Array.isArray(s.d) && s.d.length > 0
      && s.d.length % 3 === 0 && s.d.length <= CAP * 3 && s.d.every((n) => int(n, -1, 2 ** 31 - 1))));
}

/**
 * The own best run as positions and scores per stage, on the stage's clock. Records every campaign run
 * into preallocated buffers and answers where the stored best was at the same moment of the same stage.
 */
export class GhostTrack {
  best: GhostData | null;
  /** The stored run this run is compared with (fixed at the start, so a new best does not chase itself). */
  ref: GhostData | null = null;
  on = false;
  /** Result of `pose`. */
  x = 0;
  y = 0;
  private readonly buf = new Int32Array(CAP * 3);
  private readonly from = new Int32Array(SEGS);
  private readonly len = new Int32Array(SEGS);
  private readonly lv = new Uint8Array(SEGS);
  private n = 0;
  private full = false;
  private key = -1;
  private t0 = 0;

  constructor() {
    const g: unknown = load<{ g: unknown }>('ghost', { g: null }).g;
    this.best = isGhost(g) ? g : null;
  }

  start(on: boolean): void {
    this.on = on;
    this.ref = on ? this.best : null;
    this.n = 0;
    this.full = false;
    this.key = -1;
    this.len.fill(0);
  }

  /** Call after every live sim step. */
  step(w: World): void {
    if (!this.on) return;
    const key = Math.min(SEGS - 1, w.stageIndex + (w.loop - 1) * w.stages.length);
    if (key !== this.key) {
      this.key = key;
      this.t0 = w.tick;
      this.from[key] = this.n;
      this.len[key] = 0;
      this.lv[key] = Math.min(3, w.player.level);
    }
    if (Math.floor((w.tick - this.t0) / EVERY) < this.len[key]) return;
    if (this.n >= CAP) {
      this.full = true;
      return;
    }
    const o = this.n++ * 3;
    const p = w.player;
    this.buf[o] = p.dead ? -1 : Math.max(0, Math.round(p.x * SUB));
    this.buf[o + 1] = Math.max(0, Math.round(p.y * SUB));
    this.buf[o + 2] = w.scoring.score;
    this.len[key]++;
  }

  /** The stored run's stage the current run is in; null if that run never got there. */
  seg(): GhostSeg | null {
    return this.ref?.segs[this.key] ?? null;
  }

  /** Sets x/y to the ghost's place now; false if it is not on screen. */
  pose(w: World, alpha: number): boolean {
    const s = this.seg();
    if (!s) return false;
    const u = Math.max(0, w.tick - this.t0 - 1 + alpha) / EVERY;
    const i = Math.floor(u);
    const count = s.d.length / 3;
    if (i >= count) return false;
    const a = i * 3;
    if (s.d[a] < 0) return false;
    let b = Math.min(count - 1, i + 1) * 3;
    if (s.d[b] < 0) b = a;
    const k = u - i;
    this.x = (s.d[a] + (s.d[b] - s.d[a]) * k) / SUB;
    this.y = (s.d[a + 1] + (s.d[b + 1] - s.d[a + 1]) * k) / SUB;
    return true;
  }

  /** The ghost's score at this moment; once it is gone (or never got here) what it had at its end. */
  score(w: World): number {
    const s = this.seg();
    if (!s) return this.ref?.score ?? 0;
    const i = Math.min(s.d.length / 3 - 1, Math.floor((w.tick - this.t0) / EVERY));
    return s.d[i * 3 + 2];
  }

  /** Keeps this run as the new ghost if it beat the stored one. Call for full, uncontinued runs only. */
  offer(score: number, cls: number): void {
    if (!this.on || this.full || this.n === 0 || score <= (this.best?.score ?? 0)) return;
    const segs: (GhostSeg | null)[] = [];
    for (let k = 0; k < SEGS; k++) {
      const at = this.from[k] * 3;
      segs.push(this.len[k] ? { lv: this.lv[k], d: Array.from(this.buf.subarray(at, at + this.len[k] * 3)) } : null);
    }
    this.best = { v: SIM_V, score, cls, segs };
    store('ghost', { g: this.best });
  }
}
