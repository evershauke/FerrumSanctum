import { clearOfShip, shipDim } from './ship-dim';
import { Container, Particle, ParticleContainer, Sprite, type Texture } from 'pixi.js';
import { BULLET_CANCEL_EVENT_CAP, Ev, type EventQueue } from '../core/events';
import { H, PULSE_R, W } from '../sim/tuning';
import type { World } from '../sim/world';
import type { Atlas } from './atlas';
import { num, PAL } from './palette';
import { SHIP_RX } from './sprites';

const OFFSCREEN = -1000;
const ITEM_TRAILS = 24; // item tail particles per frame
const rnd = (a: number, b: number): number => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

const C = {
  fire: num(PAL.fire), fireLight: num(PAL.fireLight), ember: num(PAL.ember), white: 0xffffff,
  rust: num(PAL.rust), rustLight: num(PAL.rustLight), rustDark: num(PAL.rustDark), bone: num(PAL.bone), boneLight: num(PAL.boneLight),
  boneDark: num(PAL.boneDark), bronze: num(PAL.bronze), bronzeDark: num(PAL.bronzeDark), smoke: num(PAL.smoke), dusk: num(PAL.dusk),
  greenLight: num(PAL.greenLight), hitbox: num(PAL.hitbox), red: num(PAL.red), redCore: num(PAL.redCore),
  pink: num(PAL.pinkCore), violet: num(PAL.violetCore),
};
const FIRE = [C.fire, C.fireLight, C.ember, C.white];
const SPARK = [C.fireLight, C.white, C.fire];
const GREY = [C.boneDark, C.bone, C.smoke];
const DEBRIS = [C.boneDark, C.rust, C.bronzeDark, C.smoke, C.rustLight, C.bronze];
const SMOKE = [C.smoke, C.dusk, C.rustDark];
/** Paler than SMOKE: damage smoke has to show against the night. */
const SOOT = [C.boneDark, C.smoke, C.boneDark];
const HURT = [C.redCore, C.rustLight, C.fire, C.white, C.boneLight];
const HOLY = [C.fireLight, C.boneLight, C.white];
const GLASS = [C.greenLight, C.boneLight, C.white];
const GRAZE = [C.hitbox, C.white];
const COLOR_CORE = [C.redCore, C.pink, C.violet];

const T_PX = 0;
const T_GLOW = 1;
const T_RING = 2;
const T_STAR = 3;
/** Only in the `mark` pool: the bullet textures follow, indexed by bullet kind. */
const T_BULLET = 4;

/** One additive or normal-blend particle layer; dense SoA, swap-remove, fixed capacity. */
class Pool {
  n = 0;
  private last = 0;
  readonly layer: ParticleContainer;
  private readonly parts: Particle[] = [];
  private readonly x: Float32Array; private readonly y: Float32Array;
  private readonly vx: Float32Array; private readonly vy: Float32Array;
  private readonly life: Float32Array; private readonly max: Float32Array;
  private readonly s0: Float32Array; private readonly s1: Float32Array;
  private readonly a0: Float32Array; private readonly drag: Float32Array;
  private readonly rot: Float32Array; private readonly vrot: Float32Array;
  private readonly tint: Uint32Array; private readonly tex: Uint8Array;
  private readonly inv: Float32Array;

  constructor(private readonly cap: number, private readonly texs: Texture[], additive: boolean) {
    const f = (): Float32Array => new Float32Array(cap);
    this.x = f(); this.y = f(); this.vx = f(); this.vy = f(); this.life = f(); this.max = f();
    this.s0 = f(); this.s1 = f(); this.a0 = f(); this.drag = f(); this.rot = f(); this.vrot = f();
    this.tint = new Uint32Array(cap);
    this.tex = new Uint8Array(cap);
    this.inv = Float32Array.from(texs, (t) => 1 / t.frame.width);
    this.layer = new ParticleContainer({
      dynamicProperties: { position: true, uvs: true, vertex: true, rotation: true, color: true },
    });
    if (additive) this.layer.blendMode = 'add';
    for (let i = 0; i < cap; i++) {
      const p = new Particle({ texture: texs[0], x: OFFSCREEN, y: OFFSCREEN, anchorX: 0.5, anchorY: 0.5 });
      this.parts.push(p);
      this.layer.addParticle(p);
    }
  }

