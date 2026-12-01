/**
 * Simulation → presentation events (renderer, audio, UI). Ring-free flat buffer: the sim pushes during the
 * ticks of a frame, consumers read 0..count-1 after the ticks, main clears once per frame.
 * Meaning of `a` per type is documented next to each id.
 */
export const Ev = {
  PlayerShot: 1, // a = 1 if focused
  ShotImpact: 2, // shot hit an enemy; a = 1 damaged, 0 blocked (invulnerable), 2 absorbed by a shield
  EnemyKilled: 3, // a = enemy radius
  Graze: 4, // a = fill of the graze bar, 0..1
  PlayerHit: 5, // hit taken, death-bomb window open
  PlayerDeath: 6, // a = lives left
  Bomb: 7,
  ItemPickup: 8, // a = value
  BossPhase: 9, // boss lost a phase; a = phases left
  BossKilled: 10, // a = boss radius
  Warning: 11, // boss warning starts
  ExtraLife: 12,
  EnemyFire: 13, // an enemy volley; a = bullet color (0 red, 1 pink, 2 violet)
  StageClear: 14,
  Score: 15, // floating score popup; a = points
  BulletCancel: 16, // a bullet turned into an item (or vanished); a = 1 if it became an item
  GameOver: 17,
  Telegraph: 18, // enemy started glowing before a strong attack
  BossEnter: 19,
  Respawn: 20,
  ShieldBreak: 21,
  Upgrade: 22, // a = upgrade index
  EnemySpawn: 23, // a = radius
  Repair: 25, // repair item picked up; a = 1 if armor was restored, 0 if it was full (points)
  PhaseClean: 26, // boss phase broken without a miss or bomb; a = phase number
  BeamFire: 27, // a boss lance turns lethal; position = its origin, a = angle (rad)
  HitBullet: 28, // the bullet that hit; position = where it was, a = bullet kind
  GrazePulse: 29, // full graze bar went off at the ship; a = bullets turned into items
  PointBlank: 30, // kill at point blank; position = the enemy, a = points
  Moment: 31, // a stage moment begins
  BossTimeout: 32, // a boss phase ran out; a = 1 if it was the last one (the boss escapes), 0 otherwise
  ShieldDown: 33, // an aegis bearer died, its shield collapses; a = shield half height
  HitBy: 24, // what hit the player: bullet position, a = flight angle (rad); a = 99 for an enemy hull
} as const;
export type EvType = (typeof Ev)[keyof typeof Ev];

/** Renderer draws at most this many bullet-cancel bursts per frame. */
export const BULLET_CANCEL_EVENT_CAP = 40;

export class EventQueue {
  count = 0;
  private cancelCount = 0;
  readonly type: Uint8Array;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly a: Float32Array;

  constructor(readonly cap: number) {
    this.type = new Uint8Array(cap);
    this.x = new Float32Array(cap);
    this.y = new Float32Array(cap);
    this.a = new Float32Array(cap);
  }

  /** Drops the event when full: presentation glitches are preferable to allocations. */
  push(type: EvType, x: number, y: number, a = 0): void {
    if (type === Ev.BulletCancel && this.cancelCount++ >= BULLET_CANCEL_EVENT_CAP) return;
    if (this.count >= this.cap) return;
    const i = this.count++;
    this.type[i] = type;
    this.x[i] = x;
    this.y[i] = y;
    this.a[i] = a;
  }

  clear(): void {
    this.count = 0;
    this.cancelCount = 0;
  }
}
