import { spawnBeam } from './beams';
import { bulletKind } from './bullets';
import type { EmitterDef, PatternId } from './defs';
import { armTrick } from './tricks';
import { H, RICOCHET_EDGE } from './tuning';
import type { World } from './world';

const DEG = Math.PI / 180;
// Pattern color by role: red = aimed, pink = fans/waves, violet = walls/rings.
const ROLE_COLOR: Record<PatternId, number> = { aimed: 0, stream: 0, fan: 1, wave: 1, wall: 2, ring: 2, spokes: 1, beam: 1 };

function shoot(w: World, x: number, y: number, a: number, ed: EmitterDef, kind: number, owner: number, shot: number): void {
  const r = ed.start ?? 0;
  const i = w.spawnEnemyBullet(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a) * ed.speed, Math.sin(a) * ed.speed, kind, owner);
  if (i < 0) return;
  if (ed.acc) w.enemyBullets.acc[i] = ed.acc;
  if (ed.turn) w.enemyBullets.turn[i] = ed.turn * DEG;
  armTrick(w, i, ed, shot);
}

/** Fires one shot of an emitter from (x, y). Pure function of its inputs plus the world RNG. */
export function firePattern(w: World, x: number, y: number, ed: EmitterDef, shot: number, owner: number, heading?: number): void {
  const kind = bulletKind(ed.size ?? 1, ed.color ?? ROLE_COLOR[ed.pattern]);
  const count = ed.count ?? 1;
  const toPlayer = Math.atan2(w.player.y - y, w.player.x - x);
  const fixed = heading === undefined ? (ed.angle ?? 180) * DEG : heading + (ed.angle ?? 0) * DEG;
  // Aimed ricochets are bank shots: they aim at the ship's mirror image behind the wall named by `angle`
  // (below 180 = bottom edge), so they arrive from there.
  const bank = ed.trick === 'ricochet' ? 2 * ((ed.angle ?? 180) < 180 ? H - RICOCHET_EDGE : RICOCHET_EDGE) - w.player.y : 0;
  const aimed = ed.trick === 'ricochet' ? Math.atan2(bank - y, w.player.x - x) : toPlayer;
  const base = (ed.aim ? aimed : fixed) + (ed.rot ?? 0) * DEG * shot;
  const spread = (ed.spread ?? 0) * DEG;

  switch (ed.pattern) {
    case 'aimed':
    case 'fan':
    case 'stream': {
      const aimBase = ed.pattern === 'fan' ? base : (ed.aim === false ? base : toPlayer + (ed.rot ?? 0) * DEG * shot);
      for (let k = 0; k < count; k++) {
        const a = count === 1 ? aimBase : aimBase - spread / 2 + (spread * k) / (count - 1);
        shoot(w, x, y, a, ed, kind, owner, shot);
      }
      break;
    }
    case 'wave': {
      const a0 = base + Math.sin(shot * (ed.freq ?? 0.35)) * spread * 0.5;
      const fanW = 14 * DEG;
      for (let k = 0; k < count; k++) {
        const a = count === 1 ? a0 : a0 - fanW / 2 + (fanW * k) / (count - 1);
        shoot(w, x, y, a, ed, kind, owner, shot);
      }
      break;
    }
    case 'wall': {
      // A full-height column; the hole is either at the player (aim) or random.
      const gap = ed.gap ?? 3;
      const n = count > 1 ? count : 16;
      const stepY = (H - 8) / (n - 1);
      const holeCenter = ed.aim ? (w.player.y - 4) / stepY : w.rng.range(gap, n - gap);
      const holeStart = Math.round(holeCenter - gap / 2);
      const a = (ed.angle ?? 180) * DEG;
      for (let k = 0; k < n; k++) {
        if (k >= holeStart && k < holeStart + gap) continue;
        // Walls start at the emitter's x but span the screen height.
        shoot(w, x, 4 + k * stepY, a, ed, kind, owner, shot);
      }
      break;
    }
    case 'spokes': {
      // `count` straight arms evenly around the base angle (rot turns them per shot: a rotating cross).
      // One aimed arm with a long `len` and a telegraph reads as a beam.
      const len = ed.len ?? 5;
      const step = (Math.PI * 2) / count;
      for (let k = 0; k < count; k++) {
        const a = base + k * step;
        for (let j = 0; j < len; j++) {
          const v = ed.speed * (0.55 + (0.45 * j) / Math.max(1, len - 1));
          const i = w.spawnEnemyBullet(x, y, Math.cos(a) * v, Math.sin(a) * v, kind, owner);
          if (i >= 0 && ed.acc) w.enemyBullets.acc[i] = ed.acc;
        }
      }
      break;
    }
    case 'beam': {
      // `count` lances fanned over `spread`; with `aim` the middle one points at the player.
      for (let k = 0; k < count; k++) {
        const a = count === 1 ? base : base - spread / 2 + (spread * k) / (count - 1);
        spawnBeam(w, owner, ed.ox ?? 0, ed.oy ?? 0, a, ed);
      }
      break;
    }
    case 'ring': {
      const gap = ed.gap ?? 0;
      const arc = (ed.arc ?? 360) * DEG;
      if (arc < Math.PI * 2) {
        // Cone: `count` bullets spread over the arc, the gap is the hole in the middle of the cone.
        const st = arc / count;
        for (let k = 0; k < count; k++) {
          const off = k - (count - 1) / 2;
          if (gap > 0 && Math.abs(off) < gap / 2) continue;
          shoot(w, x, y, base + off * st, ed, kind, owner, shot);
        }
        break;
      }
      const step = (Math.PI * 2) / count;
      // The hole points at the player so a ring is always passable.
      const holeStart = gap > 0 ? Math.round((toPlayer - base) / step - gap / 2) : 0;
      for (let k = 0; k < count; k++) {
        if (gap > 0 && (((k - holeStart) % count) + count) % count < gap) continue;
        shoot(w, x, y, base + k * step, ed, kind, owner, shot);
      }
      break;
    }
  }
}
