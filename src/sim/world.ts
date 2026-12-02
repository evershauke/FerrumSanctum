import { Action, type InputState } from '../core/input';
import { Ev, EventQueue } from '../core/events';
import { Rng } from '../core/rng';
import { STAGES } from '../data/stages';
import { SHIP_CLASSES } from '../data/ships';
import { fits, PACKAGES } from '../data/upgrades';
import { Beam, BEAM_CAP, BEAM_HIT_FACTOR, cancelBeams, rayDistance, updateBeams } from './beams';
import { BulletStore, updateEnemyBullets, type BulletHitResult } from './bullets';
import type { Heir } from './heir';
import type { MomentDef, PackageDef, PackageId, StageDef, UpgradeId } from './defs';
import { damageEnemy, Enemy, orbitAngle, segmentDistance, tetherLive, updateEnemies } from './enemies';
import { hazardDistance, updateMoment } from './moments';
import { updateTricks } from './tricks';
import { Player, ShotKind } from './player';
import { Scoring, stageRank, vowFactor } from './scoring';
import { StageRunner } from './stage-runner';
import { stressStep } from './stress';
import { HITSTOP_HIT,
  BOMB_DPS, BOMB_LEFT_BONUS, DT, ENEMY_BULLET_CAP, ENEMY_CAP, EVENT_CAP, GRAZE_CHARGE_FULL, GRAZE_R, H, INVULN_TICKS, PULSE_R, SHIELD_DX, SHIELD_HALF, SHIELD_MAX, UPGRADE_DMG_FACTOR,
  REPAIR_FULL_SCORE, ITEM_CAP, ITEM_COLLECT_R, ITEM_DELAY_TICKS, ITEM_HOMING_ACC, ITEM_MAX_SPEED, ITEM_SIDE_DAMP, ITEM_STAGGER_MAX, ITEM_STAGGER_TICKS, LIVES_START, NO_BOMB_BONUS,
  NO_MISS_BONUS, NO_SPAWN_R, PLAYER_HITBOX_R, PLAYER_SHOT_CAP, RESPAWN_TICKS, LASER_DMG, LASER_HALF, LASER_SPARK_TICKS, SEEK_LIFE_TICKS, SEEK_RANGE, SEEK_SPEED, SEEK_TURN, SHOT_R, SHOT_R_HEAVY, STAGE_CLEAR_DELAY_TICKS, W,
  DEATHBOMB_TICKS, LOOP_BULLET_SPEED, HAZARD_INSET, POD_HIT_R, TETHER_HALF,
} from './tuning';

/** Item kinds in `items.kind`: 0 = score item. */
export const ITEM_REPAIR = 1;

/** Vow bits (see VOW_BONUS in tuning). */
export const Vow = { NoBomb: 1, NoArmor: 2, FocusOnly: 4 } as const;
/** What a package gives under the vows of a run: a vow drops the part that would hand the forsworn thing back. */
export function partsOf(k: PackageDef, vows: number): UpgradeId[] {
  return k.parts.filter((id) => !(id === 'bombs' && vows & Vow.NoBomb) && !(id === 'shield' && vows & Vow.NoArmor));
}

export type WorldState = 'play' | 'clear' | 'gameover';

export interface StageResult {
  stage: number;
  stageScore: number;
  grazes: number;
  maxMult: number;
  stageMaxMult: number;
  rank: string;
  noMissBonus: number;
  noBombBonus: number;
  bombBonus: number;
}

export class World {
  tick = 0;
  /** x where the player's laser ends this tick; 0 = no laser. */
  laserEnd = 0;
  readonly rng: Rng;
  readonly events = new EventQueue(EVENT_CAP);
  readonly player = new Player();
  readonly scoring = new Scoring();
  readonly enemyBullets = new BulletStore(ENEMY_BULLET_CAP);
  readonly playerShots = new BulletStore(PLAYER_SHOT_CAP);
  readonly items = new BulletStore(ITEM_CAP);
  readonly enemies: Enemy[] = [];
  readonly beams: Beam[] = [];
  nextUid = 0;
  bombQueued = false;
  /** Active boss for the HUD, or null. */
  boss: Enemy | null = null;

