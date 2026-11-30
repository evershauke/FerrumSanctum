import { expect, it } from 'vitest';
import { Ev, EventQueue } from '../core/events';
import { AudioEngine } from './audio';
import { Snd } from './synth';

it('rapid kills climb in pitch up to a cap, a pause resets, simultaneous kills count once', () => {
  const rates: number[] = [];
  const ctx = {
    currentTime: 0,
    state: 'running',
    createGain: () => ({ gain: { value: 1 } }),
    createBufferSource: () => {
      const s = { playbackRate: { value: 1 }, connect: () => ({ connect() {} }), start: () => rates.push(s.playbackRate.value) };
      return s;
    },
  };
  const engine = new AudioEngine();
  Object.assign(engine, { ctx, bufs: Object.values(Snd).map(() => ({ duration: 0.01 })) });
  const q = new EventQueue(4);
  const kill = (t: number, n = 1) => {
    ctx.currentTime = t;
    q.clear();
    for (let i = 0; i < n; i++) q.push(Ev.EnemyKilled, 0, 0, 6);
    engine.handle(q, null);
    return rates[rates.length - 1];
  };
  expect(kill(1)).toBe(1);
  expect(kill(1.2)).toBeGreaterThan(1);
  for (let i = 0; i < 20; i++) kill(1.4 + i * 0.2);
  expect(rates[rates.length - 1]).toBeCloseTo(2 ** (4 / 12));
  expect(kill(10)).toBe(1);
  kill(20, 4);
  expect(kill(20.2)).toBeCloseTo(2 ** (1 / 24));
});
