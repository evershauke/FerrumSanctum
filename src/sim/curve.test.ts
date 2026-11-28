import { it } from 'vitest';
import { Bot } from './bot';
import { World } from './world';
// Difficulty curve probe (review criterion C4): VITE_CURVE=1 npx vitest run src/sim/curve.test.ts --silent=false
// Each stage alone, 6 seeds, bot with 15-tick reaction; a single seed is too noisy to judge one stage.
it.skipIf(!import.meta.env.VITE_CURVE)('difficulty curve', { timeout: 600_000 }, () => {
  for (let s = 0; s < 4; s++) {
    let m = 0, b = 0, g = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const w = new World(seed);
      const held = new Uint8Array(7), pressed = new Uint8Array(7);
      const bot = new Bot(15);
      w.startStage(s);
      for (let t = 0; t < 600 * 120 && w.state !== 'clear'; t++) {
        if (w.state === 'gameover') w.continueRun();
        bot.update(w, held, pressed);
        w.step({ held, pressed });
        w.events.clear();
      }
      m += w.scoring.stageMisses; b += w.scoring.stageBombs; g += w.scoring.stageGrazes;
    }
    console.log('STAT stage', s + 1, 'misses', (m / 6).toFixed(2), 'bombs', (b / 6).toFixed(2), 'grazes', (g / 6).toFixed(0));
  }
});
