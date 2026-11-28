import { Action, ACTION_COUNT } from '../core/input';
import type { UpgradeId } from './defs';
import type { World } from './world';

/** Run transitions that happen outside a tick, at tick index `at` (before that tick runs). */
export interface ReplayMark {
  at: number;
  kind: 'next' | 'loop';
  /** Chosen upgrade for 'next' ('' = none offered). */
  up: UpgradeId | '';
}

/** Bump `v` whenever sim rules or stage/enemy data change: old replays would desync. */
/** A whole run as seed + one input byte per tick (run-length encoded as [byte, count, ...]). */
export interface Replay {
  v: 4;
  seed: number;
  /** Ship class; missing in older replays (= 1, Inquisitor). */
  cls?: number;
  score: number;
  ticks: number;
  data: number[];
  marks: ReplayMark[];
}

const BOMB_PRESSED = 1 << ACTION_COUNT;

/** Records one byte per tick into a preallocated buffer (no allocations while playing). */
export class Recorder {
  readonly buf: Uint8Array;
  n = 0;
  marks: ReplayMark[] = [];

  constructor(maxTicks: number) {
    this.buf = new Uint8Array(maxTicks);
  }

  reset(): void {
    this.n = 0;
    this.marks = [];
  }

  /** False once the buffer is full (the run is then too long to keep). */
  get ok(): boolean {
    return this.n < this.buf.length;
  }

  push(held: Uint8Array, pressed: Uint8Array): void {
    if (this.n >= this.buf.length) return;
    let b = pressed[Action.Bomb] ? BOMB_PRESSED : 0;
    for (let a = 0; a < ACTION_COUNT; a++) if (held[a]) b |= 1 << a;
    this.buf[this.n++] = b;
  }

  mark(kind: ReplayMark['kind'], up: UpgradeId | '' = ''): void {
    this.marks.push({ at: this.n, kind, up });
  }

  finish(seed: number, score: number, cls: number): Replay {
    const data: number[] = [];
    for (let i = 0; i < this.n; ) {
      const b = this.buf[i];
      let k = 1;
      while (i + k < this.n && this.buf[i + k] === b) k++;
      data.push(b, k);
      i += k;
    }
    return { v: 4, seed, cls, score, ticks: this.n, data, marks: this.marks.slice() };
  }
}

/** Plays a replay back into `held`/`pressed`, applying stage transitions at their recorded ticks. */
export class ReplayPlayer {
  private pos = 0;
  private run = 0;
  private left = 0;
  private mark = 0;
  private readonly offer: UpgradeId[] = [];

  constructor(readonly r: Replay) {}

  get done(): boolean {
    return this.pos >= this.r.ticks;
  }

  /** Call once per tick before `world.step`. */
  next(w: World, held: Uint8Array, pressed: Uint8Array): void {
    const marks = this.r.marks;
    while (this.mark < marks.length && marks[this.mark].at <= this.pos) applyMark(w, marks[this.mark++], this.offer);
    if (this.left === 0) {
      this.left = this.r.data[this.run * 2 + 1] ?? 1;
      this.run++;
    }
    const b = this.r.data[(this.run - 1) * 2] ?? 0;
    this.left--;
    this.pos++;
    for (let a = 0; a < ACTION_COUNT; a++) held[a] = (b >> a) & 1;
    for (let a = 0; a < ACTION_COUNT; a++) pressed[a] = 0;
    pressed[Action.Bomb] = b & BOMB_PRESSED ? 1 : 0;
  }
}

/** The same world calls the UI makes between stages, in the same order (RNG use must match). */
export function applyMark(w: World, m: ReplayMark, offer: UpgradeId[]): void {
  if (m.kind === 'loop') {
    w.startLoop();
    return;
  }
  w.offerUpgrades(offer);
  if (m.up) w.chooseUpgrade(m.up);
  w.startStage(w.stageIndex + 1);
}

/** Loose shape check for data read back from storage. */
export function isReplay(v: unknown): v is Replay {
  const r = v as Replay;
  return !!r && r.v === 4 && typeof r.seed === 'number' && typeof r.ticks === 'number' && Array.isArray(r.data) && Array.isArray(r.marks);
}