  spawn(tex: number, x: number, y: number, vx: number, vy: number, life: number, s0: number, s1: number, tint: number, a0: number, drag: number, rot = 0, vrot = 0): void {
    if (this.n >= this.cap) return;
    const i = this.n++;
    this.tex[i] = tex; this.x[i] = x; this.y[i] = y; this.vx[i] = vx; this.vy[i] = vy;
    this.life[i] = this.max[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.tint[i] = tint;
    this.a0[i] = a0; this.drag[i] = drag; this.rot[i] = rot; this.vrot[i] = vrot;
  }

  private copy(i: number, j: number): void {
    this.tex[i] = this.tex[j]; this.x[i] = this.x[j]; this.y[i] = this.y[j]; this.vx[i] = this.vx[j]; this.vy[i] = this.vy[j];
    this.life[i] = this.life[j]; this.max[i] = this.max[j]; this.s0[i] = this.s0[j]; this.s1[i] = this.s1[j];
    this.tint[i] = this.tint[j]; this.a0[i] = this.a0[j]; this.drag[i] = this.drag[j]; this.rot[i] = this.rot[j]; this.vrot[i] = this.vrot[j];
  }

  update(dt: number): void {
    let i = 0;
    while (i < this.n) {
      const l = (this.life[i] -= dt);
      if (l <= 0) {
        const j = --this.n;
        if (i !== j) this.copy(i, j);
        continue;
      }
      const d = Math.max(0, 1 - this.drag[i] * dt);
      this.vx[i] *= d;
      this.vy[i] *= d;
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
      this.rot[i] += this.vrot[i] * dt;
      const t = 1 - l / this.max[i];
      const k = this.tex[i];
      const s = (this.s0[i] + (this.s1[i] - this.s0[i]) * t) * this.inv[k];
      const p = this.parts[i];
      p.x = this.x[i]; p.y = this.y[i];
      p.scaleX = p.scaleY = s;
      p.rotation = this.rot[i];
      p.alpha = this.a0[i] * (k === T_PX ? 1 - t * t : k >= T_BULLET ? 1 - t * t * t * t : 1 - t);
      p.tint = this.tint[i];
      const tx = this.texs[k];
      if (p.texture !== tx) p.texture = tx;
      i++;
    }
    for (let k = this.n; k < this.last; k++) this.parts[k].x = OFFSCREEN;
    this.last = this.n;
  }

  clear(): void {
    this.n = 0;
  }
}

const POPS = 24;
const POP_DIGITS = 8;

export class Effects {
  readonly norm: Pool;
  readonly add: Pool;
  /** Hit marker, drawn above everything so the cause of a death stays visible through the explosion. */
  readonly mark: Pool;
  /** Sprite layers owned here; the renderer places them. */
  readonly popLayer = new Container();
  readonly flashSprite: Sprite;
  readonly waveSprite: Sprite;
  options = { shake: true, reduceFlash: false };

  shakeX = 0;
  shakeY = 0;
  private shakeAmp = 0;
  private flash = 0;
  private flashDecay = 4;
  private clock = 0;
  private readonly flashTimes = new Float32Array(3).fill(-10);
  private flashIdx = 0;
  private cancelBudget = 0;
  private fireBudget = 0;
  private trailAcc = 0;
  private wearAcc = 0;
  private trailFrom = 0;
  private stage = 0;
  private waveT = -1;
  private waveX = 0;

  // delayed effects: 0 blast (s), 1 ring (s, a = color), 2 flash (s), 3 shake (s)
  private pn = 0;
  private readonly pT = new Float32Array(48);
  private readonly pK = new Uint8Array(48);
  private readonly pX = new Float32Array(48);
  private readonly pY = new Float32Array(48);
  private readonly pS = new Float32Array(48);
  private readonly pA = new Float32Array(48);

  // score popups
  private popHead = 0;
  private readonly popLife = new Float32Array(POPS);
  private readonly popMax = new Float32Array(POPS);
  private readonly popX = new Float32Array(POPS);
  private readonly popY = new Float32Array(POPS);
  /** Shift that kept the number off the ship when it appeared (popY stays the wreck, for merging). */
  private readonly popOff = new Float32Array(POPS);
  private readonly popVal = new Float64Array(POPS);
  private readonly popSprites: Sprite[] = [];

