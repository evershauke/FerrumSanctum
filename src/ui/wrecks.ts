/**
 * "The iron remembers": where earlier runs lost a life, that run's wreck drifts by in the same stage at that time.
 * Presentation only; the sim never sees it, so replays and scores are unaffected.
 */
export interface Wreck {
  /** Stage index (campaign). */
  s: number;
  /** Stage clock at the death, seconds. */
  t: number;
  y: number;
  /** Ship class and upgrade level of the lost ship. */
  c: number;
  l: number;
}

export const WRECKS_PER_STAGE = 3;
const STAGE_COUNT = 4;
/** Deaths closer than this in one stage leave one wreck (the newest). */
const MERGE_S = 8;
/** A wreck appears this long before the death time, so it is mid-screen about when it happened. */
export const WRECK_LEAD_S = 6;

const num = (v: unknown, max: number): v is number => typeof v === 'number' && v >= 0 && v <= max;
const int = (v: unknown, max: number): v is number => num(v, max) && Number.isInteger(v);

/** Adds the newest wreck: replaces close ones and drops the oldest of its stage beyond the cap. */
export function addWreck(list: readonly Wreck[], w: Wreck): Wreck[] {
  const out = list.filter((o) => o.s !== w.s || Math.abs(o.t - w.t) >= MERGE_S);
  out.push(w);
  let extra = out.filter((o) => o.s === w.s).length - WRECKS_PER_STAGE;
  return out.filter((o) => o.s !== w.s || extra-- <= 0);
}

/** Validates stored data; the result obeys the same caps as `addWreck`. */
export function cleanWrecks(v: unknown): Wreck[] {
  let out: Wreck[] = [];
  if (!Array.isArray(v)) return out;
  for (const e of v.slice(-64) as Partial<Wreck>[]) {
    if (e && int(e.s, STAGE_COUNT - 1) && num(e.t, 3600) && num(e.y, 216) && int(e.c, 2) && int(e.l, 3)) {
      out = addWreck(out, { s: e.s, t: e.t, y: e.y, c: e.c, l: e.l });
    }
  }
  return out;
}

/** Hands out this run's wrecks as the stage clock reaches them. */
export class WreckTrail {
  private all: readonly Wreck[] = [];
  private pending: Wreck[] = [];
  private stage: object | null = null;

  /** `list` is the snapshot at run start: deaths of this run only show up in later runs. */
  reset(list: readonly Wreck[]): void {
    this.all = list.slice();
    this.pending = [];
    this.stage = null;
  }

  /** Per frame; `stage` identifies the running timeline (allocates only when it changes). */
  due(stage: { readonly seconds: number }, index: number): Wreck | null {
    if (this.stage !== stage) {
      this.stage = stage;
      const from = stage.seconds - 0.5; // debug jumps skip what already passed
      this.pending = this.all.filter((w) => w.s === index && w.t >= from).sort((a, b) => a.t - b.t);
    }
    if (!this.pending.length || stage.seconds < this.pending[0].t - WRECK_LEAD_S) return null;
    return this.pending.shift() ?? null;
  }
}