  state: WorldState = 'play';
  stageIndex = 0;
  stage: StageRunner | null = null;
  /** Timelines this run plays through: the campaign, or the boss rush. */
  stages: readonly StageDef[] = STAGES;
  result: StageResult | null = null;
  /** Number of continues used (a continued run does not count for highscores). */
  continues = 0;
  /** Vows of this run (bit mask), set before the first stage. */
  vows = 0;
  /** The predecessor this run faces after the Pontifex (set before the first stage; null = none). */
  heir: Heir | null = null;
  /** 1 = first run through all stages, 2 = harder second loop after a win. */
  loop = 1;
  /** Presentation hints set by the stage timeline. */
  bg = '';
  music = '';
  banner = '';
  /** Latest scenery request; the renderer spawns a set piece whenever `scenerySeq` changes. */
  scenery = '';
  sceneryY = 0.5;
  scenerySeq = 0;
  bannerTicks = 0;
  bannerWarning = false;
  /** Running stage moment and ticks since it began (sim/moments.ts). */
  moment: MomentDef | null = null;
  momentTick = 0;

  /** Ticks the simulation stays frozen (hitstop). */
  freezeTicks = 0;
  private clearTimer = -1;

  /** Stress test (`?stress`): number of active emitters, no stage. */
  stressLevel = 0;
  totalHits = 0;

  private readonly shieldX = new Float32Array(SHIELD_MAX);
  private readonly shieldY = new Float32Array(SHIELD_MAX);
  private readonly hitResult: BulletHitResult = { hits: 0, grazes: 0, gx: 0, gy: 0, hx: 0, hy: 0, hvx: 0, hvy: 0, hkind: 0 };

  constructor(seed: number) {
    this.rng = new Rng(seed);
    for (let i = 0; i < ENEMY_CAP; i++) this.enemies.push(new Enemy());
    for (let i = 0; i < BEAM_CAP; i++) this.beams.push(new Beam());
  }

  get totalGrazes(): number {
    return this.scoring.grazes;
  }

  /** Call after setClass and before the first startStage. */
  setVows(vows: number): void {
    const p = this.player;
    this.vows = vows;
    this.scoring.factor = vowFactor(vows);
    if (vows & Vow.NoBomb) p.bombs = p.maxBombs = 0;
    if (vows & Vow.NoArmor) p.shield = p.shieldMax = 0;
    p.focusOnly = (vows & Vow.FocusOnly) !== 0;
  }

  startStage(index: number, startS = 0): void {
    this.stageIndex = index;
    this.moment = null;
    this.stage = new StageRunner(this.stages[index], this, startS);
    this.state = 'play';
    this.result = null;
    this.clearTimer = -1;
    this.boss = null;
    for (const e of this.enemies) e.active = false;
    this.enemyBullets.clear();
    this.playerShots.clear();
    cancelBeams(this, 0);
    this.banner = this.stages[index].name;
    this.bannerTicks = 240;
    this.bannerWarning = false;
    const s = this.scoring;
    s.stageMisses = s.stageBombs = s.stageGrazes = s.stageEscapes = 0;
    s.stageMaxMult = s.mult;
    s.stageStartScore = s.score;
    this.player.bombs = this.player.maxBombs;
    this.player.shield = this.player.shieldMax;
  }