  constructor(private readonly atlas: Atlas) {
    const texs = [atlas.px, atlas.glow, atlas.ring, atlas.star];
    this.norm = new Pool(1024, texs, false);
    this.add = new Pool(1536, texs, true);
    this.mark = new Pool(64, [...texs, ...atlas.bullets], false);

    this.flashSprite = new Sprite(atlas.px);
    this.flashSprite.width = W + 40;
    this.flashSprite.height = H + 40;
    this.flashSprite.position.set(-20, -20);
    this.flashSprite.alpha = 0;

    this.waveSprite = new Sprite(atlas.glow);
    this.waveSprite.anchor.set(0.5);
    this.waveSprite.blendMode = 'add';
    this.waveSprite.visible = false;

    for (let i = 0; i < POPS * POP_DIGITS; i++) {
      const s = new Sprite(atlas.digits[0]);
      s.visible = false;
      this.popSprites.push(s);
      this.popLayer.addChild(s);
    }
  }

  clear(): void {
    this.norm.clear();
    this.add.clear();
    this.mark.clear();
    this.pn = 0;
    this.popLife.fill(0);
    this.flash = 0;
    this.shakeAmp = 0;
    this.waveT = -1;
  }

  // --- primitives -----------------------------------------------------------------------------------

  private shake(a: number): void {
    if (this.options.shake && a > this.shakeAmp) this.shakeAmp = Math.min(a, 6);
  }

  private doFlash(intensity: number, decay: number, tint: number): void {
    if (this.options.reduceFlash) intensity *= 0.3;
    // At most 3 large flashes per second (photosensitivity).
    if (intensity > 0.25) {
      if (this.clock - this.flashTimes[this.flashIdx] < 1) return;
      this.flashTimes[this.flashIdx] = this.clock;
      this.flashIdx = (this.flashIdx + 1) % 3;
    }
    this.flash = Math.max(this.flash, intensity);
    this.flashDecay = decay;
    this.flashSprite.tint = tint;
  }

  private sparks(pool: Pool, x: number, y: number, n: number, v0: number, v1: number, l0: number, l1: number, size: number, cols: number[], ang = 0, span = TAU, drag = 2.2): void {
    for (let i = 0; i < n; i++) {
      const a = ang + rnd(-span / 2, span / 2);
      const v = rnd(v0, v1);
      pool.spawn(T_PX, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(l0, l1), size, size * 0.4, cols[(Math.random() * cols.length) | 0], 1, drag);
    }
  }

  private ring(x: number, y: number, s0: number, s1: number, life: number, tint: number, a: number): void {
    this.add.spawn(T_RING, x, y, 0, 0, life, s0, s1, tint, a, 0);
  }

  private glow(x: number, y: number, s0: number, s1: number, life: number, tint: number, a: number): void {
    this.add.spawn(T_GLOW, x, y, 0, 0, life, s0, s1, tint, a, 0);
  }

  /** The bullet that hit, held in place and enlarged. Gone before the invulnerability ends, so it never reads as live. */
  private hitGhost(x: number, y: number, kind: number): void {
    const w = this.atlas.bullets[kind].frame.width;
    this.mark.spawn(T_BULLET + kind, x, y, 0, 0, 0.9, w * 2.8, w * 1.8, 0xffffff, 1, 0);
  }

  /** Shows what hit the player: a ring closing on the spot and, for bullets, the flight path it came along. */
  private hitMarker(x: number, y: number, a: number): void {
    const m = this.mark;
    m.spawn(T_RING, x, y, 0, 0, 1.4, a === 99 ? 40 : 28, 7, C.boneLight, 1, 0);
    if (a === 99) return;
    const cx = Math.cos(a), cy = Math.sin(a);
    m.spawn(T_GLOW, x, y, 0, 0, 1.4, 9, 6, C.white, 1, 0);
    for (let i = 1; i <= 7; i++) m.spawn(T_PX, x - cx * i * 6, y - cy * i * 6, 0, 0, 1.4 - i * 0.08, 3 - i * 0.25, 1, i < 3 ? C.white : C.boneLight, 1 - i * 0.1, 0);
  }

