import { Action, ACTION_COUNT } from '../core/input';
import { PACKAGES } from '../data/upgrades';
import type { PackageId } from './defs';
import { isHeir, type Heir } from './heir';
import { TICK_HZ } from './tuning';
import type { World } from './world';

/** Run transitions that happen outside a tick, at tick index `at` (before that tick runs). */
export interface ReplayMark {
  at: number;
  kind: 'next' | 'loop';
  /** Chosen package for 'next' ('' = none offered). */
  up: PackageId | '';
}

/** Bump `v` whenever sim rules or stage/enemy data change: old replays would desync. */
/** A whole run as seed + one input byte per tick (run-length encoded as [byte, count, ...]). */
export interface Replay {
  v: 18;
  /** Predecessor the run had to face (sim input); missing = none. */
  heir?: Heir;
  seed: number;
  /** Ship class; missing in older replays (= 1, Zealot). */
  cls?: number;
  /** Vows of the run (bit mask); missing = none. */
  vows?: number;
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

  mark(kind: ReplayMark['kind'], up: PackageId | '' = ''): void {
    this.marks.push({ at: this.n, kind, up });
  }

  finish(seed: number, score: number, cls: number, vows = 0, heir: Heir | null = null): Replay {
    const data: number[] = [];
    for (let i = 0; i < this.n; ) {
      const b = this.buf[i];
      let k = 1;
      while (i + k < this.n && this.buf[i + k] === b) k++;
      data.push(b, k);
      i += k;
    }
    return { v: 18, heir: heir ?? undefined, seed, cls, vows, score, ticks: this.n, data, marks: this.marks.slice() };
  }
}

/** Plays a replay back into `held`/`pressed`, applying stage transitions at their recorded ticks. */
export class ReplayPlayer {
  private pos = 0;
  private run = 0;
  private left = 0;
  private mark = 0;
  private readonly offer: PackageId[] = [];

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
export function applyMark(w: World, m: ReplayMark, offer: PackageId[]): void {
  if (m.kind === 'loop') {
    w.startLoop();
    return;
  }
  w.offerUpgrades(offer);
  if (m.up) w.chooseUpgrade(m.up);
  w.startStage(w.stageIndex + 1);
}

/** Longest run the recorder can hold (one hour at 120 Hz). */
const MAX_REPLAY_TICKS = TICK_HZ * 60 * 60;
const PACKAGE_IDS = new Set(PACKAGES.map((k) => k.id));

/** Strict shape check for data read back from storage. */
export function isReplay(v: unknown): v is Replay {
  if (!v || typeof v !== 'object') return false;
  const r = v as Partial<Replay>;
  if (r.v !== 18) return false;
  if (r.heir !== undefined && !isHeir(r.heir)) return false;
  if (typeof r.seed !== 'number' || !Number.isSafeInteger(r.seed) || r.seed < 0) return false;
  if (typeof r.ticks !== 'number' || !Number.isSafeInteger(r.ticks) || r.ticks <= 0 || r.ticks > MAX_REPLAY_TICKS) return false;
  if (typeof r.score !== 'number' || !Number.isSafeInteger(r.score) || r.score < 0) return false;
  if (r.cls !== undefined && r.cls !== 0 && r.cls !== 1 && r.cls !== 2) return false;
  if (r.vows !== undefined && !(Number.isInteger(r.vows) && r.vows >= 0 && r.vows <= 7)) return false;
  if (!Array.isArray(r.data) || r.data.length === 0 || r.data.length % 2 !== 0 || r.data.length > MAX_REPLAY_TICKS * 2) return false;
  let total = 0;
  for (let i = 0; i < r.data.length; i += 2) {
    const byte = r.data[i], count = r.data[i + 1];
    if (!Number.isInteger(byte) || byte < 0 || byte > 255) return false;
    if (!Number.isInteger(count) || count <= 0) return false;
    total += count;
  }
  if (total !== r.ticks) return false;
  if (!Array.isArray(r.marks) || r.marks.length > 64) return false;
  let lastMark = 0;
  for (const m of r.marks) {
    if (!m || typeof m !== 'object') return false;
    if (!Number.isInteger(m.at) || m.at < lastMark || m.at > r.ticks) return false;
    lastMark = m.at;
    if (m.kind !== 'next' && m.kind !== 'loop') return false;
    if (m.up !== '' && !PACKAGE_IDS.has(m.up)) return false;
  }
  return true;
}