  /** Three different packages the player can still take (at least one rather defensive), from the world RNG. */
  offerUpgrades(out: PackageId[]): void {
    out.length = 0;
    const p = this.player;
    const taken: Record<UpgradeId, number> = {
      spread: p.spread, rate: p.rate, lance: p.lance, drones: p.drones,
      bombs: p.maxBombs - SHIP_CLASSES[p.cls].bombs, shield: p.shieldMax - SHIP_CLASSES[p.cls].armor, life: 0,
      pierce: p.pierce, seek: p.seek, flank: p.flank, laser: p.laser,
    };
    // A vow can leave a package empty (twin plate without armor); never offer nothing.
    const pool = PACKAGES.filter((k) => partsOf(k, this.vows).length > 0 && fits(taken, partsOf(k, this.vows)));
    const draw = (list: PackageDef[]): PackageDef => list[Math.floor(this.rng.next() * list.length)];
    const take = (k: PackageDef): void => {
      pool.splice(pool.indexOf(k), 1);
      out.push(k.id);
    };
    // A vow can strip a guard of its defence; then it no longer counts.
    const defended = pool.filter((k) => partsOf(k, this.vows).some((id) => id === 'shield' || id === 'life' || id === 'bombs'));
    // Under "no armor" every guard can be used up; any package with some defence then stands in.
    const guards = defended.some((k) => k.guard) ? defended.filter((k) => k.guard) : defended;
    if (guards.length > 0) take(draw(guards));
    while (out.length < 3 && pool.length > 0) take(draw(pool));
    // The sure guard must not always sit on the left.
    const j = Math.floor(this.rng.next() * out.length);
    if (j > 0) [out[0], out[j]] = [out[j], out[0]];
  }

  chooseUpgrade(id: PackageId): void {
    const i = PACKAGES.findIndex((k) => k.id === id);
    this.player.applyPackage(partsOf(PACKAGES[i], this.vows));
    this.events.push(Ev.Upgrade, this.player.x, this.player.y, i);
  }

  /** Second loop: back to stage 1 with everything kept, enemies shoot faster and leave revenge bullets. */
  startLoop(): void {
    this.loop++;
    this.startStage(0);
    this.banner = 'banner.loop';
  }

  /** Arcade continue: revive in place, score back to zero. */
  continueRun(): void {
    const p = this.player;
    p.lives = LIVES_START;
    p.bombs = p.maxBombs;
    p.dead = false;
    p.respawn = RESPAWN_TICKS;
    p.invuln = RESPAWN_TICKS + INVULN_TICKS;
    this.scoring.score = 0;
    this.scoring.mult = 1;
    this.scoring.nextLife = 0;
    this.continues++;
    this.state = 'play';
    this.cancelBullets(0, false);
  }

  /** Spawns an enemy bullet unless it would appear right on top of the player (fairness rule). */
  spawnEnemyBullet(x: number, y: number, vx: number, vy: number, kind: number, owner = 0): number {
    const dx = x - this.player.x;
    const dy = y - this.player.y;
    if (dx * dx + dy * dy < NO_SPAWN_R * NO_SPAWN_R) return -1;
    const k = this.loop > 1 ? LOOP_BULLET_SPEED : 1;
    return this.enemyBullets.spawn(x, y, vx * k, vy * k, kind, owner);
  }

  /** Repair item: restores one armor pip (points if the armor is full). */
  spawnRepair(x: number, y: number): void {
    this.items.spawn(x, y, this.rng.range(-30, 30), this.rng.range(-40, 10), ITEM_REPAIR);
  }

  private repair(x: number, y: number): void {
    const p = this.player;
    const fixed = p.shield < p.shieldMax;
    if (fixed) p.shield++;
    else this.scoring.addFlat(this, REPAIR_FULL_SCORE, x, y);
    this.events.push(Ev.Repair, x, y, fixed ? 1 : 0);
  }

  spawnItem(x: number, y: number, value = 1, delay = 0): void {
    const i = this.items.spawn(x, y, this.rng.range(-40, 40), this.rng.range(-50, 20), 0, delay); // items use `owner` as extra homing delay
    if (i >= 0) this.items.val[i] = value;
    else this.scoring.onItem(this, value); // pool full: award directly
  }

