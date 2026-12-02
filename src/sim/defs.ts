// Data contracts for src/data/. All times in seconds, angles in degrees, positions as screen fractions
// unless noted. The sim converts to ticks/radians when it reads them.

/**
 * aimed  – `count` bullets in a narrow `spread` aimed at the player (red)
 * fan    – `count` bullets over `spread` around `angle` or the player direction (pink)
 * wave   – `count` bullets per shot; the direction swings by sin(shot·freq)·spread/2 (pink)
 * wall   – vertical column of `count` bullets moving along `angle`, with a `gap`-bullet hole (violet)
 * ring   – `count` bullets on a circle, rotated by `rot` per shot, optional `gap` hole (violet)
 * stream – one bullet per shot aimed at the player; use `burst` for a stream (red)
 */
export type PatternId = 'aimed' | 'fan' | 'wave' | 'wall' | 'ring' | 'stream' | 'spokes' | 'beam';

/**
 * Bullet behaviour that only the bosses of one stage use (their own "language", sim/tricks.ts):
 * burst    – stage 1: a slag shell splits into three small bullets after `fuse` seconds (it pulses first)
 * wake     – stage 2: wreckage brakes (`acc`), hangs, and after `fuse` turns red and flies at the ship at `wake` px/s
 * ricochet – stage 3: bounces once off the top or bottom edge
 * sway     – stage 4: weaves like swung incense: `turn` flips every `fuse` seconds
 */
export type TrickId = 'burst' | 'wake' | 'ricochet' | 'sway';

export interface EmitterDef {
  pattern: PatternId;
  /** First volley after the enemy may fire (grace time already applied). */
  delay?: number;
  /** Seconds between volleys. */
  every: number;
  /** Shots per volley and seconds between them. */
  burst?: number;
  burstGap?: number;
  /** Bullets per shot. */
  count?: number;
  /** px/s. */
  speed: number;
  /** Degrees. fan/aimed: total width; wave: swing amplitude; wall: ignored. */
  spread?: number;
  /** Base direction in degrees (180 = left). Ignored when `aim` is true. */
  angle?: number;
  aim?: boolean;
  /** Degrees added to the angle per shot (spirals, rotating rings). */
  rot?: number;
  /** wave: swing speed (radians per shot). */
  freq?: number;
  /** ring: limits the ring to a cone of this many degrees around the base direction (default 360). */
  arc?: number;
  /** wall/ring: size of the hole in bullets. wall: hole is placed at the player's y when `aim` is set. */
  gap?: number;
  /** spokes: bullets per arm (default 5); the arm is a line because speeds rise along it. */
  len?: number;
  /** ring: bullets appear this many px away from the origin, so a dense ring never buries its boss. */
  start?: number;
  /** beam: seconds of warning line and seconds it stays lethal. `turn` sweeps it, `size` sets the width. */
  warn?: number;
  hold?: number;
  /** 0 red, 1 pink, 2 violet. Defaults by pattern role. */
  color?: number;
  /** 0 small, 1 medium, 2 large. */
  size?: number;
  /** px/s² along the velocity (negative = slows down). */
  acc?: number;
  /** Degrees per second of curving. */
  turn?: number;
  trick?: TrickId;
  fuse?: number;
  wake?: number;
  /** Seconds of glowing before each volley (strong attacks). */
  telegraph?: number;
  /**
   * Gun pod circling the boss: radius in px, start angle in degrees, degrees per second. The muzzle is the pod;
   * without `aim`, `angle` counts from the pod's outward direction (default 0 = straight out).
   */
  orbit?: { r: number; at: number; speed: number };
  /** Muzzle offset in px from the enemy center. */
  ox?: number;
  oy?: number;
}

export interface PhaseDef {
  hp: number;
  /** Seconds until the phase times out (no bonus). */
  time: number;
  emitters: EmitterDef[];
  /** Hover target as screen fractions, bobbing with amplitude (px) and frequency (Hz). */
  x?: number;
  y?: number;
  ampX?: number;
  ampY?: number;
  freqX?: number;
  freqY?: number;
  /** Shown in the HUD, e.g. the attack name. */
  name?: string;
}

