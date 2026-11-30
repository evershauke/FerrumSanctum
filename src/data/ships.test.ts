import { expect, it } from 'vitest';
import { rateBonus } from './ships';

it('states the real fire-rate bonus per class', () => {
  expect([0, 1, 2].map(rateBonus)).toEqual([50, 33, 20]);
});