  /** Removes the bullets of one enemy (owner uid) or all (owner 0); optionally turns them into score items. */
  cancelBullets(owner: number, toItems: boolean): void {
    cancelBeams(this, owner);
    const b = this.enemyBullets;
    let i = 0;
    let n = 0;
    while (i < b.count) {
      if (owner !== 0 && b.owner[i] !== owner) {
        i++;
        continue;
      }
      if (toItems) {
        // One after another, so a cancelled screen arrives as a stream and not as one clump.
        this.spawnItem(b.x[i], b.y[i], 1, Math.min(ITEM_STAGGER_MAX, n++ * ITEM_STAGGER_TICKS));
        this.events.push(Ev.BulletCancel, b.x[i], b.y[i], 1);
      }
      b.remove(i);
    }
  }

  /** Penance pulse: bullets around the ship become score items (lances stay). */
  private grazePulse(): void {
    this.scoring.charge = 0;
    const p = this.player;
    const b = this.enemyBullets;
    let i = 0;
    let n = 0;
    while (i < b.count) {
      const dx = b.x[i] - p.x;
      const dy = b.y[i] - p.y;
      if (dx * dx + dy * dy > PULSE_R * PULSE_R) {
        i++;
        continue;
      }
      this.spawnItem(b.x[i], b.y[i], 1, Math.min(ITEM_STAGGER_MAX, n++ * ITEM_STAGGER_TICKS));
      this.events.push(Ev.BulletCancel, b.x[i], b.y[i], 1);
      b.remove(i);
    }
    this.events.push(Ev.GrazePulse, p.x, p.y, n);
  }

  onBomb(): void {
    this.scoring.onBomb();
    this.cancelBullets(0, false); // bombed bullets give no points
    this.events.push(Ev.Bomb, this.player.x, this.player.y);
  }

  private onPlayerHit(): void {
    const p = this.player;
    this.freezeTicks = Math.max(this.freezeTicks, HITSTOP_HIT);
    if (p.shield > 0) {
      p.shield--;
      this.scoring.onHit();
      p.invuln = INVULN_TICKS / 2;
      this.cancelBullets(0, false);
      this.events.push(Ev.ShieldBreak, p.x, p.y);
      return;
    }
    p.hitTimer = DEATHBOMB_TICKS;
    this.events.push(Ev.PlayerHit, p.x, p.y);
  }

  /** Called by the player when the death-bomb window ran out. */
  onPlayerDeath(): void {
    const p = this.player;
    this.scoring.onHit();
    p.lives--;
    this.events.push(Ev.PlayerDeath, p.x, p.y, p.lives);
    this.cancelBullets(0, false);
    p.bombs = p.maxBombs;
    p.shield = p.shieldMax;
    if (p.lives <= 0) {
      p.dead = true;
      this.state = 'gameover';
      this.events.push(Ev.GameOver, p.x, p.y);
      return;
    }
    p.respawn = RESPAWN_TICKS;
    p.invuln = RESPAWN_TICKS + INVULN_TICKS;
  }

  step(input: InputState): void {
    if (this.freezeTicks > 0) {
      this.freezeTicks--;
      // A bomb pressed during a hitstop must not get lost: it fires on the next live tick.
      if (input.pressed[Action.Bomb]) this.bombQueued = true;
      return;
    }
    this.tick++;
    if (this.bannerTicks > 0) this.bannerTicks--;
    const p = this.player;
    if (this.state === 'play' && this.stage) this.stage.update(this);
    p.update(this, input);
    this.bombQueued = false;
    updateMoment(this);
    updateEnemies(this);
    if (this.stressLevel > 0) stressStep(this);

    if (p.bombTicks > 0) {
      this.cancelBullets(0, false);
      for (const e of this.enemies) if (e.active) damageEnemy(this, e, BOMB_DPS * DT);
    }

    const collide = p.vulnerable && this.state === 'play';
    updateTricks(this);
    updateEnemyBullets(this.enemyBullets, DT, p.x, p.y, PLAYER_HITBOX_R, GRAZE_R, collide, this.hitResult);
    if (this.hitResult.grazes > 0) {
      this.scoring.onGraze(this, this.hitResult.grazes);
      this.events.push(Ev.Graze, this.hitResult.gx, this.hitResult.gy, this.scoring.charge / GRAZE_CHARGE_FULL);
    }
    updateBeams(this);
    if (collide && this.hitResult.hits === 0 && !this.beamCollision() && !this.momentCollision()) this.bodyCollision();
    if (this.hitResult.hits > 0 && collide) {
      const r = this.hitResult;
      this.totalHits++;
      this.events.push(Ev.HitBy, r.hx, r.hy, Math.atan2(r.hvy, r.hvx));
      this.events.push(Ev.HitBullet, r.hx, r.hy, r.hkind);
      this.onPlayerHit();
    }
    // After the hit test: the pulse never saves from a hit of the same tick, and waits while the ship is down.
    if (this.scoring.charge >= GRAZE_CHARGE_FULL && p.alive && this.state === 'play') this.grazePulse();
    this.updateShots();
    this.updateItems();
    // No enemies during a stage moment, so the multiplier does not decay there.
    if (this.state === 'play' && !this.moment) this.scoring.update();
    this.checkStageClear();
  }

