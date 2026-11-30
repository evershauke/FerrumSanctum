import { describe, expect, it } from 'vitest';
import type { Input } from '../core/input';
import { ENEMIES } from '../data/enemies';
import { damageEnemy, nextPhase, spawnEnemy } from './enemies';
import { isHeir, type Heir } from './heir';
import { HEIR_MIN_X, HEIR_PAUSE_TICKS, HEIR_SHARE, W } from './tuning';
import { World } from './world';

const input = { held: new Uint8Array(7), pressed: new Uint8Array(7), latchTick() {}, clear() {} } as unknown as Input;

/** Brings the Pontifex into its last phase and deals the killing blow. */
function beatPontifex(heir: Heir | null) {
  const w = new World(1);
  w.heir = heir;
  const e = spawnEnemy(w, ENEMIES.pontifex, null, 0)!;
  e.phase = ENEMIES.pontifex.boss!.phases.length - 1;
  e.onScreen = 1;
  e.invuln = false;
  e.x = 300;
  e.y = 100;
  damageEnemy(w, e, 1e9);
  return { w, e };
}

describe('predecessor', () => {
  it('rejects broken stored data', () => {
    expect(isHeir({ cls: 1, lv: 3, d: [10, 20] })).toBe(true);
    for (const bad of [null, {}, { cls: 3, lv: 0, d: [1, 2] }, { cls: 0, lv: 0, d: [1] }, { cls: 0, lv: 0, d: [1.5, 2] }]) expect(isHeir(bad)).toBe(false);
  });

  it('leaves the finale unchanged without a stored victory', () => {
    expect(beatPontifex(null).e.active).toBe(false);
  });

  it('takes over part of the last phase, so both finales have the same HP', () => {
    const last = ENEMIES.pontifex.boss!.phases.length - 1;
    const hp = [null, { cls: 0, lv: 0, d: [100, 40] }].map((heir) => {
      const w = new World(1);
      w.heir = heir;
      const e = spawnEnemy(w, ENEMIES.pontifex, null, 0)!;
      while (e.phase < last) nextPhase(w, e, false);
      return e.hp;
    });
    expect(hp[1]).toBe(hp[0] * HEIR_SHARE);
    expect(hp[1] + ENEMIES.heir.boss!.phases[0].hp).toBeLessThanOrEqual(hp[0] * 1.15);
  });

  it('rises in the same slot and flies the mirrored path, kept to its side', () => {
    // First point is mirrored to W-100, the player's far right would mirror past the limit.
    const { w, e } = beatPontifex({ cls: 0, lv: 2, d: [100, 40] });
    expect(e.active && e.def.id).toBe('heir');
    expect(e.hp).toBe(e.maxHp);
    w.player.invuln = 1e6;
    for (let t = 0; t < HEIR_PAUSE_TICKS + 600; t++) w.step(input);
    expect(Math.round(e.x)).toBe(W - 100);
    expect(Math.round(e.y)).toBe(40);
    w.heir!.d = [380, 40];
    for (let t = 0; t < 600; t++) w.step(input);
    expect(Math.round(e.x)).toBe(HEIR_MIN_X);
  });
});
