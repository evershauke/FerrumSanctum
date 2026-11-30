import { expect, it } from 'vitest';
import { Bot } from './bot';
import type { PackageId } from './defs';
import { isReplay, Recorder, ReplayPlayer } from './replay';
import { Vow, World } from './world';

/** Bot plays stage 1 → upgrade → stage 2 → straight into loop 2 while recording; the replay must end identically. */
it('replays a recorded run tick-exactly', () => {
  const seed = 1234;
  const w = new World(seed);
  const held = new Uint8Array(7);
  const pressed = new Uint8Array(7);
  const bot = new Bot(8);
  const rec = new Recorder(120 * 60 * 20);
  const offer: PackageId[] = [];
  w.setVows(Vow.NoArmor | Vow.FocusOnly); // vows are part of the replay
  w.startStage(0);
  const tick = (): void => {
    bot.update(w, held, pressed);
    rec.push(held, pressed);
    w.step({ held, pressed });
    w.events.clear();
  };
  for (let t = 0; t < 120 * 40; t++) tick();
  w.offerUpgrades(offer);
  rec.mark('next', offer[1]);
  w.chooseUpgrade(offer[1]);
  w.startStage(1);
  for (let t = 0; t < 120 * 30; t++) tick();
  rec.mark('loop');
  w.startLoop();
  for (let t = 0; t < 120 * 30; t++) tick();
  const r = JSON.parse(JSON.stringify(rec.finish(seed, w.scoring.score, 1, w.vows)));
  expect(r.vows).toBe(6);
  expect(isReplay({ ...r, vows: 8 })).toBe(false);
  expect(isReplay(r)).toBe(true);
  expect(isReplay({ ...r, score: 1.5 })).toBe(false);
  expect(isReplay({ ...r, score: Number.MAX_SAFE_INTEGER + 1 })).toBe(false);
  expect(isReplay({ ...r, marks: [...r.marks].reverse() })).toBe(false);

  const v = new World(r.seed);
  v.setVows(r.vows);
  v.startStage(0);
  const pl = new ReplayPlayer(r);
  while (!pl.done) {
    pl.next(v, held, pressed);
    v.step({ held, pressed });
    v.events.clear();
  }
  expect(v.loop).toBe(2);
  expect(v.tick).toBe(w.tick);
  expect(v.scoring.score).toBe(w.scoring.score);
  expect(v.player.x).toBe(w.player.x);
  expect(v.player.lives).toBe(w.player.lives);
  expect(r.data.length).toBeLessThan(rec.n);
});