  /** Hit and (once per lance) graze test against the lethal beams. */
  private beamCollision(): boolean {
    const p = this.player;
    for (let i = 0; i < this.beams.length; i++) {
      const b = this.beams[i];
      if (!b.active || b.warn > 0) continue;
      const d = rayDistance(p.x, p.y, b.x, b.y, b.angle);
      if (d < b.half * BEAM_HIT_FACTOR + PLAYER_HITBOX_R) {
        this.totalHits++;
        this.events.push(Ev.HitBy, p.x, p.y, Math.atan2(Math.sin(b.angle), Math.cos(b.angle)));
        this.onPlayerHit();
        return true;
      }
      if (!b.grazed && d < b.half + GRAZE_R) {
        b.grazed = true;
        this.scoring.onGraze(this, 1);
        this.events.push(Ev.Graze, p.x, p.y, this.scoring.charge / GRAZE_CHARGE_FULL);
      }
    }
    return false;
  }

  /** Flying into a lethal part of a stage moment counts like touching a hull. */
  private momentCollision(): boolean {
    const p = this.player;
    if (!this.moment || hazardDistance(this, p.x, p.y) >= PLAYER_HITBOX_R - HAZARD_INSET) return false;
    this.totalHits++;
    this.events.push(Ev.HitBy, p.x, p.y, 99);
    this.onPlayerHit();
    return true;
  }

  /** Touching an enemy hull counts as a hit. */
  private bodyCollision(): void {
    const p = this.player;
    for (const e of this.enemies) {
      if (!e.active || e.onScreen < 0) continue;
      const r = e.def.radius * 0.7 + PLAYER_HITBOX_R;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      if (dx * dx + dy * dy < r * r) {
        this.totalHits++;
        this.events.push(Ev.HitBy, e.x, e.y, 99);
        this.onPlayerHit();
        return;
      }
      const m = e.mate;
      if (m && tetherLive(e) && segmentDistance(p.x, p.y, e.x, e.y, m.x, m.y) < TETHER_HALF + PLAYER_HITBOX_R) {
        this.totalHits++;
        this.events.push(Ev.HitBy, p.x, p.y, 99);
        this.onPlayerHit();
        return;
      }
      // Orbiting gun pods are solid too.
      for (let i = 0; i < e.emit.length; i++) {
        const o = e.emit[i].orbit;
        if (!o) continue;
        const a = orbitAngle(o, e.phaseTicks);
        const ox = e.x + Math.cos(a) * o.r;
        const oy = e.y + Math.sin(a) * o.r;
        const pr = POD_HIT_R + PLAYER_HITBOX_R;
        if ((ox - p.x) * (ox - p.x) + (oy - p.y) * (oy - p.y) < pr * pr) {
          this.totalHits++;
          this.events.push(Ev.HitBy, ox, oy, 99);
          this.onPlayerHit();
          return;
        }
      }
    }
  }

