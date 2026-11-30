import { expect, test } from 'vitest';
import type { World } from '../sim/world';
import { clearOfShip, OVER_SHIP_ALPHA, shipDim } from './ship-dim';

test('text appearing on the ship starts clear of it, on its whole rising path', () => {
  const w = { player: { x: 100, y: 100, dead: false } } as World;
  const dim = (y: number): number => shipDim(w, 90, y, 130, y + 9);
  for (const below of [false, true]) {
    const y = clearOfShip(w, 90, 130, 96, 9, 12, below);
    expect([dim(y), dim(y - 12)]).toEqual([1, 1]);
    expect(y > 100).toBe(below);
  }
  expect(clearOfShip(w, 90, 130, 60, 9, 12, false)).toBe(60);
  // No room: numbers near the top edge go below, words near the bottom edge go above.
  w.player.y = 36;
  expect(clearOfShip(w, 90, 130, 34, 9, 12, false)).toBeGreaterThan(36);
  w.player.y = 200;
  expect(clearOfShip(w, 90, 130, 198, 8, 8, true)).toBeLessThan(200);
});

test('text on the ship turns faint, text beside it stays', () => {
  const w = { player: { x: 100, y: 100, dead: false } } as World;
  expect(shipDim(w, 90, 96, 130, 104)).toBe(OVER_SHIP_ALPHA);
  expect(shipDim(w, 90, 70, 130, 78)).toBe(1);
  expect(shipDim(w, 125, 96, 160, 104)).toBe(1);
  expect(shipDim(null, 90, 96, 130, 104)).toBe(1);
});
