import { expect, test } from 'vitest';
import type { World } from '../sim/world';
import { OVER_SHIP_ALPHA, shipDim } from './ship-dim';

test('text on the ship turns faint, text beside it stays', () => {
  const w = { player: { x: 100, y: 100, dead: false } } as World;
  expect(shipDim(w, 90, 96, 130, 104)).toBe(OVER_SHIP_ALPHA);
  expect(shipDim(w, 90, 70, 130, 78)).toBe(1);
  expect(shipDim(w, 125, 96, 160, 104)).toBe(1);
  expect(shipDim(null, 90, 96, 130, 104)).toBe(1);
});
