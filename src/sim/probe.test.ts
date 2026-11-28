import { it } from 'vitest';
import { Action, type Input } from '../core/input';
import { World } from './world';
// Balancing probe: VITE_PROBE=<stage index> npx vitest run src/sim/probe.test.ts --silent=false
// Plays a stage with an invulnerable firing bot and prints a timeline (bullets, score, boss phases).
const stage = import.meta.env.VITE_PROBE;
it.skipIf(stage === undefined)('probe', () => {
  const w = new World(3); w.startStage(Number(stage));
  const input = { held: new Uint8Array(7), pressed: new Uint8Array(7) } as unknown as Input;
  input.held[Action.Fire] = 1; input.held[Action.Focus] = 1;
  let maxB = 0, t = 0, bossT = 0;
  for (; t < 600 * 120 && w.state === 'play'; t++) {
    w.player.invuln = 10;
    let ty = 108, best = 1e9;
    for (const e of w.enemies) if (e.active && e.onScreen >= 0 && e.x > w.player.x && e.x - w.player.x < best) { best = e.x - w.player.x; ty = e.y; }
    input.held[Action.Up] = w.player.y > ty + 2 ? 1 : 0; input.held[Action.Down] = w.player.y < ty - 2 ? 1 : 0;
    w.step(input); w.events.clear();
    if (w.boss) bossT++;
    maxB = Math.max(maxB, w.enemyBullets.count);
    if (t % 1200 === 0) console.log((t/120).toFixed(0), 'stage', w.stage!.seconds.toFixed(1), 'bullets', w.enemyBullets.count, 'score', w.scoring.score, 'mult', w.scoring.mult.toFixed(2), w.boss ? `boss ${w.boss.def.id} ph${w.boss.phase} hp${w.boss.hp.toFixed(0)}` : '');
  }
  console.log('end', t / 120, w.state, w.result, 'maxBullets', maxB, 'bossSeconds', bossT / 120, 'kills', w.scoring.kills);
});
