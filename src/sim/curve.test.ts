import { it } from 'vitest';
import { Bot } from './bot';
import { World } from './world';
// Difficulty curve probe (review criterion C4): VITE_CURVE=1 npx vitest run src/sim/curve.test.ts --silent=false
// VITE_CLS=<0|1|2> picks the ship class (default 1, Zealot), VITE_STAGE=<1-4> runs one stage only. Each stage alone, 24 seeds, bot with 15-tick reaction; a single seed is too noisy to judge one stage.
const SEEDS = 24;
it.skipIf(!import.meta.env.VITE_CURVE)('difficulty curve', { timeout: 600_000 }, () => {
  for (let s = 0; s < 4; s++) {
    if (import.meta.env.VITE_STAGE && Number(import.meta.env.VITE_STAGE) !== s + 1) continue;
    let m = 0, b = 0, g = 0, secs = 0;
    const at: Array<number | string> = []; // second of each miss and bomb (B = boss, p = phase from 1), to find the spikes
    for (let seed = 1; seed <= SEEDS; seed++) {
      const w = new World(seed);
      const held = new Uint8Array(7), pressed = new Uint8Array(7);
      const bot = new Bot(Number(import.meta.env.VITE_LAG ?? 15));
      w.player.setClass(Number(import.meta.env.VITE_CLS ?? 1));
      w.startStage(s);
      for (let t = 0; t < 600 * 120 && w.state !== 'clear'; t++) {
        if (w.state === 'gameover') w.continueRun();
        bot.update(w, held, pressed);
        const mb = w.scoring.stageMisses + w.scoring.stageBombs;
        w.step({ held, pressed });
        w.events.clear();
        if (w.boss) secs += 1 / 120;
        if (w.scoring.stageMisses + w.scoring.stageBombs > mb) at.push(w.boss ? 'B' + Math.round(w.stage!.seconds) + 'p' + (w.boss.phase + 1) : Math.round(w.stage!.seconds));
      }
      m += w.scoring.stageMisses; b += w.scoring.stageBombs; g += w.scoring.stageGrazes;
    }
    console.log('STAT stage', s + 1, 'misses', (m / SEEDS).toFixed(2), 'bombs', (b / SEEDS).toFixed(2), 'grazes', (g / SEEDS).toFixed(0), 'bossSecs', (secs / SEEDS).toFixed(0));
    console.log('  at s', at.join(' '));
  }
});
