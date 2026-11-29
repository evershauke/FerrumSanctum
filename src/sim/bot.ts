import { Action } from '../core/input';
import { rayDistance } from './beams';
import { HIT_R } from './bullets';
import { segmentDistance } from './enemies';
import { DT, TETHER_ARM_TICKS, TETHER_HALF } from './tuning';
import { SHIP_CLASSES } from '../data/ships';
import type { World } from './world';

/* Lookahead in ticks (0.6 s): short enough to stay human, long enough to reach the gap of a wall. */
const H = 72;
const DX = [0, 1, -1, 0, 0, 1, 1, -1, -1];
const DY = [0, 0, 0, 1, -1, 1, -1, 1, -1];

/**
 * Autopilot for the title-screen demo and the fairness probe: every `react` ticks it picks the
 * direction with the most clearance in a short linear lookahead, at focus speed, always firing.
 */
export class Bot {
  private dir = 0;
  private t = 0;

  constructor(private readonly react: number) {}

  update(w: World, held: Uint8Array, pressed: Uint8Array): void {
    const p = w.player;
    const b = w.enemyBullets;
    if (this.t++ % this.react === 0) {
      let ty = 108;
      let best = 1e9;
      for (const e of w.enemies) if (e.active && e.onScreen >= 0 && e.x > p.x && e.x - p.x < best) { best = e.x - p.x; ty = e.y; }
      const v = SHIP_CLASSES[p.cls].focusSpeed;
      let bestScore = -1e9;
      let worst = 0;
      for (let d = 0; d < 9; d++) {
        const n = DX[d] && DY[d] ? Math.SQRT1_2 : 1;
        let clear = 30;
        for (let k = 3; k <= H; k += 3) {
          const qx = Math.min(376, Math.max(8, p.x + DX[d] * n * v * DT * k));
          const qy = Math.min(208, Math.max(8, p.y + DY[d] * n * v * DT * k));
          for (let i = 0; i < b.count; i++) {
            const ex = b.x[i] + b.vx[i] * DT * k - qx;
            const ey = b.y[i] + b.vy[i] * DT * k - qy;
            const c = Math.sqrt(ex * ex + ey * ey) - HIT_R[b.kind[i]];
            if (c < clear) clear = c;
          }
          for (const m of w.beams) {
            if (!m.active || k < m.warn || k >= m.warn + m.live) continue;
            const c = rayDistance(qx, qy, m.x, m.y, m.angle + m.turn * DT * (k - m.warn)) - m.half;
            if (c < clear) clear = c;
          }
          for (const e of w.enemies) {
            if (!e.active) continue;
            const ex = e.x + (e.x - e.px) * k - qx;
            const ey = e.y + (e.y - e.py) * k - qy;
            const c = Math.sqrt(ex * ex + ey * ey) - e.def.radius;
            if (c < clear) clear = c;
            const o = e.mate;
            if (o && e.tether > 0 && e.tether + k >= TETHER_ARM_TICKS) {
              const t = segmentDistance(qx, qy, e.x + (e.x - e.px) * k, e.y + (e.y - e.py) * k, o.x + (o.x - o.px) * k, o.y + (o.y - o.py) * k) - TETHER_HALF;
              if (t < clear) clear = t;
            }
          }
        }
        const sc = Math.min(clear, 12) * 10 - Math.abs(p.y + DY[d] * 10 - ty) * 0.5 - Math.abs(p.x + DX[d] * 10 - 70) * 0.3;
        if (sc > bestScore) {
          bestScore = sc;
          this.dir = d;
          worst = clear;
        }
      }
      held[Action.Bomb] = worst < 1 && p.bombs > 0 && !p.dead ? 1 : 0;
    } else held[Action.Bomb] = 0;
    pressed[Action.Bomb] = held[Action.Bomb];
    held[Action.Right] = +(DX[this.dir] > 0);
    held[Action.Left] = +(DX[this.dir] < 0);
    held[Action.Down] = +(DY[this.dir] > 0);
    held[Action.Up] = +(DY[this.dir] < 0);
    held[Action.Fire] = 1;
    held[Action.Focus] = 1;
  }
}
