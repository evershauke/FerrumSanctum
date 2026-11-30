import { it } from 'vitest';
import { Bot } from './bot';
import type { PackageId } from './defs';
import { World } from './world';
// Fairness/difficulty probe: VITE_DODGE=<reaction ticks, e.g. 15> npx vitest run src/sim/dodge.test.ts --silent=false
// A vulnerable bot (focus speed only) picks the move with the most clearance in a short linear lookahead.
const REACT = Number(import.meta.env.VITE_DODGE);
it.skipIf(!REACT)('dodge', { timeout: 600_000 }, () => {
  const w = new World(11);
  const held = new Uint8Array(7);
  const pressed = new Uint8Array(7);
  const bot = new Bot(REACT);
  const offer: PackageId[] = [];
  let conts = 0;
  for (let loop = 1; loop <= (Number(import.meta.env.VITE_LOOPS) || 1); loop++) {
    for (let s = 0; s < 4; s++) {
      if (s === 0 && loop === 1) w.startStage(0);
      else if (s === 0) w.startLoop();
      else { w.offerUpgrades(offer); if (offer.length) w.chooseUpgrade(offer[0]); w.startStage(s); }
      for (let t = 0; t < 600 * 120 && w.state !== 'clear'; t++) {
        if (w.state === 'gameover') { w.continueRun(); conts++; }
        bot.update(w, held, pressed);
        w.step({ held, pressed }); w.events.clear();
      }
      const r = w.result;
      console.log('loop', loop, 'stage', s + 1, w.state, 'misses', w.scoring.stageMisses, 'bombs', w.scoring.stageBombs, 'grazes', w.scoring.stageGrazes, 'stageMult', w.scoring.stageMaxMult.toFixed(1), 'rank', r?.rank, 'score', w.scoring.score, 'lives', w.player.lives, 'continues', conts);
    }
  }
});
