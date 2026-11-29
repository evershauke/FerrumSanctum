import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../data/enemies';
import { STAGES } from '../data/stages';
import { bulletKind } from './bullets';
import type { EmitterDef, TrickId } from './defs';
import { Trick, armTrick, updateTricks } from './tricks';
import { H, TICK_HZ } from './tuning';
import { World } from './world';

const LANGUAGE: TrickId[] = ['burst', 'wake', 'ricochet', 'sway'];

const fire = (w: World, ed: EmitterDef, y = 100, vy = 0): number => {
  const i = w.enemyBullets.spawn(300, y, -60, vy, bulletKind(2, 2));
  if (ed.turn) w.enemyBullets.turn[i] = 1;
  armTrick(w, i, ed, 0);
  return i;
};
const ticks = (w: World, n: number): void => {
  for (let t = 0; t < n; t++) updateTricks(w);
};

describe('boss bullet tricks', () => {
  it('every stage speaks its own language: both bosses use it, nobody else does', () => {
    const owners = new Map<string, Set<string>>();
    for (const e of Object.values(ENEMIES)) {
      const all = [...e.emitters, ...(e.boss?.phases.flatMap((p) => p.emitters) ?? [])];
      for (const ed of all) if (ed.trick) owners.set(ed.trick, (owners.get(ed.trick) ?? new Set()).add(e.id));
    }
    STAGES.forEach((s, i) => {
      const bosses = s.events.flatMap((ev) => ('boss' in ev ? [ev.boss] : []));
      expect([...(owners.get(LANGUAGE[i]) ?? [])].sort()).toEqual([...bosses].sort());
    });
  });

  it('a slag shell splits into three small bullets', () => {
    const w = new World(1);
    fire(w, { pattern: 'fan', every: 1, speed: 60, trick: 'burst', fuse: 0.5 });
    ticks(w, TICK_HZ / 2 - 1);
    expect(w.enemyBullets.count).toBe(1);
    ticks(w, 1);
    expect(w.enemyBullets.count).toBe(3);
    expect([...w.enemyBullets.kind.slice(0, 3)]).toEqual([bulletKind(0, 2), bulletKind(0, 2), bulletKind(0, 2)]);
  });

  it('wreckage wakes red and flies at the ship', () => {
    const w = new World(1);
    const i = fire(w, { pattern: 'fan', every: 1, speed: 60, trick: 'wake', fuse: 0.5, wake: 90 });
    ticks(w, TICK_HZ / 2);
    const b = w.enemyBullets;
    expect(b.kind[i]).toBe(bulletKind(2, 0));
    expect(Math.hypot(b.vx[i], b.vy[i])).toBeCloseTo(90, 3);
    expect(Math.atan2(b.vy[i], b.vx[i])).toBeCloseTo(Math.atan2(w.player.y - 100, w.player.x - 300), 3);
    expect(b.trick[i]).toBe(Trick.None);
  });

  it('a ricochet bounces exactly once', () => {
    const w = new World(1);
    const i = fire(w, { pattern: 'fan', every: 1, speed: 60, trick: 'ricochet' }, H - 2, 40);
    ticks(w, 1);
    expect(w.enemyBullets.vy[i]).toBe(-40);
    expect(w.enemyBullets.trick[i]).toBe(Trick.None);
  });

  it('swaying bullets flip their curve: first after half a period, then every period', () => {
    const w = new World(1);
    const i = fire(w, { pattern: 'fan', every: 1, speed: 60, turn: 90, trick: 'sway', fuse: 1 });
    ticks(w, TICK_HZ / 2);
    expect(w.enemyBullets.turn[i]).toBe(-1);
    ticks(w, TICK_HZ - 1);
    expect(w.enemyBullets.turn[i]).toBe(-1);
    ticks(w, 1);
    expect(w.enemyBullets.turn[i]).toBe(1);
  });
});
