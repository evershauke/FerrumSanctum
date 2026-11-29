import { isHeir, type Heir } from '../sim/heir';
import { H, HEIR_EVERY, HEIR_MAX_SAMPLES, W } from '../sim/tuning';
import type { World } from '../sim/world';
import { load, store } from './save';

/** A fight shorter than this (10 s) is no path worth keeping. */
const MIN_SAMPLES = 150;

/** Used by `?heir` when no victory is stored: a slow figure, so the fight can be looked at. */
export const SAMPLE_HEIR: Heir = {
  cls: 1,
  lv: 3,
  d: Array.from({ length: 450 }, (_, i) => [Math.round(80 + 60 * Math.sin(i / 23)), Math.round(108 + 70 * Math.sin(i / 37))]).flat(),
};

/** Remembers how the winner flew against the Pontifex; the stored path is the next run's predecessor. */
export class HeirTrack {
  best: Heir | null;
  private readonly buf = new Int16Array(HEIR_MAX_SAMPLES * 2);
  private n = 0;

  constructor() {
    const h: unknown = load<{ h: unknown }>('heir', { h: null }).h;
    this.best = isHeir(h) ? h : null;
  }

  reset(): void {
    this.n = 0;
  }

  /** Call after every live sim step. */
  step(w: World): void {
    const e = w.boss;
    if (!e || e.def.id !== 'pontifex') return;
    if (e.age <= 1) this.n = 0; // a new fight (second loop, or again after it fled)
    if (w.tick % HEIR_EVERY !== 0 || w.player.dead || this.n >= HEIR_MAX_SAMPLES) return;
    const o = this.n++ * 2;
    this.buf[o] = Math.max(0, Math.min(W, Math.round(w.player.x)));
    this.buf[o + 1] = Math.max(0, Math.min(H, Math.round(w.player.y)));
  }

  /** Call on victory. */
  offer(cls: number, level: number): void {
    if (this.n < MIN_SAMPLES) return;
    this.best = { cls, lv: Math.max(0, Math.min(3, level)), d: Array.from(this.buf.subarray(0, this.n * 2)) };
    store('heir', { h: this.best });
  }
}
