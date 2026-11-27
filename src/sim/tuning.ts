// All gameplay tuning values live here. Units: pixels (internal 384×216), seconds, ticks.

export const W = 384;
export const H = 216;

export const TICK_HZ = 120;
export const DT = 1 / TICK_HZ;
export const TICK_MS = 1000 / TICK_HZ;
export const MAX_FRAME_MS = 250; // guards against the spiral of death after stalls
export const MAX_STEPS_PER_FRAME = 8;

export const ENEMY_BULLET_CAP = 8192;

export const PLAYER_SPEED = 160;
export const PLAYER_FOCUS_SPEED = 105;
export const FOCUS_BLEND_S = 0.08;
export const PLAYER_MARGIN_X = 8;
export const PLAYER_MARGIN_Y = 6;
export const PLAYER_HITBOX_R = 1.5;
export const GRAZE_R = 12;

export const BULLET_HIT_FACTOR = 0.6; // collision radius relative to the visible radius
export const NO_SPAWN_R = 24; // bullets never spawn this close to the player hitbox
export const CULL_MARGIN = 16;
