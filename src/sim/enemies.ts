import { Ev } from '../core/events';
import { ENEMIES } from '../data/enemies';
import type { EmitterDef, EnemyDef, SpawnEvent } from './defs';
import { initPath, updatePath } from './paths';
import { BulletColor, bulletKind } from './bullets';
import { firePattern } from './patterns';
import {
  BIG_KILL_RADIUS, BOSS_CLEAN_BONUS, BOSS_ENTER_TICKS, BOSS_PHASE_BONUS, CLEAN_BANNER_TICKS, BOSS_PHASE_PAUSE_TICKS, ENEMY_FLASH_TICKS, HIT_SCORE,
  ENEMY_MAX_AGE_TICKS, GRACE_TICKS, H, HITSTOP_BIG, HITSTOP_BOSS, MAX_EMITTERS, REPAIR_MIN_DROPS, REVENGE_SPEED, TICK_HZ, TIMEOUT_BANNER_TICKS, W, secToTicks,
  SHUTTER_WARN_TICKS, SHIELD_DX, SHIELD_HALF, TETHER_ARM_TICKS, HEIR_PAUSE_TICKS, HEIR_SHARE,
} from './tuning';
import type { World } from './world';

const BOSS_SPAWN: SpawnEvent = { t: 0, spawn: '', path: 'boss', from: 'right', pos: 0.5 };
const NO_EMITTERS: EmitterDef[] = [];
const DEG = Math.PI / 180;
/** One shared spawn event per splitting enemy type (created on first death, never per frame). */
const SPLIT_SP = new Map<EnemyDef, SpawnEvent>();

/** Pooled enemy (also bosses). Few and complex, so plain objects instead of SoA. */
export class Enemy {
  active = false;
  uid = 0;
  def!: EnemyDef;
  sp: SpawnEvent = BOSS_SPAWN;
  x = 0;
  y = 0;
  px = 0;
  py = 0;
  x0 = 0;
  y0 = 0;
  dirX = -1;
  dirY = 0;
  hp = 0;
  /** Part of the phase HP this fight uses (below 1 only for the Pontifex phase a predecessor takes over). */
  share = 1;
  /** Ticks since spawn. */
  age = 0;
  /** Ticks since the center entered the screen, -1 before. */
  onScreen = -1;
  /** Hit flash ticks left (renderer: white flash + jitter). */
  flash = 0;
  /** 0..1 telegraph glow before a strong volley. */
  glow = 0;
  /** 0..1 wind-up before a ram (path 'ram'). */
  charge = 0;
  leaving = false;
  /** Boss ran out of time and flies off. */
  fleeing = false;
  /** Cannot be damaged right now (renderer: no flash on hit). */
  invuln = false;
  /** Index in the spawn group. */
  member = 0;
  /** Other end of the chain (set on both ends), null once either one is gone. */
  mate: Enemy | null = null;
  /** Ticks the chain has been arming; counts on the second end only, lethal at TETHER_ARM_TICKS. */
  tether = 0;
  // Boss state
  phase = 0;
  phaseTicks = 0;
  /** stageMisses + stageBombs when the current phase began (clean-phase bonus). */
  phaseFaults = 0;
  pause = 0;
  // Emitters
  emit: EmitterDef[] = NO_EMITTERS;
  readonly cool = new Int32Array(MAX_EMITTERS);
  readonly shots = new Int32Array(MAX_EMITTERS);
  readonly burstLeft = new Int32Array(MAX_EMITTERS);
  readonly burstCd = new Int32Array(MAX_EMITTERS);

  get isBoss(): boolean {
    return this.def.boss !== undefined;
  }

  /** Phase time left in seconds (bosses). */
  get phaseTimeLeft(): number {
    const ph = this.def.boss?.phases[this.phase];
    return ph ? Math.max(0, ph.time - this.phaseTicks / TICK_HZ) : 0;
  }

  get maxHp(): number {
    return this.def.boss ? this.def.boss.phases[this.phase].hp * this.share : this.def.hp;
  }
}

function setEmitters(e: Enemy, list: EmitterDef[]): void {
  e.emit = list;
  for (let i = 0; i < list.length && i < MAX_EMITTERS; i++) {
    e.cool[i] = secToTicks(list[i].delay ?? 0.4 + 0.15 * i);
    e.shots[i] = 0;
    e.burstLeft[i] = 0;
    e.burstCd[i] = 0;
  }
}

