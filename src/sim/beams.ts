import { Ev } from '../core/events';
import type { EmitterDef } from './defs';
import { DT, secToTicks } from './tuning';
import type { World } from './world';

export const BEAM_CAP = 8;
/** Visible half width in px by emitter size; the hit area is narrower (BEAM_HIT_FACTOR). */
const BEAM_HALF = [3, 5, 8];
export const BEAM_HIT_FACTOR = 0.7;
const DEG = Math.PI / 180;

/** Boss lance: a thin warning line first, then a lethal ray from the owner to the screen edge. */
export class Beam {
  active = false;
  owner = 0;
  ox = 0;
  oy = 0;
  x = 0;
  y = 0;
  px = 0;
  py = 0;
  angle = 0;
  pangle = 0;
  /** Sweep in rad/s while lethal. */
  turn = 0;
  half = 0;
  /** Warning ticks left; lethal once 0. */
  warn = 0;
  warnTotal = 1;
  live = 0;
  grazed = false;
}

export function spawnBeam(w: World, owner: number, ox: number, oy: number, angle: number, ed: EmitterDef): void {
  let k = 0;
  while (k < w.enemies.length && !(w.enemies[k].active && w.enemies[k].uid === owner)) k++;
  const e = w.enemies[k];
  if (!e) return;
  for (let i = 0; i < w.beams.length; i++) {
    const b = w.beams[i];
    if (b.active) continue;
    b.active = true;
    b.owner = owner;
    b.ox = ox;
    b.oy = oy;
    b.x = b.px = e.x + ox;
    b.y = b.py = e.y + oy;
    b.angle = b.pangle = angle;
    b.turn = (ed.turn ?? 0) * DEG;
    b.half = BEAM_HALF[ed.size ?? 1];
    b.warn = b.warnTotal = secToTicks(ed.warn ?? 1);
    b.live = secToTicks(ed.hold ?? 0.8);
    b.grazed = false;
    w.events.push(Ev.Telegraph, b.x, b.y, e.def.radius);
    return;
  }
}

export function hasBeam(w: World, owner: number): boolean {
  for (let i = 0; i < w.beams.length; i++) if (w.beams[i].active && w.beams[i].owner === owner) return true;
  return false;
}

/** Removes the beams of one enemy (owner uid) or all (owner 0). */
export function cancelBeams(w: World, owner: number): void {
  for (let i = 0; i < w.beams.length; i++) if (owner === 0 || w.beams[i].owner === owner) w.beams[i].active = false;
}

export function updateBeams(w: World): void {
  for (let i = 0; i < w.beams.length; i++) {
    const b = w.beams[i];
    if (!b.active) continue;
    let k = 0;
    while (k < w.enemies.length && !(w.enemies[k].active && w.enemies[k].uid === b.owner)) k++;
    const e = w.enemies[k];
    if (!e || e.leaving || e.fleeing) {
      b.active = false;
      continue;
    }
    b.px = b.x;
    b.py = b.y;
    b.pangle = b.angle;
    b.x = e.x + b.ox;
    b.y = e.y + b.oy;
    if (b.warn > 0) {
      if (--b.warn === 0) w.events.push(Ev.BeamFire, b.x, b.y, b.angle);
    } else {
      b.angle += b.turn * DT;
      if (--b.live <= 0) b.active = false;
    }
  }
}

/** Distance of (x, y) to the centre line of a ray from (bx, by); behind the origin = distance to the origin. */
export function rayDistance(x: number, y: number, bx: number, by: number, angle: number): number {
  const dx = x - bx;
  const dy = y - by;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  if (dx * c + dy * s < 0) return Math.sqrt(dx * dx + dy * dy);
  return Math.abs(dx * s - dy * c);
}