export interface EnemyDef {
  id: string;
  hp: number;
  /** Collision radius in px; also the visual size class. */
  radius: number;
  /** Sprite id for the renderer. */
  sprite: string;
  score: number;
  /** One-hit fodder: smaller multiplier gain, no bullet cancel. */
  popcorn?: boolean;
  emitters: EmitterDef[];
  /** Number of score items dropped on death. */
  drops?: number;
  /**
   * On death, `n` enemies of type `spawn` burst out of the wreck in straight lines at `speed` px/s, spread
   * evenly over `arc` degrees around `angle` (defaults: all around; 180 = left). They never fire.
   */
  split?: { spawn: string; n: number; speed: number; arc?: number; angle?: number };
  /**
   * Members of one spawn group pair up (0+1, 2+3, ...). Once both are on screen a chain arms between them
   * (warning line), then it is lethal to touch until one end dies. Spawn with `every: 0`.
   */
  tether?: boolean;
  /**
   * Armoured lid: `closed` seconds invulnerable and silent, then `open` seconds vulnerable and able to fire,
   * repeating from the moment it is on screen. `sprite` is the opened art.
   */
  shutter?: { closed: number; open: number; sprite: string };
  /** Projects a shield line behind the enemy (tuning SHIELD_*) that absorbs player shots; it falls when the bearer dies. */
  shield?: boolean;
  /** Fired from the wreck when the enemy is shot down (mines). */
  deathShot?: EmitterDef;
  boss?: { name: string; phases: PhaseDef[] };
}

export type PathId = 'linear' | 'sine' | 'stop' | 'arc' | 'chase' | 'ram' | 'boss';
export type From = 'right' | 'left' | 'top' | 'bottom';

export interface SpawnEvent {
  t: number;
  spawn: string;
  /** Group size and seconds between members. */
  n?: number;
  every?: number;
  path: PathId;
  from?: From;
  /**
   * Start position across the travel axis as a screen fraction (y for right/left, x for top/bottom).
   * An array is indexed by group member.
   */
  pos?: number | number[];
  /** Added per group member to `pos`. */
  step?: number;
  /** px/s along the travel axis. */
  speed?: number;
  /** sine: amplitude px; arc: curve px/s² (signed, + = down/right); chase: steering px/s. */
  amp?: number;
  /** sine: Hz. */
  freq?: number;
  /**
   * stop: travel-axis coordinate (fraction) where the enemy stops, seconds it waits.
   * ram: after `wait` seconds of glowing it charges at where the player is.
   */
  stop?: number;
  wait?: number;
  leave?: 'up' | 'down' | 'left' | 'right';
  /** Overrides the enemy's emitters for this spawn. */
  emitters?: EmitterDef[];
}

export interface BossEvent {
  t: number;
  boss: string;
  /** The stage clock waits while the boss lives. */
  blocking?: boolean;
}

export type StageEvent =
  | SpawnEvent
  | BossEvent
  | { t: number; warning: string }
  | { t: number; bg: string }
  | { t: number; banner: string }
  | { t: number; music: string }
  /** Background set piece drifting past (render only); y = 0..1 of screen height. */
  | { t: number; scenery: string; y?: number }
  /** Radio line (UI only, the sim ignores it): dialogue slot id, e.g. 's2.choir1'. */
  | { t: number; say: string }
  /** Stage moment (data/moments.ts): moving or striking hazards with a passable gap. */
  | { t: number; moment: string }
  | { t: number; end: true };

/** Lethal rectangle of a stage moment. `keys` = [seconds since it turned lethal, x, y, w, h] (px, top left), linear between them. */
export interface HazardDef {
  /** Seconds after the moment began; then `warn` seconds of harmless marking (0 = none). */
  at: number;
  warn: number;
  keys: readonly (readonly [number, number, number, number, number])[];
  /** Plays the strike sound and flash when it turns lethal (once per salvo). */
  strike?: boolean;
}

/** One-off event that turns the background into the playfield. The stage clock waits until it is over. */
export interface MomentDef {
  id: string;
  /** Art direction (render only). */
  look: 'foundry' | 'broadside' | 'tunnel' | 'vigil';
  /** Warning banner (i18n key). */
  banner: string;
  /** Seconds. */
  length: number;
  parts: readonly HazardDef[];
}

export interface StageDef {
  id: string;
  name: string;
  /** Initial background and music ids. */
  bg: string;
  music: string;
  events: StageEvent[];
}

export type UpgradeId = 'spread' | 'rate' | 'lance' | 'drones' | 'bombs' | 'shield' | 'life' | 'pierce' | 'seek' | 'flank' | 'laser';
export interface UpgradeDef {
  id: UpgradeId;
  desc: string;
  /** Card text when a package grants this part twice. */
  desc2?: string;
  /** How often it can be taken. */
  max: number;
}
export type PackageId = 'martyr' | 'watch' | 'blessing' | 'judgement' | 'choir' | 'rites' | 'storm' | 'pyre' | 'censer' | 'ward' | 'penance' | 'swarm' | 'thorn' | 'cross' | 'sunbeam' | 'vigil';
/** What an upgrade card gives: several building blocks at once, one ship level. */
export interface PackageDef {
  id: PackageId;
  name: string;
  parts: readonly UpgradeId[];
  /** Rather defensive: every offer holds at least one of these. */
  guard?: boolean;
}
