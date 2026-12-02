// All gameplay tuning values live here. Units: pixels (internal 384×216), seconds, ticks.

export const W = 384;
export const H = 216;

export const TICK_HZ = 120;
export const DT = 1 / TICK_HZ;
export const TICK_MS = 1000 / TICK_HZ;
export const MAX_FRAME_MS = 250; // guards against the spiral of death after stalls
export const MAX_STEPS_PER_FRAME = 8;
export const secToTicks = (s: number): number => Math.round(s * TICK_HZ);

// Pool capacities
export const ENEMY_BULLET_CAP = 8192;
export const PLAYER_SHOT_CAP = 512;
export const ITEM_CAP = 1024;
export const ENEMY_CAP = 64;
export const EVENT_CAP = 4096;
export const MAX_EMITTERS = 6; // per enemy / boss phase
// Boss bullet tricks (sim/tricks.ts).
export const BURST_SPLIT_DEG = 25; // angle between the three splinters of a slag shell
export const BURST_SPEED_FACTOR = 0.9;
export const RICOCHET_EDGE = 3; // px from the top/bottom edge where a bullet bounces
export const TRICK_PULSE_TICKS = secToTicks(0.3); // shells and wreckage pulse this long before they act
export const HAZARD_INSET = 1.5; // stage moments: the hit edge lies this far inside the drawn edge, px
export const POD_HIT_R = 5; // body hit radius of a boss gun pod, px

// Player movement
export const PLAYER_SPEED = 160;
export const PLAYER_FOCUS_SPEED = 80;
export const FOCUS_BLEND_S = 0.08;
export const PLAYER_MARGIN_X = 8;
export const PLAYER_MARGIN_Y = 6;
export const PLAYER_HITBOX_R = 1.5;
export const GRAZE_R = 12;
export const PLAYER_START_X = 64;

// Player weapons
export const SHOT_SPEED = 720;
export const SHOT_EVERY_TICKS = 4; // ~30 volleys/s
export const SHOT_EVERY_TICKS_FAST = 3; // with the fire-rate upgrade
export const SHOT_JITTER = (2 * Math.PI) / 180; // ±2°
export const SHOT_SPREAD_STEP = (7 * Math.PI) / 180;
export const SHOT_SPREAD_STEP_START = (3 * Math.PI) / 180; // narrow until the first spread upgrade
export const SHOT_R = 4; // generous hitbox vs. enemies
export const SHOT_R_HEAVY = 7; // Bastion class
export const SHOT_DMG = 1;
export const FOCUS_SHOT_DMG = 1.5;
export const DRONE_OFFSET_Y = 13;
// Attack-changing upgrades: seeker sparks every fourth volley, flank guns every volley.
export const SEEK_SPEED = 330;
export const SEEK_TURN = 7; // rad/s
export const SEEK_DMG = 0.8;
export const SEEK_LIFE_TICKS = 170; // stored in the shot's Uint8 age
export const SEEK_RANGE = 320;
export const FLANK_ANGLE = (32 * Math.PI) / 180;
export const FLANK_DMG = 0.7;
// Continuous laser straight ahead while firing; index = laser upgrade level. Damage per tick, before the level factor.
export const LASER_DMG = [0, 0.22, 0.36];
export const LASER_HALF = [0, 1.5, 2.5];
export const LASER_SPARK_TICKS = 8;
export const UPGRADE_DMG_FACTOR = 1.1; // per ship level

// Lives, death, bomb
export const LIVES_START = 3;
export const BOMBS_PER_LIFE = 2;
export const ARMOR_START = 2; // extra hits per life before the lethal one (shown as armor pips)
export const REPAIR_MIN_DROPS = 8; // enemies with at least this many drops also leave a repair item
export const REPAIR_FULL_SCORE = 2000; // repair item picked up with full armor
export const INVULN_TICKS = secToTicks(2);
export const DEATHBOMB_TICKS = 15; // 125 ms
export const RESPAWN_TICKS = secToTicks(0.6);
export const RESPAWN_X = 56;
export const BOMB_TICKS = secToTicks(1.6);
export const BOMB_INVULN_TICKS = secToTicks(2.2);
export const BOMB_DPS = 70;

// Enemies & fairness
export const GRACE_TICKS = secToTicks(0.5); // no firing right after entering the screen
export const SPAWN_GROW_TICKS = 4; // bullets grow out of a muzzle flash
export const ENEMY_FLASH_TICKS = 4;
export const ENEMY_MAX_AGE_TICKS = secToTicks(60);
/** "TIME OUT" / "ESCAPED" banner, and the slow retreat of a boss that outlasted its last phase (px/s). */
export const TIMEOUT_BANNER_TICKS = secToTicks(2);
export const BOSS_FLEE_SPEED = 32;
export const BOSS_PHASE_PAUSE_TICKS = secToTicks(1.2);
export const BOSS_ENTER_TICKS = secToTicks(2.5);
export const TETHER_ARM_TICKS = secToTicks(1); // warning line before a chain turns lethal
export const TETHER_HALF = 1.5; // hit half width of a chain, px (drawn 5 px wide)
// Aegis bearer: its shield is a vertical line this far behind (right of) the bearer, half this tall, and eats player shots.
export const SHIELD_DX = 16;
export const SHIELD_HALF = 36;
export const SHIELD_MAX = 4;
export const SHUTTER_WARN_TICKS = secToTicks(0.4); // glow before an armoured lid opens
export const BIG_KILL_RADIUS = 10; // kills of enemies at least this big trigger hitstop
export const HITSTOP_BIG = secToTicks(0.04);
/** Own hit: the game holds its breath so the marked cause can be read. */
export const HITSTOP_HIT = secToTicks(0.15);
export const HITSTOP_BOSS = secToTicks(0.25);

