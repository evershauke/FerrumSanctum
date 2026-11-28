import { expect, it } from 'vitest';
import { checkMusic, MUSIC } from './music';

it('music patterns are whole bars with valid notes', () => {
  expect(checkMusic()).toEqual([]);
});

it('every music id used by the game exists', () => {
  for (const id of ['title', 'stage1', 'stage2', 'stage3', 'stage4', 'midboss', 'boss1', 'boss2', 'boss3', 'boss4', 'results', 'victory', 'gameover']) {
    expect(MUSIC[id], id).toBeDefined();
  }
});
