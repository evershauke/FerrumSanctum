import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../data/enemies';
import { Ev } from '../core/events';
import { Action, type Input } from '../core/input';
import { damageEnemy, killEnemy, orbitAngle, spawnEnemy, tetherLive } from './enemies';
import { firePattern } from './patterns';
import { TICK_HZ } from './tuning';
import { World } from './world';

const input = { held: new Uint8Array(7), pressed: new Uint8Array(7), latchTick() {}, clear() {} } as unknown as Input;

describe('boss timeout', () => {
  it('stays for all phase times (not removed by age), announces each timeout and then flies off slowly', () => {
    const w = new World(1);
    const e = spawnEnemy(w, ENEMIES.platform, null, 0)!;
    const phases = e.def.boss!.phases;
    const total = phases.reduce((a, p) => a + p.time, 0);
    const told: number[] = [];
    let fleeAt = 0;
    let tick = 0;
    while (e.active && tick++ < (total + 30) * TICK_HZ) {
      w.player.invuln = 100000;
      w.step(input);
      for (let i = 0; i < w.events.count; i++) if (w.events.type[i] === Ev.BossTimeout) told.push(w.events.a[i]);
      w.events.clear();
      if (e.fleeing && !fleeAt) fleeAt = tick;
    }
    expect(told).toEqual([0, 0, 1]);
    expect(fleeAt / TICK_HZ).toBeGreaterThan(total);
    expect(e.active).toBe(false);
    expect((tick - fleeAt) / TICK_HZ).toBeGreaterThan(2); // visibly leaving
    expect(w.scoring.stageEscapes).toBe(1);
  });
});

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

describe('chain twins', () => {
  it('arm before they hurt, hit a ship between them and snap when one end dies', () => {
    const w = new World(1);
    const sp = { t: 0, spawn: 'shackle', path: 'linear' as const, pos: [0.3, 0.7], speed: 0 };
    const a = spawnEnemy(w, ENEMIES.shackle, sp, 0)!;
    const b = spawnEnemy(w, ENEMIES.shackle, sp, 1)!;
    expect(a.mate).toBe(b);
    a.x0 = b.x0 = 200;
    const touch = (): void => {
      w.player.invuln = 0;
      w.player.x = b.x;
      w.player.y = (a.y + b.y) / 2;
      (w as unknown as { bodyCollision(): void }).bodyCollision();
    };
    const run = (ticks: number): void => {
      w.player.invuln = 100000;
      w.player.y = 5;
      for (let i = 0; i < ticks; i++) w.step(input);
    };
    run(3);
    expect(Math.min(a.glow, b.glow)).toBeGreaterThan(0);
    touch();
    expect(w.totalHits).toBe(0);
    run(TICK_HZ);
    expect(tetherLive(b)).toBe(true);
    touch();
    expect(w.totalHits).toBe(1);
    killEnemy(w, a);
    expect(b.mate).toBeNull();
    expect(tetherLive(b)).toBe(false);
  });
});

describe('aegis shield', () => {
  it('absorbs shots that cross its line and lets them through once the bearer is dead', () => {
    const w = new World(1);
    const e = spawnEnemy(w, ENEMIES.aegis, { t: 0, spawn: 'aegis', path: 'linear', pos: 0.5, speed: 0 }, 0)!;
    e.x0 = 250;
    e.y = e.py = 100;
    w.player.invuln = 100000;
    w.player.y = 20;
    w.step(input);
    const lineX = e.x + 16;
    const shoot = (y: number): number => {
      w.events.clear();
      w.playerShots.val[w.playerShots.spawn(lineX - 3, y, 600, 0, 0)] = 1;
      w.step(input);
      let absorbed = 0;
      for (let i = 0; i < w.events.count; i++) if (w.events.type[i] === Ev.ShotImpact && w.events.a[i] === 2) absorbed++;
      return absorbed;
    };
    expect(shoot(e.y + 30)).toBe(1);
    expect(w.playerShots.count).toBe(0);
    expect(shoot(e.y + 60)).toBe(0); // outside the shield's height
    killEnemy(w, e);
    expect(shoot(e.y + 30)).toBe(0);
  });
});

describe('shutter', () => {
  it('shrugs off damage while closed, warns, then opens, takes damage and fires once per opening', () => {
    const w = new World(1);
    const e = spawnEnemy(w, ENEMIES.casket, { t: 0, spawn: 'casket', path: 'linear', pos: 0.5, speed: 0 }, 0)!;
    e.x0 = 300;
    w.player.invuln = 100000;
    w.player.y = 20;
    w.step(input);
    expect(damageEnemy(w, e, 1)).toBe(false);
    let warned = 0;
    while (e.invuln) {
      w.step(input);
      if (e.invuln) warned = Math.max(warned, e.glow);
    }
    expect(warned).toBeGreaterThan(0.9);
    expect(w.enemyBullets.count).toBe(0);
    expect(damageEnemy(w, e, 1)).toBe(true);
    let volleys = 0;
    for (let i = 0; i < Math.round(2.8 * 2 * TICK_HZ); i++) {
      w.enemyBullets.clear();
      w.step(input);
      if (w.enemyBullets.count > 0) {
        volleys++;
        expect(e.invuln).toBe(false);
      }
    }
    expect(volleys).toBe(2);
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
