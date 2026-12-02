import { describe, expect, it } from 'vitest';
import { Action, type Input } from '../core/input';
import { Ev } from '../core/events';
import { Rng } from '../core/rng';
import { BulletStore, bulletKind, updateEnemyBullets } from './bullets';
import { DT, ENEMY_BULLET_CAP, GRAZE_CHARGE_FULL, GRAZE_R, NO_SPAWN_R, PLAYER_HITBOX_R, PULSE_R, W } from './tuning';
import { Vow, World } from './world';
import type { PackageId } from './defs';
import { killEnemy, spawnEnemy } from './enemies';
import { ENEMIES } from '../data/enemies';
import { STAGES } from '../data/stages';
import { SCENERY_IDS } from '../data/scenery';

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
  it('keeps the bomb event when clearing a full bullet pool', () => {
    const w = new World(1);
    for (let i = 0; i < ENEMY_BULLET_CAP; i++) w.spawnEnemyBullet(200, 20, 0, 0, bulletKind(0, 0));
    expect(w.enemyBullets.count).toBe(ENEMY_BULLET_CAP);
    w.onBomb();
    expect(w.enemyBullets.count).toBe(0);
    expect(Array.from(w.events.type.subarray(0, w.events.count))).toEqual([Ev.Bomb]);
  });

  it('keeps the boss-kill event when converting a full bullet pool to items', () => {
    const w = new World(1);
    for (let i = 0; i < ENEMY_BULLET_CAP; i++) w.spawnEnemyBullet(200, 20, 0, 0, bulletKind(0, 0));
    w.cancelBullets(0, true);
    w.events.push(Ev.BossKilled, 200, 20, 32);
    expect(w.enemyBullets.count).toBe(0);
    expect(w.events.type[w.events.count - 1]).toBe(Ev.BossKilled);
  });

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
  const out = { hits: 0, grazes: 0, gx: 0, gy: 0, hx: 0, hy: 0, hvx: 0, hvy: 0, hkind: 0 };
  const small = bulletKind(0, 0);

  it('grazes a passing bullet exactly once', () => {
    const s = new BulletStore(8);
    s.spawn(100, 100 + GRAZE_R - 2, 0, 0, small); // inside graze ring, outside hitbox
    updateEnemyBullets(s, DT, 100, 100, PLAYER_HITBOX_R, GRAZE_R, true, out);
    expect([out.hits, out.grazes]).toEqual([0, 1]);
    updateEnemyBullets(s, DT, 100, 100, PLAYER_HITBOX_R, GRAZE_R, true, out);
    expect([out.hits, out.grazes]).toEqual([0, 0]);
    expect(s.count).toBe(1);
  });

  it('hits and removes a bullet on the hitbox', () => {
    const s = new BulletStore(8);
    s.spawn(100, 101, 0, 0, small);
    updateEnemyBullets(s, DT, 100, 100, PLAYER_HITBOX_R, GRAZE_R, true, out);
    expect(out.hits).toBe(1);
    expect(s.count).toBe(0);
  });

  it('culls bullets that leave the screen', () => {
    const s = new BulletStore(8);
    s.spawn(W + 15, 50, 1000, 0, small);
    updateEnemyBullets(s, DT, 0, 0, PLAYER_HITBOX_R, GRAZE_R, true, out);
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
      w.startStage(0);
      const input = fakeInput();
      input.held[Action.Fire] = 1;
      for (let t = 0; t < 1200; t++) {
        input.held[Action.Up] = (t >> 6) & 1;
        input.held[Action.Right] = (t >> 7) & 1;
        input.held[Action.Focus] = (t >> 5) & 1;
        w.step(input);
      }
      const b = w.enemyBullets;
      return { n: b.count, x: [...b.x.slice(0, b.count)], y: [...b.y.slice(0, b.count)], p: [w.player.x, w.player.y], g: w.totalGrazes, s: w.scoring.score, e: w.enemies.filter((e) => e.active).length };
    };
    expect(run()).toEqual(run());
  });
});

/** Simple bot: invulnerable, always firing, follows the nearest enemy's height. */
function playStage(index: number, maxS = 600): World {
  const w = new World(3);
  w.startStage(index);
  const input = fakeInput();
  input.held[Action.Fire] = 1;
  input.held[Action.Focus] = 1;
  for (let t = 0; t < maxS * 120 && w.state === 'play'; t++) {
    w.player.invuln = 10;
    let ty = 108;
    let best = 1e9;
    for (const e of w.enemies) {
      if (e.active && e.onScreen >= 0 && e.x - w.player.x < best && e.x > w.player.x) {
        best = e.x - w.player.x;
        ty = e.y;
      }
    }
    input.held[Action.Up] = w.player.y > ty + 2 ? 1 : 0;
    input.held[Action.Down] = w.player.y < ty - 2 ? 1 : 0;
    w.step(input);
    w.events.clear();
  }
  return w;
}

