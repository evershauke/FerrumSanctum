import { ENEMIES } from '../data/enemies';
import type { World } from '../sim/world';

/** Seconds of run-up before the death when it did not happen in a boss fight. */
const LEAD_S = 10;
/** Practice starts a little before a boss, as the practice menu does. */
const BOSS_LEAD_S = 4;

/**
 * Where practice has to start to retry the spot a campaign run ended at.
 * `boss` counts the stage's bosses (1 = mid, 2 = end) and is 0 outside a boss fight.
 */
export function retrySpot(w: World): { startS: number; boss: number; phase: number } {
  const s = w.stage?.seconds ?? 0;
  let boss = 0;
  let bossT = -1;
  for (const ev of w.stages[w.stageIndex].events) {
    if (!('boss' in ev) || ev.t > s) continue;
    boss++;
    bossT = Math.max(bossT, ev.t);
  }
  if (boss > 0 && w.boss?.def.boss) {
    // The predecessor is practised as the phase after the Pontifex's last one.
    const phase = w.boss.def.id === 'heir' ? ENEMIES.pontifex.boss!.phases.length : w.boss.phase;
    return { startS: Math.max(0, bossT - BOSS_LEAD_S), boss, phase };
  }
  // A beaten boss must not come back: never start before it.
  return { startS: Math.max(0, bossT < 0 ? 0 : bossT + 0.1, Math.floor(s) - LEAD_S), boss: 0, phase: 0 };
}
