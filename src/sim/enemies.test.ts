import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../data/enemies';
import { Action, type Input } from '../core/input';
import { killEnemy, orbitAngle, spawnEnemy } from './enemies';
import { firePattern } from './patterns';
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

describe('own hit', () => {
  it('stops the game briefly and keeps a bomb pressed during the stop', () => {
    const w = new World(1);
    w.startStage(0);
    const held = new Uint8Array(7), pressed = new Uint8Array(7);
    w.player.invuln = 0;
    w.player.shield = 0;
    w.spawnEnemyBullet(w.player.x + 30, w.player.y, -400, 0, 0);
    for (let i = 0; i < 100 && w.player.hitTimer === 0; i++) w.step({ held, pressed });
    expect(w.freezeTicks).toBeGreaterThan(0);
    pressed[Action.Bomb] = 1;
    w.step({ held, pressed });
    pressed[Action.Bomb] = 0;
    const bombs = w.player.bombs;
    const lives = w.player.lives;
    for (let i = 0; i < TICK_HZ; i++) w.step({ held, pressed });
    expect(w.player.bombs).toBe(bombs - 1);
    expect(w.player.lives).toBe(lives);
  });
});

describe('gun pod', () => {
  it('fires outward from its own heading and is solid', () => {
    const w = new World(1);
    firePattern(w, 100, 100, { pattern: 'fan', every: 1, count: 1, speed: 60, orbit: { r: 44, at: 90, speed: 0 } }, 0, 0, Math.PI / 2);
    expect(w.enemyBullets.vx[0]).toBeCloseTo(0);
    expect(w.enemyBullets.vy[0]).toBeGreaterThan(0);

    const e = spawnEnemy(w, ENEMIES.core, null, 0)!;
    Object.assign(e, { x: 280, y: 108, onScreen: 1 });
    const o = e.emit.find((ed) => ed.orbit)!.orbit!;
    w.player.invuln = 0;
    w.player.x = e.x + Math.cos(orbitAngle(o, e.phaseTicks)) * o.r;
    w.player.y = e.y + Math.sin(orbitAngle(o, e.phaseTicks)) * o.r;
    (w as unknown as { bodyCollision(): void }).bodyCollision();
    expect(w.totalHits).toBe(1);
  });
});