describe('Stages', () => {
  it.each(STAGES.map((_, i) => i))('stage %i can be cleared by a firing bot', (i) => {
    const w = playStage(i);
    expect(w.state).toBe('clear');
    expect(w.result!.stageScore).toBeGreaterThan(0);
  });
  it('only uses known scenery ids', () => {
    for (const st of STAGES) for (const ev of st.events) if ('scenery' in ev) expect(SCENERY_IDS).toContain(ev.scenery);
  });
});

describe('Split on death', () => {
  it('bursts children out of the wreck on straight paths', () => {
    const w = new World(5);
    w.startStage(2);
    const parent = spawnEnemy(w, ENEMIES.boulder, { t: 0, spawn: 'boulder', path: 'linear', pos: 0.5, speed: 0 }, 0)!;
    parent.x = 200;
    parent.y = 100;
    killEnemy(w, parent);
    const kids = w.enemies.filter((e) => e.active && e.def.id === 'rock');
    expect(kids.length).toBe(3);
    for (const k of kids) expect(Math.hypot(k.x - 200, k.y - 100)).toBeLessThan(4);
    for (let t = 0; t < 120; t++) w.step(fakeInput());
    for (const k of kids) expect(k.x).toBeLessThan(200 - 30); // fanned out to the left
    expect(new Set(kids.map((k) => Math.round(k.y))).size).toBe(3);
  });
});

describe('Death bomb', () => {
  it('a bomb inside the window cancels the death', () => {
    const w = new World(1);
    w.startStage(0);
    w.player.shield = 0; // last armor pip: the next hit is lethal
    const input = fakeInput();
    w.spawnEnemyBullet(w.player.x + 30, w.player.y, -400, 0, 0);
    let t = 0;
    while (w.player.hitTimer === 0 && t++ < 100) w.step(input);
    expect(w.player.hitTimer).toBeGreaterThan(0);
    input.pressed[Action.Bomb] = 1;
    w.step(input); // lands in the hitstop and fires on the first live tick
    input.pressed[Action.Bomb] = 0;
    while (w.freezeTicks > 0) w.step(input);
    w.step(input);
    expect(w.player.lives).toBe(3);
    expect(w.player.hitTimer).toBe(0);
  });

  it('without a bomb the player loses exactly one life', () => {
    const w = new World(1);
    w.startStage(0);
    w.player.shield = 0; // last armor pip: the next hit is lethal
    const input = fakeInput();
    w.spawnEnemyBullet(w.player.x + 30, w.player.y, -400, 0, 0);
    for (let t = 0; t < 60; t++) w.step(input);
    expect(w.player.lives).toBe(2);
    expect(w.enemyBullets.count).toBe(0);
  });

  it('armor takes a hit without costing a life, a repair item restores it', () => {
    const w = new World(1);
    w.startStage(0);
    const input = fakeInput();
    const armor = w.player.shield;
    w.scoring.mult = 4;
    w.spawnEnemyBullet(w.player.x + 30, w.player.y, -400, 0, 0);
    for (let t = 0; t < 60; t++) w.step(input);
    expect(w.player.shield).toBe(armor - 1);
    expect(w.player.lives).toBe(3);
    expect(w.scoring.mult).toBeLessThan(4);
    w.spawnRepair(w.player.x, w.player.y);
    for (let t = 0; t < 60; t++) w.step(input);
    expect(w.player.shield).toBe(armor);
  });
});

describe('Point blank', () => {
  it('a kill right at the hull is worth three times and is called out', () => {
    const w = new World(1);
    const p = w.player;
    const kill = (gap: number): number => {
      const e = spawnEnemy(w, ENEMIES.boulder, { t: 0, spawn: 'boulder', path: 'linear', pos: 0.5, speed: 0 }, 0)!;
      e.x = p.x + e.def.radius + gap;
      e.y = p.y;
      w.scoring.mult = 1;
      const before = w.scoring.score;
      w.events.clear();
      w.scoring.onKill(w, e);
      return w.scoring.score - before;
    };
    expect(kill(10)).toBe(ENEMIES.boulder.score * 3);
    expect(w.events.type.subarray(0, w.events.count)).toContain(Ev.PointBlank);
    expect(kill(150)).toBeLessThan(ENEMIES.boulder.score * 2);
    expect(w.events.type.subarray(0, w.events.count)).not.toContain(Ev.PointBlank);
  });
});

describe('Vows', () => {
  it('forbid bomb, armor and unfocused flight, rule out their upgrades and raise the score', () => {
    const w = new World(1);
    w.setVows(Vow.NoBomb | Vow.NoArmor | Vow.FocusOnly);
    w.startStage(0);
    const p = w.player;
    expect([p.bombs, p.maxBombs, p.shield, p.shieldMax]).toEqual([0, 0, 0, 0]);
    for (let t = 0; t < 60; t++) w.step(fakeInput());
    expect(p.focusT).toBe(1);
    const offer: PackageId[] = [];
    for (let i = 0; i < 50; i++) {
      w.offerUpgrades(offer);
      expect(offer).toHaveLength(3);
    }
    // The cards stay, but the forsworn part is dropped from them.
    w.chooseUpgrade('rites');
    w.chooseUpgrade('watch');
    expect([p.maxBombs, p.shieldMax, p.drones, p.level]).toEqual([0, 0, 1, 2]);
    const before = w.scoring.score;
    w.scoring.add(w, 100);
    expect(w.scoring.score - before).toBe(200);
  });
});