  explode(x: number, y: number, r: number): void {
    const k = Math.max(0.6, r / 9);
    this.glow(x, y, r * 3.4, r * 5, 0.17, C.fireLight, 0.95);
    this.ring(x, y, r * 1.4, r * 5.5, 0.32, C.fire, 0.75);
    const nf = 4 + ((r * 0.7) | 0);
    for (let i = 0; i < nf; i++) {
      const a = rnd(0, TAU);
      const v = rnd(8, 55) * Math.sqrt(k);
      this.add.spawn(T_GLOW, x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, Math.cos(a) * v, Math.sin(a) * v, rnd(0.28, 0.6), r * rnd(1.1, 1.8), r * 0.3, FIRE[i & 3], 0.9, 2);
    }
    this.sparks(this.add, x, y, 8 + (r | 0), 50 * Math.sqrt(k), 230 * Math.sqrt(k), 0.25, 0.7, 1.5, SPARK);
    for (let i = 0; i < 4 + ((r * 0.5) | 0); i++) {
      const a = rnd(0, TAU);
      const v = rnd(25, 120) * Math.sqrt(k);
      const sz = Math.random() < 0.3 ? 3 : 2;
      this.norm.spawn(T_PX, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.5, 1.2), sz, sz * 0.7, DEBRIS[(Math.random() * DEBRIS.length) | 0], 1, 1.4, rnd(0, TAU), rnd(-9, 9));
    }
    for (let i = 0; i < 2 + ((r * 0.25) | 0); i++) {
      this.norm.spawn(T_GLOW, x + rnd(-r, r) * 0.5, y + rnd(-r, r) * 0.5, rnd(-14, 14), rnd(-14, 14), rnd(0.8, 1.4), r * 0.9, r * 2.6, SMOKE[i % 3], 0.5, 1.2);
    }
  }

  /** Smoke and the odd spark leaking from a damaged hull: this one is about to go. `bad` runs 0..1. */
  wounded(x: number, y: number, r: number, bad: number, dt: number): void {
    const size = Math.max(1, r / 12); // a big hull leaks in more places
    if (Math.random() < dt * (14 + 26 * bad) * size) {
      this.norm.spawn(T_GLOW, x + rnd(-r, r) * 0.7, y + rnd(-r, r) * 0.7, rnd(-55, -20), rnd(-32, -10), rnd(0.55, 0.95), rnd(6, 9), 12 + r * 0.5, SOOT[(Math.random() * SOOT.length) | 0], 0.85, 1);
    }
    if (Math.random() < dt * (7 + 18 * bad) * size) {
      const px = x + rnd(-r, r) * 0.7, py = y + rnd(-r, r) * 0.7;
      this.glow(px, py, rnd(9, 14), 3, 0.18, C.fire, 0.95);
      this.sparks(this.add, px, py, 4, 30, 110, 0.25, 0.5, 1.5, SPARK);
    }
  }

  /** Stage flourish for large kills: fire column, glass shards, rock chunks, holy ring. */
  private bigKill(x: number, y: number, r: number): void {
    const st = this.stage;
    if (st === 0) this.sparks(this.add, x, y, 24, 60, 220, 0.5, 1.1, 2, FIRE, -Math.PI / 2, 1.2, 1.5);
    else if (st === 1) this.sparks(this.add, x, y, 18, 40, 180, 0.6, 1.3, 2, GLASS, 0, TAU, 1);
    else if (st === 2) {
      for (let k = 0; k < 10; k++) this.norm.spawn(T_PX, x + rnd(-r, r) * 0.4, y + rnd(-r, r) * 0.4, rnd(-120, 80), rnd(-110, 110), rnd(0.9, 1.6), 4, 3, GREY[k % 3], 1, 1.2, rnd(0, TAU), rnd(-6, 6));
    } else {
      this.ring(x, y, r, r * 7, 0.7, C.boneLight, 0.7);
      this.sparks(this.add, x, y, 16, 30, 120, 0.6, 1.2, 1.5, HOLY);
    }
  }

  private schedule(delay: number, kind: number, x: number, y: number, s: number, a = 0): void {
    if (this.pn >= this.pT.length) return;
    const i = this.pn++;
    this.pT[i] = delay; this.pK[i] = kind; this.pX[i] = x; this.pY[i] = y; this.pS[i] = s; this.pA[i] = a;
  }

  private popup(x: number, y: number, v: number): void {
    // Swarm kills close together merge into one growing number instead of a pile of small ones.
    for (let k = 0; k < POPS; k++) {
      if (this.popLife[k] <= 0 || this.popMax[k] - this.popLife[k] > 0.35 || Math.abs(this.popX[k] - x) > 32 || Math.abs(this.popY[k] - y) > 24) continue;
      this.popVal[k] += v;
      this.popX[k] = (this.popX[k] + x) * 0.5;
      this.popY[k] = Math.min(this.popY[k], y);
      this.popLife[k] = this.popMax[k] = 1.15;
      return;
    }
    const i = this.popHead;
    this.popHead = (i + 1) % POPS;
    this.popLife[i] = this.popMax[i] = 1.15;
    this.popX[i] = x; this.popY[i] = y; this.popVal[i] = v;
  }

  // --- events ---------------------------------------------------------------------------------------

