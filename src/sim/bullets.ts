import { BULLET_HIT_FACTOR, CULL_MARGIN, H, MIN_BULLET_SPEED, W } from './tuning';

/** Bullet kinds: size × color. Index = size * 3 + color. The renderer builds one sprite per kind. */
export const BulletColor = { Red: 0, Pink: 1, Violet: 2 } as const;
export const BULLET_SIZES = [2, 3, 5]; // visible radius in px
export const BULLET_KIND_COUNT = BULLET_SIZES.length * 3;
export const bulletKind = (size: number, color: number): number => size * 3 + color;

export const HIT_R = new Float32Array(BULLET_KIND_COUNT);
for (let k = 0; k < BULLET_KIND_COUNT; k++) HIT_R[k] = BULLET_SIZES[(k / 3) | 0] * BULLET_HIT_FACTOR;

export const FLAG_GRAZED = 1;

/**
 * Dense struct-of-arrays store with swap-remove: live bullets are always 0..count-1.
 * Used for enemy bullets, player shots and items (fields unused by a store simply stay 0).
 */
export class BulletStore {
  count = 0;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly px: Float32Array;
  readonly py: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  /** Speed change along the velocity in px/s². */
  readonly acc: Float32Array;
  /** Velocity rotation in rad/s. */
  readonly turn: Float32Array;
  /** Damage (player shots), value (items), wake speed or sway period (enemy tricks). */
  readonly val: Float32Array;
  readonly kind: Uint8Array;
  readonly flags: Uint8Array;
  /** Stage boss behaviour (sim/tricks.ts, 0 = none) and the ticks until it acts. */
  readonly trick: Uint8Array;
  readonly fuse: Uint16Array;
  /** Ticks alive, saturates at 255. */
  readonly age: Uint8Array;
  /** uid of the enemy that fired it (0 = none); used for bullet cancel on death. */
  readonly owner: Uint16Array;

  constructor(readonly cap: number) {
    this.x = new Float32Array(cap);
    this.y = new Float32Array(cap);
    this.px = new Float32Array(cap);
    this.py = new Float32Array(cap);
    this.vx = new Float32Array(cap);
    this.vy = new Float32Array(cap);
    this.acc = new Float32Array(cap);
    this.turn = new Float32Array(cap);
    this.val = new Float32Array(cap);
    this.kind = new Uint8Array(cap);
    this.flags = new Uint8Array(cap);
    this.trick = new Uint8Array(cap);
    this.fuse = new Uint16Array(cap);
    this.age = new Uint8Array(cap);
    this.owner = new Uint16Array(cap);
  }

  /** Returns the slot, or -1 if the pool is full. */
  spawn(x: number, y: number, vx: number, vy: number, kind: number, owner = 0): number {
    if (this.count >= this.cap) return -1;
    const i = this.count++;
    this.x[i] = this.px[i] = x;
    this.y[i] = this.py[i] = y;
    this.vx[i] = vx;
    this.vy[i] = vy;
    this.acc[i] = 0;
    this.turn[i] = 0;
    this.val[i] = 0;
    this.kind[i] = kind;
    this.flags[i] = 0;
    this.trick[i] = 0;
    this.fuse[i] = 0;
    this.age[i] = 0;
    this.owner[i] = owner;
    return i;
  }

  remove(i: number): void {
    const j = --this.count;
    if (i === j) return;
    this.x[i] = this.x[j];
    this.y[i] = this.y[j];
    this.px[i] = this.px[j];
    this.py[i] = this.py[j];
    this.vx[i] = this.vx[j];
    this.vy[i] = this.vy[j];
    this.acc[i] = this.acc[j];
    this.turn[i] = this.turn[j];
    this.val[i] = this.val[j];
    this.kind[i] = this.kind[j];
    this.flags[i] = this.flags[j];
    this.trick[i] = this.trick[j];
    this.fuse[i] = this.fuse[j];
    this.age[i] = this.age[j];
    this.owner[i] = this.owner[j];
  }

  clear(): void {
    this.count = 0;
  }
}

export interface BulletHitResult {
  hits: number;
  grazes: number;
  /** Position of the last graze (for the spark effect). */
  gx: number;
  gy: number;
  /** Position and velocity of the bullet that hit (for the hit marker). */
  hx: number;
  hkind: number;
  hy: number;
  hvx: number;
  hvy: number;
}

/**
 * Moves enemy bullets one tick, culls them off-screen and tests them against the player point.
 * Single player ⇒ one O(n) pass covers hit and graze; no spatial grid needed.
 * `collide` = false while the player is invulnerable or dead (no hits, no grazes).
 */
export function updateEnemyBullets(
  b: BulletStore,
  dt: number,
  playerX: number,
  playerY: number,
  hitboxR: number,
  grazeR: number,
  collide: boolean,
  out: BulletHitResult,
): void {
  out.hits = 0;
  out.grazes = 0;
  const grazeR2 = (grazeR + hitboxR) * (grazeR + hitboxR);
  let i = 0;
  while (i < b.count) {
    b.px[i] = b.x[i];
    b.py[i] = b.y[i];
    if (b.age[i] < 255) b.age[i]++;
    const ac = b.acc[i];
    const tu = b.turn[i];
    if (ac !== 0 || tu !== 0) {
      let vx = b.vx[i];
      let vy = b.vy[i];
      if (tu !== 0) {
        const c = Math.cos(tu * dt);
        const s = Math.sin(tu * dt);
        const nx = vx * c - vy * s;
        vy = vx * s + vy * c;
        vx = nx;
      }
      if (ac !== 0) {
        const sp = Math.sqrt(vx * vx + vy * vy);
        if (sp > 0.001) {
          const ns = Math.max(MIN_BULLET_SPEED, sp + ac * dt);
          vx *= ns / sp;
          vy *= ns / sp;
        }
      }
      b.vx[i] = vx;
      b.vy[i] = vy;
    }
    const x = (b.x[i] += b.vx[i] * dt);
    const y = (b.y[i] += b.vy[i] * dt);
    if (x < -CULL_MARGIN || x > W + CULL_MARGIN || y < -CULL_MARGIN || y > H + CULL_MARGIN) {
      b.remove(i);
      continue;
    }
    if (collide) {
      const dx = x - playerX;
      const dy = y - playerY;
      const d2 = dx * dx + dy * dy;
      if (d2 < grazeR2) {
        const hitR = HIT_R[b.kind[i]] + hitboxR;
        if (d2 < hitR * hitR) {
          out.hits++;
          out.hx = x;
          out.hy = y;
          out.hvx = b.vx[i];
          out.hvy = b.vy[i];
          out.hkind = b.kind[i];
          b.remove(i);
          continue;
        }
        if ((b.flags[i] & FLAG_GRAZED) === 0) {
          b.flags[i] |= FLAG_GRAZED;
          out.grazes++;
          out.gx = x;
          out.gy = y;
        }
      }
    }
    i++;
  }
}
