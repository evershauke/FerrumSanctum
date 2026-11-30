import { expect, it } from 'vitest';
import { Bot } from './bot';
import type { PackageId } from './defs';
import { isReplay, Recorder, ReplayPlayer, type Replay } from './replay';
import { World } from './world';

// Feasibility probe for N2 (online leaderboard, server re-plays the run):
//   VITE_VERIFY=<runs> npx vitest run src/sim/verify.test.ts --silent=false
// Records full campaigns with the bot and re-plays them from JSON. Vitest's module transform slows the sim,
// so these times are not benchmarks; measure CPU time on a bundle.
const RUNS = Number(import.meta.env.VITE_VERIFY);

/** A whole campaign without continue (a continued run is never saved), or null if the bot did not make it. */
function record(seed: number, cls: number): Replay | null {
  const w = new World(seed);
  const rec = new Recorder(120 * 60 * 60);
  const bot = new Bot(4);
  const held = new Uint8Array(7), pressed = new Uint8Array(7);
  const offer: PackageId[] = [];
  w.player.setClass(cls);
  for (let s = 0; s < 4; s++) {
    if (s > 0) {
      w.offerUpgrades(offer);
      rec.mark('next', offer[0] ?? '');
      if (offer[0]) w.chooseUpgrade(offer[0]);
    }
    w.startStage(s);
    for (let t = 0; t < 900 * 120 && w.state === 'play'; t++) {
      bot.update(w, held, pressed);
      rec.push(held, pressed);
      w.step({ held, pressed });
      w.events.clear();
    }
    if (w.state !== 'clear') return null;
  }
  return rec.finish(seed, w.scoring.score, cls);
}

function verify(r: Replay): World {
  const w = new World(r.seed);
  w.player.setClass(r.cls ?? 1);
  w.setVows(r.vows ?? 0);
  w.heir = r.heir ?? null;
  w.startStage(0);
  const held = new Uint8Array(7), pressed = new Uint8Array(7);
  const player = new ReplayPlayer(r);
  while (!player.done) {
    player.next(w, held, pressed);
    w.step({ held, pressed });
    w.events.clear();
  }
  return w;
}

it.skipIf(!RUNS)('re-plays whole campaigns with the exact score', { timeout: 3_600_000 }, () => {
  let found = 0;
  for (let seed = 1; found < RUNS && seed <= RUNS * 60; seed++) {
    const r = record(seed, seed % 3);
    if (!r) continue;
    found++;
    const json = JSON.stringify(r);
    const t0 = Date.now();
    const parsed: unknown = JSON.parse(json);
    if (!isReplay(parsed)) throw new Error('replay rejected');
    const w = verify(parsed);
    console.log(`seed ${seed} class ${seed % 3}: ${r.ticks} ticks, ${Date.now() - t0} ms, ${json.length} bytes, score ${r.score}`);
    expect(w.scoring.score).toBe(r.score);
    expect(w.state).toBe('clear');
    expect(w.stageIndex).toBe(3);
  }
  expect(found).toBe(RUNS);
});