  private updateShots(): void {
    const s = this.playerShots;
    let nShield = 0;
    for (let k = 0; k < this.enemies.length; k++) {
      const e = this.enemies[k];
      if (e.active && e.def.shield && e.onScreen >= 0 && nShield < SHIELD_MAX) {
        this.shieldX[nShield] = e.x + SHIELD_DX;
        this.shieldY[nShield++] = e.y;
      }
    }
    this.updateLaser(nShield);
    let i = 0;
    outer: while (i < s.count) {
      s.px[i] = s.x[i];
      s.py[i] = s.y[i];
      if (s.kind[i] === ShotKind.Seek && !this.steerSeeker(i)) {
        s.remove(i);
        continue;
      }
      const x = (s.x[i] += s.vx[i] * DT);
      const y = (s.y[i] += s.vy[i] * DT);
      if (x > W + 16 || x < -16 || y < -16 || y > H + 16) {
        s.remove(i);
        continue;
      }
      // The line swallows a shot that crosses it; shots already behind it (fired from the right) pass.
      for (let k = 0; k < nShield; k++) {
        const lx = this.shieldX[k];
        if (s.px[i] < lx && x >= lx && Math.abs(y - this.shieldY[k]) < SHIELD_HALF) {
          this.events.push(Ev.ShotImpact, lx, y, 2);
          s.remove(i);
          continue outer;
        }
      }
      for (let k = 0; k < this.enemies.length; k++) {
        const e = this.enemies[k];
        if (!e.active || e.onScreen < 0) continue;
        const r = e.def.radius + (s.kind[i] === ShotKind.Heavy ? SHOT_R_HEAVY : SHOT_R);
        const dx = e.x - x;
        const dy = e.y - y;
        if (dx * dx + dy * dy < r * r) {
          const uid = e.uid & 0xffff;
          if (s.owner[i] === uid) continue; // still inside the enemy it just pierced
          const dmg = damageEnemy(this, e, s.val[i]);
          this.events.push(Ev.ShotImpact, x, y, dmg ? 1 : 0);
          if (dmg && s.flags[i] > 0) {
            s.flags[i]--;
            s.owner[i] = uid;
            continue;
          }
          s.remove(i);
          continue outer;
        }
      }
      i++;
    }
  }

  /** Laser from the nose straight ahead: stops at the first shield line or enemy and burns it every tick. */
  private updateLaser(nShield: number): void {
    const p = this.player;
    this.laserEnd = 0;
    if (p.laser === 0 || !p.firing || !p.alive) return;
    const x0 = p.x + 8;
    const y = p.y;
    let end = W + 16;
    let hit = -1;
    for (let k = 0; k < nShield; k++) {
      const lx = this.shieldX[k];
      if (lx > x0 && lx < end && Math.abs(y - this.shieldY[k]) < SHIELD_HALF) end = lx;
    }
    const half = LASER_HALF[p.laser];
    for (let k = 0; k < this.enemies.length; k++) {
      const e = this.enemies[k];
      if (!e.active || e.onScreen < 0 || e.x < x0) continue;
      const r = e.def.radius + half;
      const dy = e.y - y;
      if (dy * dy >= r * r) continue;
      const front = Math.max(x0, e.x - Math.sqrt(r * r - dy * dy));
      if (front < end) {
        end = front;
        hit = k;
      }
    }
    this.laserEnd = end;
    const dmg = hit >= 0 && damageEnemy(this, this.enemies[hit], LASER_DMG[p.laser] * Math.pow(UPGRADE_DMG_FACTOR, p.level));
    if (end < W && this.tick % LASER_SPARK_TICKS === 0) this.events.push(Ev.ShotImpact, end, y, dmg ? 1 : 2);
  }