describe('Items', () => {
  it('a full graze bar turns only the bullets around the ship into items', () => {
    const w = new World(1);
    const p = w.player;
    w.scoring.onGraze(w, GRAZE_CHARGE_FULL - 1);
    w.enemyBullets.spawn(p.x + PULSE_R - 10, p.y, 0, 0, 0);
    w.enemyBullets.spawn(p.x + PULSE_R + 40, p.y, 0, 0, 0);
    const input = fakeInput();
    w.step(input);
    expect(w.enemyBullets.count).toBe(2);
    w.scoring.onGraze(w, 5);
    w.step(input);
    expect(w.enemyBullets.count).toBe(1);
    expect(w.items.count).toBe(1);
    expect(w.scoring.charge).toBe(0);
  });

  // Pure acceleration kept sideways speed forever: items circled the ship and were never collected.
  it('flying sideways past the ship still get collected instead of orbiting', () => {
    const w = new World(1);
    const p = w.player;
    for (const [dist, speed] of [[30, 180], [60, 260], [20, 150]]) {
      w.items.clear();
      w.items.spawn(p.x + dist, p.y, 0, speed, 0);
      for (let t = 0; t < 240 && w.items.count; t++) (w as unknown as { updateItems(): void }).updateItems();
      expect(w.items.count, `${dist}/${speed}`).toBe(0);
    }
  });

  it('cancelled bullets arrive as a stream, one after another', () => {
    const w = new World(1);
    for (let k = 0; k < 60; k++) w.enemyBullets.spawn(300, 40 + k, 0, 0, 0);
    w.cancelBullets(0, true);
    const arrivals: number[] = [];
    for (let t = 0; t < 600 && w.items.count; t++) {
      const before = w.items.count;
      (w as unknown as { updateItems(): void }).updateItems();
      for (let k = w.items.count; k < before; k++) arrivals.push(t);
    }
    expect(arrivals.length).toBe(60);
    expect(arrivals[59] - arrivals[0]).toBeGreaterThan(40);
  });
});

describe('attack upgrades', () => {
  const sp = { t: 0, spawn: 'boulder', path: 'linear', pos: 0.5, speed: 0 } as const;

  it('a piercing shot hurts the first enemy and flies on into the next', () => {
    const w = new World(1);
    w.startStage(0);
    const a = spawnEnemy(w, ENEMIES.boulder, sp, 0)!;
    const b = spawnEnemy(w, ENEMIES.boulder, sp, 0)!;
    a.x = a.x0 = 200;
    b.x = b.x0 = 260;
    a.y = b.y = a.y0 = b.y0 = 30;
    w.step(fakeInput());
    const [ha, hb] = [a.hp, b.hp];
    const i = w.playerShots.spawn(150, 30, 720, 0, 0);
    w.playerShots.val[i] = 1;
    w.playerShots.flags[i] = 1;
    for (let t = 0; t < 30; t++) w.step(fakeInput());
    expect(a.hp).toBe(ha - 1);
    expect(b.hp).toBe(hb - 1);
    expect(w.playerShots.count).toBe(0);
  });

  it('a seeker spark curves onto an enemy', () => {
    const w = new World(1);
    w.startStage(0);
    const e = spawnEnemy(w, ENEMIES.boulder, sp, 0)!;
    e.x = e.x0 = 300;
    e.y = e.y0 = 180;
    w.step(fakeInput());
    const hp = e.hp;
    w.playerShots.spawn(150, 40, 0, -330, 4); // leaves straight up, away from the target
    w.playerShots.val[0] = 1;
    for (let t = 0; t < 200; t++) w.step(fakeInput());
    expect(e.hp).toBe(hp - 1);
  });
});

describe('laser upgrade', () => {
  it('burns the first enemy ahead while firing and stops there', () => {
    const w = new World(1);
    w.startStage(0);
    const sp = { t: 0, spawn: 'boulder', path: 'linear', pos: 0.5, speed: 0 } as const;
    const a = spawnEnemy(w, ENEMIES.boulder, sp, 0)!;
    const b = spawnEnemy(w, ENEMIES.boulder, sp, 0)!;
    const p = w.player;
    p.laser = 1;
    a.x = a.x0 = 200;
    b.x = b.x0 = 280;
    a.y = b.y = a.y0 = b.y0 = p.y;
    w.step(fakeInput());
    const [ha, hb] = [a.hp, b.hp];
    const input = fakeInput();
    input.held[Action.Fire] = 1;
    for (let t = 0; t < 10; t++) w.step(input);
    expect(a.hp).toBeLessThan(ha);
    expect(b.hp).toBe(hb); // shielded by the first one
    expect(w.laserEnd).toBeLessThan(200);
  });
});
