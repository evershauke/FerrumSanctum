import { it } from 'vitest';
import { Action, type Input } from '../core/input';
import { World } from './world';
import { BULLET_SIZES } from './bullets';
import { BULLET_HIT_FACTOR } from './tuning';
const HIT_R = (k: number) => BULLET_SIZES[(k / 3) | 0] * BULLET_HIT_FACTOR;
import { DT, PLAYER_FOCUS_SPEED } from './tuning';
// Fairness/difficulty probe: VITE_DODGE=<reaction ticks, e.g. 15> npx vitest run src/sim/dodge.test.ts --silent=false
// A vulnerable bot (focus speed only) picks the move with the most clearance in a short linear lookahead.
const REACT = Number(import.meta.env.VITE_DODGE);
const DIRS = [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
it.skipIf(!REACT)('dodge', { timeout: 600_000 }, () => {
  const w = new World(11);
  const input = { held: new Uint8Array(7), pressed: new Uint8Array(7) } as unknown as Input;
  const offer: string[] = [];
  let conts = 0;
  for (let s = 0; s < 4; s++) {
    if (s === 0) w.startStage(0); else { w.offerUpgrades(offer as never); w.chooseUpgrade(offer[0] as never); w.startStage(s); }
    let dir = 0;
    for (let t = 0; t < 600 * 120 && w.state !== 'clear'; t++) {
      if (w.state === 'gameover') { w.continueRun(); conts++; }
      const p = w.player, b = w.enemyBullets;
      if (t % REACT === 0) {
        let ty = 108, best = 1e9;
        for (const e of w.enemies) if (e.active && e.onScreen >= 0 && e.x > p.x && e.x - p.x < best) { best = e.x - p.x; ty = e.y; }
        let bestScore = -1e9, worst = 0;
        for (let d = 0; d < 9; d++) {
          const [dx, dy] = DIRS[d]; const n = dx && dy ? Math.SQRT1_2 : 1;
          let clear = 30;
          for (let k = 2; k <= 24; k += 2) {
            const qx = Math.min(376, Math.max(8, p.x + dx * n * PLAYER_FOCUS_SPEED * DT * k));
            const qy = Math.min(208, Math.max(8, p.y + dy * n * PLAYER_FOCUS_SPEED * DT * k));
            for (let i = 0; i < b.count; i++) {
              const ex = b.x[i] + b.vx[i] * DT * k - qx, ey = b.y[i] + b.vy[i] * DT * k - qy;
              const c = Math.sqrt(ex * ex + ey * ey) - HIT_R(b.kind[i]);
              if (c < clear) clear = c;
            }
            for (const e of w.enemies) if (e.active) { const c = Math.hypot(e.x - qx, e.y - qy) - e.def.radius; if (c < clear) clear = c; }
          }
          const qy = p.y + dy * 10, qx = p.x + dx * 10;
          const sc = Math.min(clear, 12) * 10 - Math.abs(qy - ty) * 0.5 - Math.abs(qx - 70) * 0.3;
          if (sc > bestScore) { bestScore = sc; dir = d; worst = clear; }
        }
        input.held[Action.Bomb] = worst < 1 && p.bombs > 0 && !p.dead ? 1 : 0;
      }
      const [dx, dy] = DIRS[dir];
      input.held[Action.Right] = +(dx > 0); input.held[Action.Left] = +(dx < 0);
      input.held[Action.Down] = +(dy > 0); input.held[Action.Up] = +(dy < 0);
      input.held[Action.Fire] = 1; input.held[Action.Focus] = 1;
      input.pressed[Action.Bomb] = input.held[Action.Bomb];
      w.step(input); w.events.clear();
    }
    console.log("stage", s + 1, w.state, "misses", w.scoring.stageMisses, "bombs", w.scoring.stageBombs, 'score', w.scoring.score, 'lives', w.player.lives, 'continues', conts);
  }
});
