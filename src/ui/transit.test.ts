import { expect, it } from 'vitest';
import { TRANSIT_MS, transitX } from './transit';

it('flies the ship in from off-screen left and out off-screen right without ever going back', () => {
  expect(transitX(0)).toBeLessThan(-30);
  expect(transitX(TRANSIT_MS)).toBeGreaterThan(420);
  for (let ms = 20; ms <= TRANSIT_MS; ms += 20) expect(transitX(ms)).toBeGreaterThan(transitX(ms - 20));
});