export function spawnEnemy(w: World, def: EnemyDef, sp: SpawnEvent | null, member: number): Enemy | null {
  let e: Enemy | null = null;
  for (let i = 0; i < w.enemies.length; i++) {
    if (!w.enemies[i].active) {
      e = w.enemies[i];
      break;
    }
  }
  if (!e) return null;
  e.active = true;
  w.nextUid = (w.nextUid % 65535) + 1;
  e.uid = w.nextUid;
  e.def = def;
  e.sp = sp ?? BOSS_SPAWN;
  e.share = 1;
  e.hp = def.boss ? def.boss.phases[0].hp : def.hp;
  e.age = 0;
  e.onScreen = -1;
  e.flash = 0;
  e.glow = 0;
  e.charge = 0;
  e.leaving = false;
  e.fleeing = false;
  e.invuln = false;
  e.member = member;
  e.mate = null;
  e.tether = 0;
  if (def.tether && member % 2 === 1) {
    for (let i = 0; i < w.enemies.length; i++) {
      const o = w.enemies[i];
      if (o !== e && o.active && o.def === def && o.sp === e.sp && o.member === member - 1) {
        e.mate = o;
        o.mate = e;
        break;
      }
    }
  }
  e.phase = 0;
  e.phaseTicks = 0;
  e.phaseFaults = w.scoring.stageMisses + w.scoring.stageBombs;
  e.pause = 0;
  const pos = e.sp.pos;
  const p = (Array.isArray(pos) ? pos[member % pos.length] : (pos ?? 0.5)) + (e.sp.step ?? 0) * member;
  initPath(e, p);
  setEmitters(e, def.boss ? def.boss.phases[0].emitters : (e.sp.emitters ?? def.emitters));
  if (def.boss) w.boss = e;
  w.events.push(Ev.EnemySpawn, e.x, e.y, def.radius);
  return e;
}

function deactivate(w: World, e: Enemy): void {
  e.active = false;
  if (w.boss === e) w.boss = null;
  if (e.mate) {
    // The chain snaps; the survivor is a harmless drone.
    e.mate.mate = null;
    e.mate.charge = 0;
    e.mate.tether = 0;
    e.mate = null;
  }
}

/** True while the chain from `e` to its mate is lethal (only ever true for one of the two ends). */
export const tetherLive = (e: Enemy): boolean => e.mate !== null && e.tether >= TETHER_ARM_TICKS;

/** Distance of (x, y) to the segment a–b. */
export function segmentDistance(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(ax + dx * u - x, ay + dy * u - y);
}

/** Arms the chain once both ends are on screen; both ends glow while it charges. */
function updateTether(w: World, e: Enemy): void {
  const m = e.mate!;
  if (e.onScreen < 0 || m.onScreen < 0 || e.tether >= TETHER_ARM_TICKS) return;
  if (e.tether++ === 0) w.events.push(Ev.Telegraph, e.x, e.y, e.def.radius);
  e.charge = m.charge = e.tether < TETHER_ARM_TICKS ? e.tether / TETHER_ARM_TICKS : 0;
}

/** Armoured lid cycle; the glow before it opens reuses the ram wind-up field. */
function updateShutter(w: World, e: Enemy, s: NonNullable<EnemyDef['shutter']>): void {
  const closed = secToTicks(s.closed);
  const t = e.onScreen < 0 ? 0 : e.onScreen % (closed + secToTicks(s.open));
  e.invuln = t < closed;
  const left = closed - t;
  e.charge = e.invuln && left <= SHUTTER_WARN_TICKS ? 1 - left / SHUTTER_WARN_TICKS : 0;
  if (left === SHUTTER_WARN_TICKS) w.events.push(Ev.Telegraph, e.x, e.y, e.def.radius);
}

const inside = (e: Enemy): boolean => e.x >= 0 && e.x <= W && e.y >= 0 && e.y <= H;

/** Angle (rad) of an orbiting gun pod `ticks` after the phase began; shared with collision and renderer. */
export function orbitAngle(o: { at: number; speed: number }, ticks: number): number {
  return (o.at + (o.speed * ticks) / TICK_HZ) * DEG;
}

function fire(w: World, e: Enemy, i: number): void {
  const ed = e.emit[i];
  let x = e.x + (ed.ox ?? 0);
  let y = e.y + (ed.oy ?? 0);
  let heading: number | undefined;
  if (ed.orbit) {
    heading = orbitAngle(ed.orbit, e.phaseTicks);
    x += Math.cos(heading) * ed.orbit.r;
    y += Math.sin(heading) * ed.orbit.r;
    // A pod that has swung off screen stays silent (the shot counter still runs).
    if (x < 0 || x > W || y < 0 || y > H) {
      e.shots[i]++;
      return;
    }
  }
  firePattern(w, x, y, ed, e.shots[i]++, e.uid, heading);
  w.events.push(Ev.EnemyFire, e.x, e.y, ed.color ?? 0);
}

