import type { World } from '../sim/world';

/** Room around the ship's centre that words and numbers must not hide, and how faint they get inside it. */
const HALF_W = 18;
const HALF_H = 11;
export const OVER_SHIP_ALPHA = 0.2;

/**
 * Start y for a word or number that appears at `y` (height `h`, drifting up by `rise`), so that its whole path
 * misses the ship. Numbers prefer the room above, words the room below, so both stay apart. Chosen once, when it
 * appears; if the ship flies into it afterwards, shipDim turns it faint.
 */
export function clearOfShip(w: World | null, x0: number, x1: number, y: number, h: number, rise: number, below: boolean): number {
  if (!w) return y;
  const p = w.player;
  if (x1 <= p.x - HALF_W || x0 >= p.x + HALF_W || y + h <= p.y - HALF_H || y - rise >= p.y + HALF_H) return y;
  const above = Math.floor(p.y - HALF_H - h);
  const under = Math.ceil(p.y + HALF_H + rise);
  // Rows kept free: score and multiplier at the top, the screen edge at the bottom.
  return (below ? under + h <= 204 : above - rise < 24) ? under : above;
}

/** Alpha factor for an overlay covering the box: faint while it lies on the player's ship or hitbox. */
export function shipDim(w: World | null, x0: number, y0: number, x1: number, y1: number): number {
  if (!w || w.player.dead) return 1;
  const { x, y } = w.player;
  return x1 > x - HALF_W && x0 < x + HALF_W && y1 > y - HALF_H && y0 < y + HALF_H ? OVER_SHIP_ALPHA : 1;
}
