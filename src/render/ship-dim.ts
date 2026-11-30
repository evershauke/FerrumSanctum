import type { World } from '../sim/world';

/** Room around the ship's centre that words and numbers must not hide, and how faint they get inside it. */
const HALF_W = 18;
const HALF_H = 11;
export const OVER_SHIP_ALPHA = 0.2;

/** Alpha factor for an overlay covering the box: faint while it lies on the player's ship or hitbox. */
export function shipDim(w: World | null, x0: number, y0: number, x1: number, y1: number): number {
  if (!w || w.player.dead) return 1;
  const { x, y } = w.player;
  return x1 > x - HALF_W && x0 < x + HALF_W && y1 > y - HALF_H && y0 < y + HALF_H ? OVER_SHIP_ALPHA : 1;
}