  consume(ev: EventQueue): void {
    this.cancelBudget = BULLET_CANCEL_EVENT_CAP;
    this.fireBudget = 20;
    for (let i = 0; i < ev.count; i++) {
      const x = ev.x[i];
      const y = ev.y[i];
      const a = ev.a[i];
      switch (ev.type[i]) {
        case Ev.PlayerShot:
          this.glow(x + 10, y, 9, 4, 0.07, a ? C.white : C.fireLight, 0.8);
          break;
        case Ev.ShotImpact:
          if (a === 2) {
            this.sparks(this.add, x, y, 4, 40, 120, 0.1, 0.25, 1.5, GLASS, Math.PI, 2.4);
            this.glow(x, y, 8, 3, 0.06, C.hitbox, 0.8);
          } else if (a > 0) {
            this.sparks(this.add, x, y, 3, 40, 130, 0.1, 0.25, 1.5, SPARK, Math.PI, 2.2);
            this.glow(x, y, 10, 3, 0.07, C.fire, 0.7);
            // Impact star, upright or tilted, and a chip of hull knocked back toward the shooter.
            this.add.spawn(T_STAR, x, y, 0, 0, 0.08, rnd(11, 15), 5, C.fireLight, this.options.reduceFlash ? 0.5 : 1, 0, Math.random() < 0.5 ? 0 : TAU / 8);
            this.norm.spawn(T_PX, x, y, rnd(-150, -50), rnd(-90, 90), rnd(0.25, 0.45), 2, 1.5, DEBRIS[(Math.random() * DEBRIS.length) | 0], 1, 2.5, rnd(0, TAU), rnd(-14, 14));
          } else {
            this.sparks(this.add, x, y, 3, 30, 110, 0.12, 0.3, 1.5, GREY, Math.PI, 3);
            this.norm.spawn(T_PX, x, y, rnd(-60, -20), rnd(-40, 40), 0.15, 2, 1, C.bone, 1, 4);
          }
          break;
        case Ev.EnemyKilled:
          this.explode(x, y, Math.max(4, a));
          if (a >= 10) this.shake(a >= 20 ? 1.5 : 1);
          if (a >= 16) this.bigKill(x, y, a);
          break;
        case Ev.Graze: // grows with the graze bar
          this.sparks(this.add, x, y, 3 + ((a * 4) | 0), 25, 70 + a * 60, 0.12, 0.28, 1.5, GRAZE);
          this.glow(x, y, 7 + a * 7, 2, 0.1, C.hitbox, 0.35 + a * 0.35);
          break;
        case Ev.GrazePulse:
          this.ring(x, y, 12, PULSE_R * 2.3, 0.4, C.hitbox, 1);
          this.ring(x, y, 6, PULSE_R * 2, 0.55, C.boneLight, 0.8);
          this.glow(x, y, 50, PULSE_R * 2, 0.25, C.hitbox, 0.55);
          this.sparks(this.add, x, y, 24, 80, 220, 0.2, 0.5, 1.5, GRAZE);
          this.shake(1);
          break;
        case Ev.PlayerHit:
          this.sparks(this.add, x, y, 10, 40, 160, 0.15, 0.4, 1.5, HURT);
          this.ring(x, y, 6, 36, 0.25, C.redCore, 0.8);
          this.glow(x, y, 26, 10, 0.18, C.red, 0.8);
          this.shake(1.5);
          break;
        case Ev.HitBullet:
          this.hitGhost(x, y, a | 0);
          break;
        case Ev.HitBy:
          this.hitMarker(x, y, a);
          break;
        case Ev.PlayerDeath:
          this.playerDeath(x, y);
          break;
        case Ev.Bomb:
          this.bomb(x, y);
          break;
        case Ev.ItemPickup:
          this.sparks(this.add, x, y, 4, 25, 90, 0.2, 0.45, 1.5, SPARK);
          this.glow(x, y, 10, 3, 0.12, C.fireLight, 0.7);
          break;
        case Ev.BossPhase:
          this.ring(x, y, 20, 300, 0.7, C.boneLight, 0.8);
          this.ring(x, y, 10, 200, 0.5, C.fire, 0.8);
          this.glow(x, y, 80, 160, 0.3, C.fireLight, 0.8);
          this.sparks(this.add, x, y, 30, 60, 260, 0.3, 0.8, 1.5, FIRE);
          // Armour plates break off.
          for (let k = 0; k < 14; k++) this.norm.spawn(T_PX, x + rnd(-14, 14), y + rnd(-12, 12), rnd(-140, 60), rnd(-90, 90), rnd(0.8, 1.6), 3, 2, DEBRIS[k % 6], 1, 1.1, rnd(0, TAU), rnd(-12, 12));
          this.doFlash(0.5, 3, C.white);
          this.shake(2);
          break;
        case Ev.BossKilled:
          this.bossKilled(x, y, Math.max(20, a));
          break;
        case Ev.EnemyFire:
          if (this.fireBudget-- > 0) this.glow(x, y, 12, 5, 0.1, COLOR_CORE[a | 0] ?? C.pink, 0.55);
          break;
        case Ev.Telegraph:
          this.ring(x, y, a * 5, a * 1.2, 0.4, C.pink, 0.7);
          break;
        case Ev.Moment:
          this.shake(2.5);
          break;
        case Ev.BeamFire:
          this.glow(x, y, 40, 14, 0.25, C.pink, 0.9);
          this.shake(1);
          break;
        case Ev.BossEnter:
          this.ring(x, y, 10, 160, 0.6, C.rustLight, 0.6);
          this.shake(1.5);
          break;
        case Ev.Score:
          this.popup(x, y - 6, a);
          break;
        case Ev.BulletCancel:
          if (a > 0 && this.cancelBudget-- > 0) {
            this.glow(x, y, 7, 2, 0.14, C.fireLight, 0.85);
            this.add.spawn(T_PX, x, y, rnd(-20, 20), rnd(-20, 20), 0.2, 1.5, 0.5, C.white, 1, 3);
          }
          break;
        case Ev.Respawn:
          this.ring(x, y, 4, 40, 0.35, C.boneLight, 0.8);
          this.sparks(this.add, x, y, 10, 30, 110, 0.2, 0.5, 1.5, HOLY);
          break;
        case Ev.Repair:
          this.ring(x, y, 4, 30, 0.35, C.greenLight, 0.9);
          this.sparks(this.add, x, y, 10, 30, 110, 0.2, 0.5, 1.5, GLASS);
          break;
        case Ev.ShieldDown: // the line falls apart along its length
          for (let k = -2; k <= 2; k++) this.sparks(this.add, x, y + (k * a) / 2.5, 5, 30, 110, 0.3, 0.7, 1.5, GLASS, 0, TAU, 1.2);
          this.glow(x, y, 6, a * 2, 0.25, C.hitbox, 0.8);
          this.shake(0.5);
          break;
        case Ev.ShieldBreak:
          this.ring(x, y, 8, 80, 0.4, C.greenLight, 0.9);
          this.sparks(this.add, x, y, 22, 60, 200, 0.25, 0.6, 1.5, GLASS);
          this.glow(x, y, 40, 70, 0.2, C.greenLight, 0.7);
          this.shake(1);
          break;
        case Ev.ExtraLife:
          this.ring(x, y, 6, 90, 0.6, C.fireLight, 0.9);
          this.sparks(this.add, x, y, 16, 20, 100, 0.4, 0.9, 1.5, HOLY);
          break;
        case Ev.Upgrade:
          this.ring(x, y, 6, 120, 0.7, C.boneLight, 0.9);
          this.sparks(this.add, x, y, 24, 30, 140, 0.4, 0.9, 1.5, HOLY);
          break;
        default:
          break;
      }
    }
  }

