import { expect, it } from 'vitest';
import { ENEMIES } from '../data/enemies';
import { ENEMY_ART } from './sprites';

it('registers sprite art for every known enemy', () => {
  const sprites = new Set(ENEMY_ART.map((art) => art.id));
  const missing = Object.values(ENEMIES).filter((enemy) => !sprites.has(enemy.sprite) || (enemy.shutter && !sprites.has(enemy.shutter.sprite))).map((enemy) => enemy.id);
  expect(missing).toEqual([]);
});