function updateEmitters(w: World, e: Enemy): void {
  e.glow = e.charge;
  const canFire = e.onScreen >= GRACE_TICKS && inside(e) && !e.leaving && !e.invuln && w.player.lives > 0;
  if (!canFire) return;
  for (let i = 0; i < e.emit.length && i < MAX_EMITTERS; i++) {
    const ed = e.emit[i];
    if (e.burstLeft[i] > 0) {
      if (--e.burstCd[i] <= 0) {
        fire(w, e, i);
        e.burstLeft[i]--;
        e.burstCd[i] = secToTicks(ed.burstGap ?? 0.08);
      }
      continue;
    }
    if (ed.telegraph) {
      const tele = secToTicks(ed.telegraph);
      if (e.cool[i] === tele) w.events.push(Ev.Telegraph, e.x, e.y, e.def.radius);
      if (e.cool[i] <= tele) e.glow = Math.max(e.glow, 1 - e.cool[i] / tele);
    }
    if (--e.cool[i] <= 0) {
      e.cool[i] = secToTicks(ed.every);
      fire(w, e, i);
      e.burstLeft[i] = (ed.burst ?? 1) - 1;
      e.burstCd[i] = secToTicks(ed.burstGap ?? 0.08);
    }
  }
}

function updateBoss(w: World, e: Enemy): void {
  const phases = e.def.boss!.phases;
  const entering = e.age < BOSS_ENTER_TICKS;
  if (e.pause > 0) e.pause--;
  else if (!entering && !e.fleeing) {
    e.phaseTicks++;
    if (e.phaseTicks / TICK_HZ > phases[e.phase].time) {
      // Timed out: next phase without bonus, or fly away on the last one.
      w.cancelBullets(e.uid, false);
      const last = e.phase + 1 >= phases.length;
      w.events.push(Ev.BossTimeout, e.x, e.y, last ? 1 : 0);
      w.banner = last ? 'banner.escaped' : 'banner.timeout';
      w.bannerTicks = TIMEOUT_BANNER_TICKS;
      w.bannerWarning = false;
      if (!last) nextPhase(w, e, false);
      else {
        w.scoring.stageEscapes++;
        e.fleeing = true;
        setEmitters(e, NO_EMITTERS);
      }
    }
  }
  e.invuln = entering || e.pause > 0 || e.fleeing;
}

export function nextPhase(w: World, e: Enemy, bonus: boolean): void {
  const phases = e.def.boss!.phases;
  e.phase++;
  e.phaseTicks = 0;
  e.pause = BOSS_PHASE_PAUSE_TICKS;
  e.share = w.heir && e.def.id === 'pontifex' && e.phase === phases.length - 1 ? HEIR_SHARE : 1;
  e.hp = e.maxHp;
  setEmitters(e, phases[e.phase].emitters);
  w.events.push(Ev.BossPhase, e.x, e.y, phases.length - e.phase);
  if (bonus) {
    w.cancelBullets(0, true);
    w.scoring.addFlat(w, BOSS_PHASE_BONUS * (e.phase), e.x, e.y);
    w.freezeTicks = HITSTOP_BIG * 2;
    w.spawnRepair(e.x, e.y);
    if (w.scoring.stageMisses + w.scoring.stageBombs === e.phaseFaults) {
      w.scoring.addFlat(w, BOSS_CLEAN_BONUS * e.phase, e.x, e.y + 14);
      w.banner = 'banner.clean';
      w.bannerTicks = CLEAN_BANNER_TICKS;
      w.bannerWarning = false;
      w.events.push(Ev.PhaseClean, e.x, e.y, e.phase);
    }
  }
  e.phaseFaults = w.scoring.stageMisses + w.scoring.stageBombs;
}

/** The beaten Pontifex rises as the ship that won last time. Same enemy slot, so the stage keeps waiting. */
export function becomeHeir(w: World, e: Enemy): void {
  e.def = ENEMIES.heir;
  e.share = 1;
  e.phase = 0;
  e.phaseTicks = 0;
  e.pause = HEIR_PAUSE_TICKS;
  e.hp = e.def.boss!.phases[0].hp;
  setEmitters(e, e.def.boss!.phases[0].emitters);
  e.phaseFaults = w.scoring.stageMisses + w.scoring.stageBombs;
  w.cancelBullets(0, true);
  w.freezeTicks = HITSTOP_BOSS;
  w.spawnRepair(e.x, e.y);
  w.events.push(Ev.BossPhase, e.x, e.y, 1);
  w.banner = 'banner.heir';
  w.bannerTicks = HEIR_PAUSE_TICKS;
  w.bannerWarning = true;
}

