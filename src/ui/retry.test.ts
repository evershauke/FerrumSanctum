import { expect, it } from 'vitest';
import { STAGES } from '../data/stages';
import { World } from '../sim/world';
import { howFar, retrySpot } from './retry';

const bosses = STAGES[0].events.flatMap((e) => ('boss' in e ? [e.t] : []));

function at(seconds: number, phase: number | null): World {
  const w = new World(1);
  w.startStage(0, seconds);
  if (phase !== null) w.boss = { def: { boss: {} }, phase } as never;
  return w;
}

it('tells how close the run got', () => {
  const w = at(bosses[1], 1);
  w.boss = { def: { boss: { phases: [0, 0, 0] } }, phase: 1, hp: 50, maxHp: 100 } as never;
  expect(howFar(w)).toEqual({ boss: 2, pct: 50 });
  expect(howFar(at(bosses[1] / 2, null))).toEqual({ boss: 0, pct: 50 });
});

it('retries a boss fight at its boss and phase', () => {
  expect(retrySpot(at(bosses[1], 2))).toEqual({ startS: bosses[1] - 4, boss: 2, phase: 2 });
});

it('starts a little before a death in the stage, but never before a beaten boss', () => {
  expect(retrySpot(at(30, null))).toEqual({ startS: 20, boss: 0, phase: 0 });
  expect(retrySpot(at(3, null)).startS).toBe(0);
  expect(retrySpot(at(bosses[0] + 2, null)).startS).toBeGreaterThan(bosses[0]);
});