  /** Turns seeker shot i toward the nearest enemy on screen; false once it has burnt out. */
  private steerSeeker(i: number): boolean {
    const s = this.playerShots;
    if (++s.age[i] > SEEK_LIFE_TICKS) return false;
    const x = s.x[i];
    const y = s.y[i];
    let best = SEEK_RANGE * SEEK_RANGE;
    let tx = 0;
    let ty = 0;
    for (let k = 0; k < this.enemies.length; k++) {
      const e = this.enemies[k];
      if (!e.active || e.onScreen < 0) continue;
      const d = (e.x - x) * (e.x - x) + (e.y - y) * (e.y - y);
      if (d < best) {
        best = d;
        tx = e.x;
        ty = e.y;
      }
    }
    if (best === SEEK_RANGE * SEEK_RANGE) return true;
    const cur = Math.atan2(s.vy[i], s.vx[i]);
    let diff = Math.atan2(ty - y, tx - x) - cur;
    if (diff > Math.PI) diff -= 2 * Math.PI;
    else if (diff < -Math.PI) diff += 2 * Math.PI;
    const max = SEEK_TURN * DT;
    const a = cur + Math.max(-max, Math.min(max, diff));
    s.vx[i] = Math.cos(a) * SEEK_SPEED;
    s.vy[i] = Math.sin(a) * SEEK_SPEED;
    return true;
  }

  private updateItems(): void {
    const it = this.items;
    const p = this.player;
    let i = 0;
    while (i < it.count) {
      it.px[i] = it.x[i];
      it.py[i] = it.y[i];
      if (it.age[i] < 255) it.age[i]++;
      let vx = it.vx[i];
      let vy = it.vy[i];
      if (it.age[i] > ITEM_DELAY_TICKS + it.owner[i] && !p.dead) {
        const dx = p.x - it.x[i];
        const dy = p.y - it.y[i];
        const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
        if (d < ITEM_COLLECT_R) {
          if (it.kind[i] === ITEM_REPAIR) this.repair(it.x[i], it.y[i]);
          else this.events.push(Ev.ItemPickup, it.x[i], it.y[i], this.scoring.onItem(this, it.val[i]));
          it.remove(i);
          continue;
        }
        const ux = dx / d;
        const uy = dy / d;
        const toward = vx * ux + vy * uy;
        const along = toward + ITEM_HOMING_ACC * DT;
        vx = ux * along + (vx - ux * toward) * ITEM_SIDE_DAMP;
        vy = uy * along + (vy - uy * toward) * ITEM_SIDE_DAMP;
        const sp = Math.sqrt(vx * vx + vy * vy);
        if (sp > ITEM_MAX_SPEED) {
          vx *= ITEM_MAX_SPEED / sp;
          vy *= ITEM_MAX_SPEED / sp;
        }
      } else {
        vx *= 0.96;
        vy *= 0.96;
      }
      it.vx[i] = vx;
      it.vy[i] = vy;
      it.x[i] += vx * DT;
      it.y[i] += vy * DT;
      i++;
    }
  }

  private checkStageClear(): void {
    if (this.state !== 'play' || !this.stage?.ended || this.boss) return;
    if (this.clearTimer < 0) this.clearTimer = STAGE_CLEAR_DELAY_TICKS;
    if (--this.clearTimer > 0) return;
    const s = this.scoring;
    const lvl = this.stageIndex + 1;
    const r: StageResult = {
      stage: this.stageIndex,
      stageScore: s.score - s.stageStartScore,
      grazes: s.stageGrazes,
      maxMult: s.maxMult,
      stageMaxMult: s.stageMaxMult,
      rank: stageRank(s.stageMisses, s.stageBombs, s.stageMaxMult, s.stageGrazes),
      noMissBonus: s.stageMisses === 0 ? NO_MISS_BONUS * lvl : 0,
      noBombBonus: s.stageBombs === 0 && !(this.vows & Vow.NoBomb) ? NO_BOMB_BONUS * lvl : 0, // the vow factor already pays for it
      bombBonus: this.player.bombs * BOMB_LEFT_BONUS * lvl,
    };
    s.add(this, r.noMissBonus + r.noBombBonus + r.bombBonus);
    // The results screen lists what was booked.
    r.noMissBonus = Math.round(r.noMissBonus * s.factor);
    r.noBombBonus = Math.round(r.noBombBonus * s.factor);
    r.bombBonus = Math.round(r.bombBonus * s.factor);
    this.result = r;
    this.state = 'clear';
    this.events.push(Ev.StageClear, 0, 0);
  }
}