export const BULLET_HIT_FACTOR = 0.6; // collision radius relative to the visible radius
export const NO_SPAWN_R = 24; // bullets never spawn this close to the player hitbox
export const CULL_MARGIN = 16;
export const MIN_BULLET_SPEED = 12; // decelerating bullets never stop completely

// Scoring (see docs/architecture.md 1.2)
export const MULT_MAX = 8;
export const MULT_KILL = 0.1;
export const MULT_POPCORN = 0.05;
export const MULT_GRAZE = 0.02;
export const MULT_IDLE_TICKS = secToTicks(2);
export const MULT_DECAY_PER_S = 0.4;
export const BOMB_MULT_FACTOR = 0.75;
export const HIT_SCORE = 10; // per damage point × multiplier, keeps the counter ticking during boss fights
export const GRAZE_SCORE = 40;
/** Grazes that fill the bar; then the penance pulse turns every bullet within PULSE_R of the ship into items. */
export const GRAZE_CHARGE_FULL = 30;
export const PULSE_R = 64;
export const ITEM_SCORE = 60;
export const CLOSE_KILL_R = 48; // ×2 below this distance
export const FAR_KILL_R = 200; // ×1 beyond this distance
/** Point blank: ship this close to the hull of its kill gets a flat, called-out factor instead of the fade. */
export const POINT_BLANK_GAP = 40;
export const POINT_BLANK_FACTOR = 3;
export const EXTRA_LIFE_SCORES = [1_000_000, 2_500_000, 5_000_000, 8_000_000];
export const NO_MISS_BONUS = 200_000;
export const NO_BOMB_BONUS = 100_000;
export const BOMB_LEFT_BONUS = 30_000;
export const BOSS_PHASE_BONUS = 10_000;
export const BOSS_CLEAN_BONUS = 25_000; // × phase number, extra when a phase ends without a miss or bomb
export const CLEAN_BANNER_TICKS = 144; // about the boss phase pause

// Second loop (after a win): faster enemy bullets plus one aimed revenge bullet per kill
export const LOOP_BULLET_SPEED = 1.15;
export const REVENGE_SPEED = 70;

/** Self-imposed vows (bits 1 no bomb, 2 no armor, 4 focus only): each adds this much to the score factor. */
export const VOW_BONUS = [0.25, 0.5, 0.25];

// Stage rank: graded points (index = count, the last entry covers everything above it) plus one point per
// stage max multiplier and graze threshold reached; RANKS is indexed by the sum (0..9).
export const RANK_MISS_PTS = [3, 2, 1, 1, 0];
export const RANK_BOMB_PTS = [2, 1, 1, 0];
export const RANK_MULT = [3, 5];
export const RANK_GRAZES = [10, 30];
export const RANKS = ['D', 'D', 'D', 'C', 'C', 'B', 'A', 'A', 'S', 'S'];

// Items: they fly to the player on their own
export const ITEM_COLLECT_R = 10;
export const ITEM_HOMING_ACC = 1100;
export const ITEM_MAX_SPEED = 420;
export const ITEM_SIDE_DAMP = 0.9; // per tick, on the speed across the line to the ship; without it items orbit forever
export const ITEM_DELAY_TICKS = secToTicks(0.25); // brief float before homing
/** Cancelled bullets: each item starts homing this much after the one before (delay + max must stay below 255 ticks). */
export const ITEM_STAGGER_TICKS = 1;
export const ITEM_STAGGER_MAX = 96;

export const STAGE_CLEAR_DELAY_TICKS = secToTicks(2);
export const BANNER_TICKS = secToTicks(3);

// The predecessor (feature E1): the last winner's ship as the final guardian.
export const HEIR_EVERY = 8;
/** Two minutes of path; a longer fight keeps its first two minutes. */
export const HEIR_MAX_SAMPLES = 1800;
/** The path is mirrored to the boss side and kept right of this line. */
export const HEIR_MIN_X = 210;
/** Fastest the predecessor moves (px per tick), so jumps in the path never teleport it onto the player. */
export const HEIR_STEP = 1.6;
export const HEIR_PAUSE_TICKS = TICK_HZ * 2.5;
/** With a predecessor the Pontifex's last phase has only this share of its HP: the heir takes over that part, the finale stays equally long. */
export const HEIR_SHARE = 0.7;
