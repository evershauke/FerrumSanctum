import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../data/enemies';
import { spawnBeam, updateBeams } from './beams';
import { spawnEnemy } from './enemies';
import { World } from './world';
import type { Input } from '../core/input';

const input = { held: new Uint8Array(7), pressed: new Uint8Array(7), latchTick() {}, clear() {} } as unknown as Input;

function setup() {
  const w = new World(1);
  const e = spawnEnemy(w, ENEMIES.platform, null, 0)!;
  e.emit = [];
  e.x = 300;
  e.y = w.player.y;
  w.player.invuln = 0;
  spawnBeam(w, e.uid, 0, 0, Math.PI, { pattern: 'beam', every: 9, speed: 0, warn: 0.5, hold: 0.5 });
  return { w, e };
}

describe('boss lance', () => {
  it('is harmless while warning and hits once lethal', () => {
    const { w } = setup();
    const armor = w.player.shield;
    for (let i = 0; i < 50; i++) {
      w.player.invuln = 0;
      w.step(input);
    }
    expect(w.player.shield).toBe(armor);
    for (let i = 0; i < 30; i++) {
      w.player.y = w.beams[0].y;
      w.step(input);
    }
    expect(w.player.shield).toBe(armor - 1);
    expect(w.beams.some((b) => b.active)).toBe(false); // an armor hit clears the screen
  });

  it('vanishes with a bomb and with its owner', () => {
    const { w, e } = setup();
    w.onBomb();
    expect(w.beams[0].active).toBe(false);
    spawnBeam(w, e.uid, 0, 0, Math.PI, { pattern: 'beam', every: 9, speed: 0 });
    e.active = false;
    updateBeams(w);
    expect(w.beams[0].active).toBe(false);
  });
});
