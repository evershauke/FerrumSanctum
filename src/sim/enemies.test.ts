import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../data/enemies';
import type { Input } from '../core/input';
import { killEnemy, spawnEnemy } from './enemies';
import { TICK_HZ } from './tuning';
import { World } from './world';

const input = { held: new Uint8Array(7), pressed: new Uint8Array(7), latchTick() {}, clear() {} } as unknown as Input;

describe('mine', () => {
  it('answers a kill with a ring that leaves the direction to the ship open', () => {
    const w = new World(1);
    const e = spawnEnemy(w, ENEMIES.mine, null, 0)!;
    e.x = 250;
    e.y = w.player.y;
    e.onScreen = 1;
    const before = w.enemyBullets.count;
    killEnemy(w, e);
    expect(w.enemyBullets.count - before).toBe(9);
    const toShip = Math.atan2(w.player.y - e.y, w.player.x - e.x);
    for (let i = before; i < w.enemyBullets.count; i++) {
      const d = Math.atan2(w.enemyBullets.vy[i], w.enemyBullets.vx[i]) - toShip;
      expect(Math.abs(Math.atan2(Math.sin(d), Math.cos(d)))).toBeGreaterThan(0.4);
    }
  });
});

describe('ram path', () => {
  it('winds up, then charges at where the ship was and does not steer afterwards', () => {
    const w = new World(1);
    const sp = { t: 0, spawn: 'cherub', path: 'ram' as const, pos: 0.2, stop: 0.8, speed: 130 };
    const e = spawnEnemy(w, ENEMIES.cherub, sp, 0)!;
    w.player.invuln = 100000;
    let charged = 0;
    let ticks = 0;
    while (!e.leaving && ticks++ < 5 * TICK_HZ) {
      w.step(input);
      charged = Math.max(charged, e.glow);
    }
    expect(charged).toBeGreaterThan(0.9);
    const dir = [e.dirX, e.dirY];
    expect(dir[0]).toBeLessThan(0);
    expect(dir[1]).toBeGreaterThan(0); // the ship sits lower than the cherub
    w.player.y = 10;
    for (let i = 0; i < 20; i++) w.step(input);
    expect([e.dirX, e.dirY]).toEqual(dir);
  });
});