export function updateEnemies(w: World): void {
  for (let i = 0; i < w.enemies.length; i++) {
    const e = w.enemies[i];
    if (!e.active) continue;
    e.px = e.x;
    e.py = e.y;
    e.age++;
    if (e.flash > 0) e.flash--;
    updatePath(w, e);
    if (e.def.boss) updateBoss(w, e);
    if (e.onScreen >= 0) e.onScreen++;
    else if (inside(e)) e.onScreen = 0;

    const r = e.def.radius + 16;
    const out = e.x < -r || e.x > W + r || e.y < -r || e.y > H + r;
    // The age limit is a safety net for stragglers; bosses leave only through their own phase timers.
    if ((out && (e.onScreen >= 0 || e.fleeing)) || (!e.def.boss && e.age > ENEMY_MAX_AGE_TICKS)) {
      deactivate(w, e); // flew away: no score
      continue;
    }
    if (e.def.shutter) updateShutter(w, e, e.def.shutter);
    if (e.mate && e.member % 2 === 1) updateTether(w, e);
    updateEmitters(w, e);
  }
}

/** Applies damage; returns false if the enemy ignored it (invulnerable or not on screen yet). */
export function damageEnemy(w: World, e: Enemy, dmg: number): boolean {
  if (e.invuln || e.onScreen < 0) return false;
  e.hp -= dmg;
  e.flash = ENEMY_FLASH_TICKS;
  w.scoring.add(w, HIT_SCORE * dmg * w.scoring.mult);
  if (e.hp > 0) return true;
  if (e.def.boss && e.phase + 1 < e.def.boss.phases.length) nextPhase(w, e, true);
  else if (w.heir && e.def.id === 'pontifex') becomeHeir(w, e);
  else killEnemy(w, e);
  return true;
}

export function killEnemy(w: World, e: Enemy): void {
  const def = e.def;
  w.scoring.onKill(w, e);
  if (def.boss) {
    w.cancelBullets(0, true);
    w.events.push(Ev.BossKilled, e.x, e.y, def.radius);
    w.freezeTicks = HITSTOP_BOSS;
  } else {
    if (!def.popcorn) w.cancelBullets(e.uid, true);
    w.events.push(Ev.EnemyKilled, e.x, e.y, def.radius);
    if (def.shield) w.events.push(Ev.ShieldDown, e.x + SHIELD_DX, e.y, SHIELD_HALF);
    if (def.radius >= BIG_KILL_RADIUS) w.freezeTicks = Math.max(w.freezeTicks, HITSTOP_BIG);
    if (w.loop > 1) {
      // Second loop: every kill answers with one slow aimed bullet (speed already scaled by spawnEnemyBullet).
      const dx = w.player.x - e.x;
      const dy = w.player.y - e.y;
      const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
      w.spawnEnemyBullet(e.x, e.y, (dx / d) * REVENGE_SPEED, (dy / d) * REVENGE_SPEED, bulletKind(1, BulletColor.Violet));
    }
  }
  for (let k = 0; k < (def.drops ?? 0); k++) w.spawnItem(e.x + w.rng.range(-8, 8), e.y + w.rng.range(-8, 8));
  if ((def.drops ?? 0) >= REPAIR_MIN_DROPS) w.spawnRepair(e.x, e.y);
  if (def.split) splitEnemy(w, e, def.split);
  if (def.deathShot && inside(e)) firePattern(w, e.x, e.y, def.deathShot, 0, 0);
  deactivate(w, e);
}

/** Children burst out of the dead enemy on straight 'linear' paths (see EnemyDef.split). */
function splitEnemy(w: World, e: Enemy, sl: NonNullable<EnemyDef['split']>): void {
  let sp = SPLIT_SP.get(e.def);
  if (!sp) {
    sp = { t: 0, spawn: sl.spawn, path: 'linear', speed: sl.speed, emitters: NO_EMITTERS };
    SPLIT_SP.set(e.def, sp);
  }
  const child = ENEMIES[sl.spawn];
  const arc = sl.arc ?? 360;
  const full = arc >= 360;
  for (let k = 0; k < sl.n; k++) {
    const c = spawnEnemy(w, child, sp, k);
    if (!c) return;
    const u = full ? k / sl.n : sl.n > 1 ? k / (sl.n - 1) - 0.5 : 0;
    const a = ((sl.angle ?? 180) + u * arc) * DEG;
    c.dirX = Math.cos(a);
    c.dirY = Math.sin(a);
    c.x = c.x0 = c.px = e.x + c.dirX * 3;
    c.y = c.y0 = c.py = e.y + c.dirY * 3;
  }
}
