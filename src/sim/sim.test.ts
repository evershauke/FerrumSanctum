import { describe, expect, it } from 'vitest';
import { Action, type Input } from '../core/input';
import { Rng } from '../core/rng';
import { BulletStore, bulletKind, updateEnemyBullets } from './bullets';
import { DT, GRAZE_R, NO_SPAWN_R, PLAYER_HITBOX_R, W } from './tuning';
import { World } from './world';

function fakeInput(): Input {
  return { held: new Uint8Array(7), pressed: new Uint8Array(7), latchTick() {}, clear() {} } as unknown as Input;
}

describe('Rng', () => {
  it('is deterministic and stays in [0, 1)', () => {
    const a = new Rng(42);
    const b = new Rng(42);
    for (let i = 0; i < 1000; i++) {
      const v = a.next();
      expect(v).toBe(b.next());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('BulletStore', () => {
  it('swap-removes and keeps the remaining bullets intact', () => {
    const s = new BulletStore(4);
    s.spawn(1, 0, 0, 0, 0);
    s.spawn(2, 0, 0, 0, 1);
    s.spawn(3, 0, 0, 0, 2);
    s.remove(0);
    expect(s.count).toBe(2);
    expect([...s.x.slice(0, 2)].sort()).toEqual([2, 3]);
    expect(s.kind[0]).toBe(2); // last moved into the hole
  });

  it('refuses spawns when full', () => {
    const s = new BulletStore(1);
    expect(s.spawn(0, 0, 0, 0, 0)).toBe(0);
    expect(s.spawn(0, 0, 0, 0, 0)).toBe(-1);
  });
});

describe('updateEnemyBullets', () => {
  const out = { hits: 0, grazes: 0 };
  const small = bulletKind(0, 0);

  it('grazes a passing bullet exactly once', () => {
    const s = new BulletStore(8);
    s.spawn(100, 100 + GRAZE_R - 2, 0, 0, small); // inside graze ring, outside hitbox
    updateEnemyBullets(s, DT, 100, 100, PLAYER_HITBOX_R, GRAZE_R, out);
    expect(out).toEqual({ hits: 0, grazes: 1 });
    updateEnemyBullets(s, DT, 100, 100, PLAYER_HITBOX_R, GRAZE_R, out);
    expect(out).toEqual({ hits: 0, grazes: 0 });
    expect(s.count).toBe(1);
  });

  it('hits and removes a bullet on the hitbox', () => {
    const s = new BulletStore(8);
    s.spawn(100, 101, 0, 0, small);
    updateEnemyBullets(s, DT, 100, 100, PLAYER_HITBOX_R, GRAZE_R, out);
    expect(out.hits).toBe(1);
    expect(s.count).toBe(0);
  });

  it('culls bullets that leave the screen', () => {
    const s = new BulletStore(8);
    s.spawn(W + 15, 50, 1000, 0, small);
    updateEnemyBullets(s, DT, 0, 0, PLAYER_HITBOX_R, GRAZE_R, out);
    expect(s.count).toBe(0);
  });
});

describe('World', () => {
  it('never spawns enemy bullets right on the player', () => {
    const w = new World(1);
    w.spawnEnemyBullet(w.player.x + NO_SPAWN_R - 1, w.player.y, 0, 0, 0);
    expect(w.enemyBullets.count).toBe(0);
    w.spawnEnemyBullet(w.player.x + NO_SPAWN_R + 1, w.player.y, 0, 0, 0);
    expect(w.enemyBullets.count).toBe(1);
  });

  it('is deterministic for the same seed and inputs', () => {
    const run = () => {
      const w = new World(7);
      const input = fakeInput();
      for (let t = 0; t < 1200; t++) {
        input.held[Action.Up] = (t >> 6) & 1;
        input.held[Action.Right] = (t >> 7) & 1;
        input.held[Action.Focus] = (t >> 5) & 1;
        w.step(input);
      }
      const b = w.enemyBullets;
      return { n: b.count, x: [...b.x.slice(0, b.count)], y: [...b.y.slice(0, b.count)], p: [w.player.x, w.player.y], g: w.totalGrazes };
    };
    expect(run()).toEqual(run());
  });
});
