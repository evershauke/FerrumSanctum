import { describe, expect, it } from 'vitest';
import { MOMENTS } from '../data/moments';
import { SHIP_CLASSES } from '../data/ships';
import { STAGES } from '../data/stages';
import { HAZARD_LIVE, hazardAt, hazardDistance, hazardRect } from './moments';
import { PLAYER_MARGIN_X, PLAYER_MARGIN_Y, H, TICK_HZ, W } from './tuning';
import { World } from './world';

const CELL = 3;
const STEP_TICKS = 4; // 90 px/s: below the slowest focus speed, so there is room for human reaction
const NX = Math.floor((W - 2 * PLAYER_MARGIN_X) / CELL) + 1;
const NY = Math.floor((H - 2 * PLAYER_MARGIN_Y) / CELL) + 1;

describe('stage moments', () => {
  it('every stage references known moments, at most one each', () => {
    for (const s of STAGES) {
      const ids = s.events.flatMap((e) => ('moment' in e ? [e.moment] : []));
      expect(ids.length).toBeLessThanOrEqual(1);
      for (const id of ids) expect(MOMENTS[id]).toBeDefined();
    }
  });

  it('are checked slower than every ship', () => {
    for (const c of SHIP_CLASSES) expect((CELL * TICK_HZ) / STEP_TICKS).toBeLessThan(c.focusSpeed);
  });

  for (const m of Object.values(MOMENTS)) {
    // Backward search: a cell wins if it is free now and itself or a neighbour (no diagonals) wins one step later.
    it(`${m.id}: from every position there is a way through`, { timeout: 60_000 }, () => {
      let next = new Uint8Array(NX * NY).fill(1);
      let cur = new Uint8Array(NX * NY);
      const rects: number[] = [];
      let lethalSteps = 0;
      for (let tick = Math.ceil((m.length * TICK_HZ) / STEP_TICKS) * STEP_TICKS; tick >= 0; tick -= STEP_TICKS) {
        // Lethal rects at any tick of this step, grown by a 1 px margin.
        rects.length = 0;
        for (let t = tick; t < tick + STEP_TICKS; t++) {
          for (const p of m.parts) {
            if (hazardAt(p, t / TICK_HZ) === HAZARD_LIVE) rects.push(hazardRect.x - 1, hazardRect.y - 1, hazardRect.x + hazardRect.w + 1, hazardRect.y + hazardRect.h + 1);
          }
        }
        if (rects.length) lethalSteps++;
        for (let gy = 0; gy < NY; gy++) {
          for (let gx = 0; gx < NX; gx++) {
            const i = gy * NX + gx;
            let ok = next[i] || (gx > 0 && next[i - 1]) || (gx < NX - 1 && next[i + 1]) || (gy > 0 && next[i - NX]) || (gy < NY - 1 && next[i + NX]);
            const x = PLAYER_MARGIN_X + gx * CELL;
            const y = PLAYER_MARGIN_Y + gy * CELL;
            for (let r = 0; ok && r < rects.length; r += 4) if (x > rects[r] && y > rects[r + 1] && x < rects[r + 2] && y < rects[r + 3]) ok = 0;
            cur[i] = ok ? 1 : 0;
          }
        }
        [next, cur] = [cur, next];
      }
      expect(lethalSteps).toBeGreaterThan(100);
      expect(next.reduce((n, v) => n + (v ? 0 : 1), 0)).toBe(0);
    });

    it(`${m.id}: marked before anything turns lethal, over before its end`, () => {
      expect(Math.min(...m.parts.map((p) => p.at + p.warn))).toBeGreaterThanOrEqual(1.4);
      expect(m.parts.some((p) => p.warn > 0 && p.at === 0)).toBe(true);
      for (const p of m.parts) expect(p.at + p.warn + p.keys[p.keys.length - 1][0]).toBeLessThanOrEqual(m.length);
    });
  }

  it('stops the stage clock, hurts on touch and ends on its own', () => {
    const w = new World(1);
    w.startStage(0, 73);
    const input = { held: new Uint8Array(8), pressed: new Uint8Array(8) };
    for (let i = 0; i < 5 * TICK_HZ && !w.moment; i++) w.step(input);
    expect(w.moment).not.toBeNull();
    const clock = w.stage!.tick;
    for (let i = 0; i < 4 * TICK_HZ; i++) w.step(input);
    expect(w.stage!.tick).toBe(clock);
    // Park the ship at the top edge: the first girder has to hit it.
    const hits = w.totalHits;
    for (let i = 0; i < 12 * TICK_HZ && w.totalHits === hits; i++) {
      w.enemyBullets.clear();
      w.player.x = 100;
      w.player.y = 8;
      w.step(input);
    }
    expect(w.totalHits).toBe(hits + 1);
    for (let i = 0; i < 30 * TICK_HZ && w.moment; i++) w.step(input);
    expect(w.moment).toBeNull();
    expect(hazardDistance(w, 100, 8)).toBeGreaterThan(1000);
  });
});