  private playerDeath(x: number, y: number): void {
    this.explode(x, y, 16);
    this.glow(x, y, 90, 120, 0.3, C.redCore, 0.9);
    this.ring(x, y, 8, 130, 0.5, C.red, 0.9);
    this.schedule(0.1, 1, x, y, 90, 1);
    this.sparks(this.add, x, y, 40, 60, 320, 0.4, 1.0, 2, HURT);
    for (let i = 0; i < 14; i++) {
      const a = rnd(0, TAU);
      const v = rnd(30, 150);
      this.norm.spawn(T_PX, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.8, 1.6), 3, 2, DEBRIS[i % DEBRIS.length], 1, 1, rnd(0, TAU), rnd(-8, 8));
    }
    this.schedule(0.12, 0, x - 6, y + 3, 9);
    this.schedule(0.24, 0, x + 5, y - 4, 11);
    this.doFlash(0.55, 3, C.redCore);
    this.shake(3.5);
  }

  private bomb(x: number, y: number): void {
    this.glow(x, y, 80, 200, 0.4, C.fireLight, 0.9);
    this.waveT = 0;
    this.waveX = x;
    for (let i = 0; i < 6; i++) this.schedule(i * 0.26, 1, x, y, i % 2 === 0 ? 0 : 1, 2);
    this.sparks(this.add, x, y, 36, 60, 300, 0.3, 0.9, 1.5, HOLY);
    this.doFlash(0.3, 4, C.boneLight);
    this.shake(1.5);
  }

  private bossKilled(x: number, y: number, r: number): void {
    this.explode(x, y, r);
    this.doFlash(0.8, 1.8, C.white);
    this.shake(4);
    for (let i = 0; i < 16; i++) {
      const a = rnd(0, TAU);
      const d = rnd(0.1, 0.95) * r;
      this.schedule(0.05 + i * 0.075 + rnd(0, 0.05), 0, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, rnd(0.25, 0.55) * r * 0.5 + 5);
      if (i % 4 === 3) this.schedule(0.05 + i * 0.075, 3, 0, 0, 2);
    }
    this.schedule(1.35, 0, x, y, r * 1.3);
    this.schedule(1.35, 1, x, y, 0, 2);
    this.schedule(1.35, 2, 0, 0, 0.9);
    this.schedule(1.35, 3, 0, 0, 5);
  }

  // --- per-frame ------------------------------------------------------------------------------------

  update(dt: number, w: World | null): void {
    this.clock += dt;
    if (w) this.stage = w.stageIndex & 3;

    // delayed effects
    for (let i = this.pn - 1; i >= 0; i--) {
      if ((this.pT[i] -= dt) > 0) continue;
      const k = this.pK[i];
      const x = this.pX[i];
      const y = this.pY[i];
      const s = this.pS[i];
      if (k === 0) { this.explode(x, y, s); this.shake(0.8); }
      else if (k === 1) {
        const c = this.pA[i] === 1 ? C.red : this.pA[i] === 2 ? (s === 0 ? C.fireLight : C.boneLight) : C.white;
        this.ring(x, y, 20, this.pA[i] === 2 ? W * 1.7 : 260, this.pA[i] === 2 ? 0.8 : 0.6, c, 0.85);
      } else if (k === 2) this.doFlash(s, 1.6, C.white);
      else this.shake(s);
      const j = --this.pn;
      if (i !== j) {
        this.pT[i] = this.pT[j]; this.pK[i] = this.pK[j]; this.pX[i] = this.pX[j]; this.pY[i] = this.pY[j];
        this.pS[i] = this.pS[j]; this.pA[i] = this.pA[j];
      }
    }

    // player ambience: engine trail, bomb sparks
    if (w && dt > 0 && !w.player.dead) {
      const p = w.player;
      const tx = p.x - SHIP_RX[Math.min(3, p.level)] + 2;
      this.trailAcc += dt * 80;
      while (this.trailAcc >= 1) {
        this.trailAcc -= 1;
        const f = 1 - p.focusT * 0.4;
        this.add.spawn(T_GLOW, tx + rnd(-1, 1), p.y + rnd(-1.5, 1.5), rnd(-70, -25), rnd(-6, 6), rnd(0.15, 0.3), 6 * f, 1, Math.random() < 0.5 ? C.ember : C.fire, 0.55, 1);
      }
      if (p.bombTicks > 0) {
        for (let i = 0; i < 3; i++) {
          this.add.spawn(T_PX, rnd(0, W), rnd(0, H), rnd(-8, 8), rnd(30, 90), rnd(0.3, 0.7), 2, 1, HOLY[i], 0.9, 1);
        }
      }
      if (p.hitTimer > 0 && Math.random() < 0.5) this.add.spawn(T_PX, p.x, p.y, rnd(-50, 50), rnd(-50, 50), 0.15, 2, 1, C.redCore, 1, 2);
    }

    // Items racing to the ship drag a short tail, so a cancelled screen visibly streams in.
    if (w && dt > 0) {
      const it = w.items;
      let budget = ITEM_TRAILS;
      for (let n = 0; n < it.count && budget > 0; n++) {
        const i = (n + this.trailFrom) % it.count;
        const v2 = it.vx[i] * it.vx[i] + it.vy[i] * it.vy[i];
        if (it.kind[i] !== 0 || v2 < 150 * 150) continue;
        budget--;
        this.add.spawn(T_PX, it.x[i], it.y[i], it.vx[i] * 0.25, it.vy[i] * 0.25, 0.14, 2.5, 0.5, C.fireLight, 0.75, 4);
      }
      this.trailFrom = it.count ? (this.trailFrom + ITEM_TRAILS - budget) % it.count : 0;
    }

    // Boss wear: smoke and sparks grow with every phase lost.
    const bs = w?.boss;
    if (bs && bs.active && bs.phase > 0 && dt > 0) {
      const r = bs.def.radius;
      this.wearAcc += dt * bs.phase * 7;
      while (this.wearAcc >= 1) {
        this.wearAcc -= 1;
        const x = bs.x + rnd(-0.7, 0.7) * r;
        const y = bs.y + rnd(-0.6, 0.6) * r;
        this.norm.spawn(T_GLOW, x, y, rnd(-45, -15), rnd(-16, -4), rnd(0.6, 1.1), 4, 13, SMOKE[(Math.random() * 3) | 0], 0.45, 1);
        if (Math.random() < 0.3) this.sparks(this.add, x, y, 3, 30, 110, 0.15, 0.4, 1.5, SPARK, -Math.PI / 2, 2);
      }
    }

    // bomb light wave
    const ws = this.waveSprite;
    if (this.waveT >= 0) {
      this.waveT += dt;
      const u = this.waveT / 0.65;
      if (u >= 1) {
        this.waveT = -1;
        ws.visible = false;
      } else {
        const e = 1 - (1 - u) * (1 - u);
        ws.visible = true;
        ws.position.set(this.waveX + e * (W + 60 - this.waveX), H / 2);
        ws.scale.set(2.6, (H + 80) / 32);
        ws.tint = C.fireLight;
        ws.alpha = 0.9 * (1 - u);
        for (let i = 0; i < 4; i++) {
          this.add.spawn(T_PX, ws.x + rnd(-6, 6), rnd(0, H), rnd(-60, 20), rnd(-30, 30), rnd(0.2, 0.5), 2, 0.5, HOLY[i % 3], 1, 2);
        }
      }
    }

    this.norm.update(dt);
    this.add.update(dt);
    this.mark.update(dt);

    // flash / shake
    this.flash = Math.max(0, this.flash - dt * this.flashDecay);
    this.flashSprite.alpha = this.flash;
    this.flashSprite.visible = this.flash > 0.01;
    if (this.shakeAmp > 0.4) {
      if (dt > 0) this.shakeAmp *= Math.exp(-dt * 9);
      this.shakeX = Math.round(rnd(-1, 1) * this.shakeAmp);
      this.shakeY = Math.round(rnd(-1, 1) * this.shakeAmp);
    } else {
      this.shakeAmp = 0;
      this.shakeX = this.shakeY = 0;
    }

    this.updatePopups(dt, w);
  }

  private updatePopups(dt: number, w: World | null): void {
    const digits = this.atlas.digits;
    for (let i = 0; i < POPS; i++) {
      const base = i * POP_DIGITS;
      if (this.popLife[i] <= 0) {
        if (this.popSprites[base].visible) for (let d = 0; d < POP_DIGITS; d++) this.popSprites[base + d].visible = false;
        continue;
      }
      this.popLife[i] -= dt;
      const age = this.popMax[i] - this.popLife[i];
      const v = this.popVal[i];
      const big = v >= 2000 ? 2 : 1;
      let nd = 1;
      for (let t = v; t >= 10 && nd < POP_DIGITS; t = Math.floor(t / 10)) nd++;
      const width = nd * 6 * big + 1;
      const x0 = Math.min(W - 2 - width, Math.max(2, this.popX[i] - width / 2));
      const m = Math.min(1, age / 0.5);
      const base0 = this.popY[i] - 4;
      if (age <= dt) this.popOff[i] = clearOfShip(w, x0, x0 + width, base0, 9 * big, 12, false) - base0;
      const y0 = base0 + this.popOff[i] - 12 * (1 - (1 - m) * (1 - m));
      // big blinking at the start, calm bone afterwards, fade-out in the last 0.3 s
      const blink = age < 0.3 ? (((age * 22) | 0) & 1 ? C.fire : C.white) : age < 0.45 ? C.fireLight : C.boneLight;
      const alpha = Math.min(1, this.popLife[i] / 0.3) * shipDim(w, x0, y0, x0 + width, y0 + 9 * big);
      let rest = v;
      for (let d = 0; d < POP_DIGITS; d++) {
        const s = this.popSprites[base + d];
        if (d >= nd) { s.visible = false; continue; }
        const digit = rest % 10;
        rest = Math.floor(rest / 10);
        s.visible = true;
        s.texture = digits[digit];
        s.scale.set(big);
        s.position.set(x0 + (nd - 1 - d) * 6 * big, y0);
        s.tint = blink;
        s.alpha = alpha;
      }
    }
  }
}
