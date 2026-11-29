import { bulletKind } from './bullets';
import type { World } from './world';

// shortcut: synthetic emitters measure bullet throughput, not real pattern mixes; extend only if benchmarks need production-pattern coverage.
const RING = 14;
const EVERY_TICKS = 8;
export const MAX_STRESS_LEVEL = 16;

export function stressStep(w: World): void {
  for (let e = 0; e < w.stressLevel; e++) {
    if ((w.tick + e * 3) % EVERY_TICKS !== 0) continue;
    const ex = 290 + (e % 3) * 35;
    const ey = 28 + ((e * 53) % 160);
    const speed = 45 + (e % 4) * 15;
    const kind = bulletKind(e % 3, (e >> 1) % 3);
    const base = w.tick * 0.011 * (e % 2 ? 1 : -1) + e;
    for (let k = 0; k < RING; k++) {
      const a = base + (k * Math.PI * 2) / RING;
      w.spawnEnemyBullet(ex, ey, Math.cos(a) * speed, Math.sin(a) * speed, kind);
    }
  }
}
