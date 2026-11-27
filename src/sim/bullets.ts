import { BULLET_HIT_FACTOR, CULL_MARGIN, H, W } from './tuning';

/** Bullet kinds: size × color. Index = size * 3 + color. The renderer builds one sprite per kind. */
export const BulletColor = { Red: 0, Pink: 1, Violet: 2 } as const;
export const BULLET_SIZES = [2, 3, 5]; // visible radius in px
export const BULLET_KIND_COUNT = BULLET_SIZES.length * 3;
export const bulletKind = (size: number, color: number): number => size * 3 + color;

const HIT_R = new Float32Array(BULLET_KIND_COUNT);
for (let k = 0; k < BULLET_KIND_COUNT; k++) HIT_R[k] = BULLET_SIZES[(k / 3) | 0] * BULLET_HIT_FACTOR;

export const FLAG_GRAZED = 1;

/** Dense struct-of-arrays store with swap-remove: live bullets are always 0..count-1. */
export class BulletStore {
  count = 0;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly px: Float32Array;
  readonly py: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  readonly kind: Uint8Array;
  readonly flags: Uint8Array;

  constructor(readonly cap: number) {
    this.x = new Float32Array(cap);
    this.y = new Float32Array(cap);
    this.px = new Float32Array(cap);
    this.py = new Float32Array(cap);
    this.vx = new Float32Array(cap);
    this.vy = new Float32Array(cap);
    this.kind = new Uint8Array(cap);
    this.flags = new Uint8Array(cap);
  }

  /** Returns the slot, or -1 if the pool is full. */
  spawn(x: number, y: number, vx: number, vy: number, kind: number): number {
    if (this.count >= this.cap) return -1;
    const i = this.count++;
    this.x[i] = this.px[i] = x;
    this.y[i] = this.py[i] = y;
    this.vx[i] = vx;
    this.vy[i] = vy;
    this.kind[i] = kind;
    this.flags[i] = 0;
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
    this.kind[i] = this.kind[j];
    this.flags[i] = this.flags[j];
  }

  clear(): void {
    this.count = 0;
  }
}

export interface BulletHitResult {
  hits: number;
  grazes: number;
}

/**
 * Moves enemy bullets one tick, culls them off-screen and tests them against the player point.
 * Single player ⇒ one O(n) pass covers hit and graze; no spatial grid needed.
 */
export function updateEnemyBullets(
  b: BulletStore,
  dt: number,
  playerX: number,
  playerY: number,
  hitboxR: number,
  grazeR: number,
  out: BulletHitResult,
): void {
  out.hits = 0;
  out.grazes = 0;
  const grazeR2 = (grazeR + hitboxR) * (grazeR + hitboxR);
  let i = 0;
  while (i < b.count) {
    b.px[i] = b.x[i];
    b.py[i] = b.y[i];
    const x = (b.x[i] += b.vx[i] * dt);
    const y = (b.y[i] += b.vy[i] * dt);
    if (x < -CULL_MARGIN || x > W + CULL_MARGIN || y < -CULL_MARGIN || y > H + CULL_MARGIN) {
      b.remove(i);
      continue;
    }
    const dx = x - playerX;
    const dy = y - playerY;
    const d2 = dx * dx + dy * dy;
    if (d2 < grazeR2) {
      const hitR = HIT_R[b.kind[i]] + hitboxR;
      if (d2 < hitR * hitR) {
        out.hits++;
        b.remove(i);
        continue;
      }
      if ((b.flags[i] & FLAG_GRAZED) === 0) {
        b.flags[i] |= FLAG_GRAZED;
        out.grazes++;
      }
    }
    i++;
  }
}
