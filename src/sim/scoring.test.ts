import { expect, it } from 'vitest';
import type { Enemy } from './enemies';
import { Scoring, stageRank } from './scoring';
import type { World } from './world';

it('rewards close kills up to double points and fades to the base score at range', () => {
  const scores: number[] = [];
  const world = {
    player: { x: 0, y: 0 },
    events: { push: (_type: number, _x: number, _y: number, score: number) => scores.push(score) },
  } as unknown as World;
  const scoring = new Scoring();

  for (const x of [0, 124, 200]) {
    scoring.onKill(world, { x, y: 0, def: { score: 100, popcorn: false } } as Enemy);
  }

  expect(scores).toEqual([200, 170, 120]);
  expect(scoring.score).toBe(490);
  expect(scoring.mult).toBeCloseTo(1.3);
});

it('applies the documented stage-rank thresholds', () => {
  expect(stageRank(1, 1, 1, 0)).toBe('D');
  expect(stageRank(0, 0, 1, 0)).toBe('B');
  expect(stageRank(0, 0, 6, 24)).toBe('A');
  expect(stageRank(0, 0, 6, 25)).toBe('S');
});
