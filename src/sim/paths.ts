import { Ev } from '../core/events';
import { hasBeam } from './beams';
import type { Enemy } from './enemies';
import { BOSS_FLEE_SPEED, DT, H, HEIR_EVERY, HEIR_MIN_X, HEIR_STEP, TICK_HZ, W } from './tuning';
import type { World } from './world';

const LEAVE_ACC = 220; // px/s² when an enemy leaves after stopping
const RAM_SPEED = 230;
const BOSS_FOLLOW = 0.03; // per-tick smoothing towards the hover target

/** Sets the enemy's start position and travel direction from its spawn event. */
export function initPath(e: Enemy, pos: number): void {
  const sp = e.sp;
  const r = e.def.radius + 2;
  switch (sp.from ?? 'right') {
    case 'right': e.x = W + r; e.y = pos * H; e.dirX = -1; e.dirY = 0; break;
    case 'left': e.x = -r; e.y = pos * H; e.dirX = 1; e.dirY = 0; break;
    case 'top': e.x = pos * W; e.y = -r; e.dirX = 0; e.dirY = 1; break;
    case 'bottom': e.x = pos * W; e.y = H + r; e.dirX = 0; e.dirY = -1; break;
  }
  e.x0 = e.x;
  e.y0 = e.y;
  e.px = e.x;
  e.py = e.y;
}

/** Advances the enemy along its path. Closed-form in age so paths stay exact and deterministic. */
export function updatePath(w: World, e: Enemy): void {
  const sp = e.sp;
  const t = e.age / TICK_HZ;
  const speed = sp.speed ?? 60;
  switch (sp.path) {
    case 'linear':
      e.x = e.x0 + e.dirX * speed * t;
      e.y = e.y0 + e.dirY * speed * t;
      break;
    case 'sine': {
      const off = (sp.amp ?? 24) * Math.sin(Math.PI * 2 * (sp.freq ?? 0.5) * t);
      e.x = e.x0 + e.dirX * speed * t + Math.abs(e.dirY) * off; // offset is perpendicular to travel
      e.y = e.y0 + e.dirY * speed * t + Math.abs(e.dirX) * off;
      break;
    }
    case 'arc': {
      const c = 0.5 * (sp.amp ?? 40) * t * t;
      e.x = e.x0 + e.dirX * speed * t + (e.dirX === 0 ? c : 0);
      e.y = e.y0 + e.dirY * speed * t + (e.dirY === 0 ? c : 0);
      break;
    }
    case 'chase': {
      // Moves along the travel axis and steers towards the player on the other one.
      const steer = (sp.amp ?? 30) * DT;
      if (e.dirX !== 0) {
        e.x += e.dirX * speed * DT;
        e.y += Math.max(-steer, Math.min(steer, w.player.y - e.y));
      } else {
        e.y += e.dirY * speed * DT;
        e.x += Math.max(-steer, Math.min(steer, w.player.x - e.x));
      }
      break;
    }
    case 'stop': {
      const target = sp.stop ?? 0.7;
      const start = e.dirX !== 0 ? e.x0 : e.y0;
      const end = target * (e.dirX !== 0 ? W : H);
      const dist = Math.abs(end - start);
      const enterT = (2 * dist) / speed; // decelerates linearly to zero
      const waitT = sp.wait ?? 3;
      let s: number;
      if (t < enterT) {
        const u = 1 - t / enterT;
        s = dist * (1 - u * u);
      } else s = dist;
      e.x = e.x0 + e.dirX * s;
      e.y = e.y0 + e.dirY * s;
      if (t > enterT + waitT) {
        const lt = t - enterT - waitT;
        const d = 0.5 * LEAVE_ACC * lt * lt;
        const leave = sp.leave ?? (e.dirX !== 0 ? (e.y0 < H / 2 ? 'up' : 'down') : e.dirY > 0 ? 'up' : 'down');
        if (leave === 'up') e.y -= d;
        else if (leave === 'down') e.y += d;
        else if (leave === 'left') e.x -= d;
        else e.x += d;
        e.leaving = true;
      }
      break;
    }
    case 'ram': {
      if (e.leaving) {
        e.x += e.dirX * RAM_SPEED * DT;
        e.y += e.dirY * RAM_SPEED * DT;
        break;
      }
      const start = e.dirX !== 0 ? e.x0 : e.y0;
      const dist = Math.abs((sp.stop ?? 0.8) * (e.dirX !== 0 ? W : H) - start);
      const enterT = (2 * dist) / speed;
      const u = Math.max(0, 1 - t / enterT);
      const s = dist * (1 - u * u);
      e.x = e.x0 + e.dirX * s;
      e.y = e.y0 + e.dirY * s;
      if (t < enterT) break;
      const hold = sp.wait ?? 0.8;
      e.charge = Math.min(1, (t - enterT) / hold);
      if (e.age === Math.ceil(enterT * TICK_HZ)) w.events.push(Ev.Telegraph, e.x, e.y, e.def.radius);
      if (t >= enterT + hold) {
        // The aim is locked here: stepping aside dodges the charge.
        const dx = w.player.x - e.x;
        const dy = w.player.y - e.y;
        const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
        e.dirX = dx / d;
        e.dirY = dy / d;
        e.charge = 0;
        e.leaving = true;
      }
      break;
    }
    case 'boss': {
      if (w.heir && e.def.id === 'heir' && !e.fleeing) {
        followHeir(w.heir.d, e);
        break;
      }
      // Holds still while a lance is out, so the warning line shows exactly where it will burn.
      if (!e.fleeing && hasBeam(w, e.uid)) break;
      const ph = e.def.boss!.phases[e.phase];
      const tx = (ph.x ?? 0.78) * W + (ph.ampX ?? 0) * Math.sin(Math.PI * 2 * (ph.freqX ?? 0.1) * t);
      const ty = (ph.y ?? 0.5) * H + (ph.ampY ?? 40) * Math.sin(Math.PI * 2 * (ph.freqY ?? 0.15) * t);
      const k = e.fleeing ? 0 : BOSS_FOLLOW;
      e.x += (tx - e.x) * k + (e.fleeing ? BOSS_FLEE_SPEED * DT : 0);
      e.y += (ty - e.y) * k;
      break;
    }
  }
}

/** The predecessor flies the winner's own path, mirrored to the boss side; during its entrance it holds still. */
function followHeir(d: readonly number[], e: Enemy): void {
  if (e.pause > 0) return;
  const i = (Math.floor(e.phaseTicks / HEIR_EVERY) % (d.length / 2)) * 2;
  const tx = Math.max(HEIR_MIN_X, Math.min(W - 20, W - d[i]));
  const ty = Math.max(14, Math.min(H - 14, d[i + 1]));
  e.x += Math.max(-HEIR_STEP, Math.min(HEIR_STEP, tx - e.x));
  e.y += Math.max(-HEIR_STEP, Math.min(HEIR_STEP, ty - e.y));
}
