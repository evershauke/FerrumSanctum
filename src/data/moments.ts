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

/**
 * Salvos over a grid of cells: all cells except the free one are marked for `warn` seconds, then strike for `live`.
 * The free cell of each salvo is given; the first salvo gets a longer warning (the ship may be anywhere).
 */
function salvos(cols: number, rows: number, free: readonly number[], first: number, warn: number, live: number): HazardDef[] {
  const parts: HazardDef[] = [];
  const cw = W / cols;
  const ch = H / rows;
  let at = 0;
  free.forEach((safe, i) => {
    const lead = i === 0 ? first : warn;
    let strike = true;
    for (let c = 0; c < cols * rows; c++) {
      if (c === safe) continue;
      // Cells at the screen border reach past it, so there is no sliver left at the edge.
      const col = c % cols;
      const row = Math.floor(c / cols);
      const x = col * cw - (col === 0 ? 8 : 0);
      const y = row * ch - (row === 0 ? 8 : 0);
      const w = cw + (col === 0 ? 8 : 0) + (col === cols - 1 ? 8 : 0);
      const h = ch + (row === 0 ? 8 : 0) + (row === rows - 1 ? 8 : 0);
      parts.push({ at, warn: lead, strike, keys: [[0, x, y, w, h], [live, x, y, w, h]] });
      strike = false;
    }
    at += lead + live;
  });
  return parts;
}

const list: MomentDef[] = [
  // Stage 1: a foundry tips across the orbit; the only way through is a slanted lane between the girders.
  {
    id: 'foundry', look: 'foundry', banner: 'moment.s1', length: 17.6,
    parts: corridor(2.6, 76, 24, 5, [[108, 100], [62, 66], [70, 60], [158, 58], [150, 60], [96, 64], [108, 96]]),
  },
  // Stage 2: the flagship's broadside rakes the debris field; six lanes, one stays free and wanders.
  {
    id: 'broadside', look: 'broadside', banner: 'moment.s2', length: 17,
    parts: salvos(1, 6, [2, 4, 3, 1, 0, 2], 2.8, 1.5, 0.7),
  },
  // Stage 3: the way into the fortress closes in and winds.
  {
    id: 'tunnel', look: 'tunnel', banner: 'moment.s3', length: 22.4,
    parts: corridor(2.6, 70, 24, 4, [[108, 180], [108, 132], [80, 92], [86, 70], [128, 60], [138, 54], [98, 52], [94, 52], [124, 80], [108, 150]]),
  },
  // Stage 4: the Vigil opens its eyes; whatever it looks at burns, one sixth of the sky stays in its blind spot.
  {
    id: 'vigil', look: 'vigil', banner: 'moment.s4', length: 18.8,
    parts: salvos(3, 2, [1, 0, 3, 4, 5, 2], 3.4, 1.8, 0.8),
  },
];

export const MOMENTS: Record<string, MomentDef> = Object.fromEntries(list.map((m) => [m.id, m]));
