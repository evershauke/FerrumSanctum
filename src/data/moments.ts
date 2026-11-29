import type { HazardDef, MomentDef } from '../sim/defs';

// Stage moments: one per stage, each with a gap that is always reachable (checked by sim/moments.test.ts for
// every start position at less than the slowest ship's focus speed). Screen is 384×216.

const W = 384;
const H = 216;

/**
 * A structure scrolling in from the right that leaves only one lane. `lane` = [centre y, height] every `step`
 * columns, interpolated between them. The first columns are marked during `lead`.
 */
function corridor(lead: number, speed: number, cw: number, step: number, lane: readonly (readonly [number, number])[]): HazardDef[] {
  const parts: HazardDef[] = [];
  const n = (lane.length - 1) * step + 1;
  for (let i = 0; i < n; i++) {
    const j = Math.min(lane.length - 2, Math.floor(i / step));
    const f = (i - j * step) / step;
    const mid = lane[j][0] + (lane[j + 1][0] - lane[j][0]) * f;
    const gap = lane[j][1] + (lane[j + 1][1] - lane[j][1]) * f;
    const x = W + i * cw;
    const dur = (x + cw) / speed;
    for (const [y, h] of [[-8, mid - gap / 2 + 8], [mid + gap / 2, H + 8 - mid - gap / 2]]) {
      parts.push({ at: i === 0 ? 0 : lead, warn: i === 0 ? lead : 0, keys: [[0, x, y, cw, h], [dur, -cw, y, cw, h]] });
    }
  }
  return parts;
}

const list: MomentDef[] = [
  // Stage 1: a foundry tips across the orbit; the only way through is a slanted lane between the girders.
  {
    id: 'foundry', look: 'foundry', banner: 'moment.s1', length: 17.6,
    parts: corridor(2.6, 76, 24, 5, [[108, 100], [62, 66], [70, 60], [158, 58], [150, 60], [96, 64], [108, 96]]),
  },
];

export const MOMENTS: Record<string, MomentDef> = Object.fromEntries(list.map((m) => [m.id, m]));
