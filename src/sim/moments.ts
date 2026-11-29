import { Ev } from '../core/events';
import type { HazardDef, MomentDef } from './defs';
import { BANNER_TICKS, H, TICK_HZ, W } from './tuning';
import type { World } from './world';

export const HAZARD_OFF = 0;
export const HAZARD_WARN = 1;
export const HAZARD_LIVE = 2;

/** Rectangle written by `hazardAt` (one shared scratch object: no allocations per tick). */
export const hazardRect = { x: 0, y: 0, w: 0, h: 0 };

/** State of a part `s` seconds into its moment; fills `hazardRect` unless it is off. */
export function hazardAt(p: HazardDef, s: number): number {
  if (s < p.at) return HAZARD_OFF;
  const u = s - p.at - p.warn;
  const k = p.keys;
  if (u >= k[k.length - 1][0]) return HAZARD_OFF;
  let i = 1;
  while (i < k.length - 1 && u > k[i][0]) i++;
  const a = k[i - 1];
  const b = k[i];
  const f = u <= 0 ? 0 : (u - a[0]) / (b[0] - a[0]);
  hazardRect.x = a[1] + (b[1] - a[1]) * f;
  hazardRect.y = a[2] + (b[2] - a[2]) * f;
  hazardRect.w = a[3] + (b[3] - a[3]) * f;
  hazardRect.h = a[4] + (b[4] - a[4]) * f;
  return u < 0 ? HAZARD_WARN : HAZARD_LIVE;
}

/** Distance of (x, y) to the nearest part that is lethal `ahead` ticks from now; negative inside. */
export function hazardDistance(w: World, x: number, y: number, ahead = 0): number {
  const m = w.moment;
  let best = 1e9;
  if (!m) return best;
  const s = (w.momentTick + ahead) / TICK_HZ;
  for (let i = 0; i < m.parts.length; i++) {
    if (hazardAt(m.parts[i], s) !== HAZARD_LIVE) continue;
    const r = hazardRect;
    const dx = Math.max(r.x - x, x - r.x - r.w);
    const dy = Math.max(r.y - y, y - r.y - r.h);
    const d = dx > 0 && dy > 0 ? Math.sqrt(dx * dx + dy * dy) : Math.max(dx, dy);
    if (d < best) best = d;
  }
  return best;
}

export function startMoment(w: World, def: MomentDef): void {
  w.moment = def;
  w.momentTick = 0;
  w.banner = def.banner;
  w.bannerTicks = BANNER_TICKS;
  w.bannerWarning = true;
  w.events.push(Ev.Warning, 0, 0);
  w.events.push(Ev.Moment, W / 2, H / 2);
}

export function updateMoment(w: World): void {
  const m = w.moment;
  if (!m) return;
  const prev = w.momentTick / TICK_HZ;
  const now = ++w.momentTick / TICK_HZ;
  if (now >= m.length) {
    w.moment = null;
    return;
  }
  for (let i = 0; i < m.parts.length; i++) {
    const p = m.parts[i];
    const at = p.at + p.warn;
    if (p.strike && prev < at && now >= at && hazardAt(p, now) === HAZARD_LIVE) w.events.push(Ev.BeamFire, W - 24, hazardRect.y + hazardRect.h / 2, Math.PI);
  }
}
