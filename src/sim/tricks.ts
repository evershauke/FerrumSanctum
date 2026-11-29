import { NO_SPAWN_R, BURST_SPEED_FACTOR, BURST_SPLIT_DEG, H, LOOP_BULLET_SPEED, RICOCHET_EDGE, TICK_HZ } from './tuning';
import { BulletColor, bulletKind } from './bullets';
import type { EmitterDef, TrickId } from './defs';
import type { World } from './world';

const DEG = Math.PI / 180;
export const Trick = { None: 0, Burst: 1, Wake: 2, Ricochet: 3, Sway: 4 } as const;
const CODE: Record<TrickId, number> = { burst: Trick.Burst, wake: Trick.Wake, ricochet: Trick.Ricochet, sway: Trick.Sway };

/** Marks the freshly fired bullet `i` with its emitter's trick. Odd volleys sway the other way, so volleys braid. */
export function armTrick(w: World, i: number, ed: EmitterDef, shot: number): void {
  if (!ed.trick) return;
  const b = w.enemyBullets;
  const t = CODE[ed.trick];
  const ticks = Math.round((ed.fuse ?? 1) * TICK_HZ);
  b.trick[i] = t;
  b.fuse[i] = ticks;
  if (t === Trick.Wake) b.val[i] = (ed.wake ?? ed.speed) * (w.loop > 1 ? LOOP_BULLET_SPEED : 1);
  if (t === Trick.Sway) {
    b.val[i] = ticks;
    b.fuse[i] = ticks >> 1; // the first swing is half as long, so the weave is centred on the firing line
    if (shot % 2) b.turn[i] = -b.turn[i];
  }
}

/** One tick of all tricks. Backwards, so splinters appended by a burst wait until the next tick. */
export function updateTricks(w: World): void {
  const b = w.enemyBullets;
  for (let i = b.count - 1; i >= 0; i--) {
    const t = b.trick[i];
    if (t === Trick.None) continue;
    if (t === Trick.Ricochet) {
      if ((b.y[i] <= RICOCHET_EDGE && b.vy[i] < 0) || (b.y[i] >= H - RICOCHET_EDGE && b.vy[i] > 0)) {
        b.vy[i] = -b.vy[i];
        b.trick[i] = Trick.None;
      }
      continue;
    }
    if (--b.fuse[i] > 0) continue;
    const color = b.kind[i] % 3;
    const size = (b.kind[i] / 3) | 0;
    if (t === Trick.Sway) {
      b.turn[i] = -b.turn[i];
      b.fuse[i] = b.val[i];
    } else if (t === Trick.Wake) {
      const dx = w.player.x - b.x[i];
      const dy = w.player.y - b.y[i];
      const d = Math.hypot(dx, dy) || 1;
      b.vx[i] = (dx / d) * b.val[i];
      b.vy[i] = (dy / d) * b.val[i];
      b.acc[i] = 0;
      b.kind[i] = bulletKind(size, BulletColor.Red);
      b.trick[i] = Trick.None;
    } else {
      const x = b.x[i];
      const y = b.y[i];
      const heading = Math.atan2(b.vy[i], b.vx[i]);
      const speed = Math.hypot(b.vx[i], b.vy[i]) * BURST_SPEED_FACTOR;
      const owner = b.owner[i];
      b.remove(i);
      // Same rule as for muzzles: nothing appears right on top of the ship.
      if (Math.hypot(x - w.player.x, y - w.player.y) < NO_SPAWN_R) continue;
      for (let k = -1; k <= 1; k++) {
        const a = heading + k * BURST_SPLIT_DEG * DEG;
        b.spawn(x, y, Math.cos(a) * speed, Math.sin(a) * speed, bulletKind(0, color), owner);
      }
    }
  }
}
