import { Action, type InputState } from '../core/input';
import { Ev } from '../core/events';
import type { UpgradeId } from './defs';
import {
  ARMOR_START, BOMB_INVULN_TICKS, BOMB_TICKS, BOMBS_PER_LIFE, DRONE_OFFSET_Y, DT, FOCUS_BLEND_S, FOCUS_SHOT_DMG, H,
  LIVES_START, PLAYER_FOCUS_SPEED, PLAYER_MARGIN_X, PLAYER_MARGIN_Y, PLAYER_SPEED, PLAYER_START_X, RESPAWN_TICKS,
  RESPAWN_X, SHOT_DMG, SHOT_EVERY_TICKS, SHOT_EVERY_TICKS_FAST, SHOT_JITTER, SHOT_SPEED, SHOT_SPREAD_STEP,
  SHOT_SPREAD_STEP_START,
  UPGRADE_DMG_FACTOR, W,
} from './tuning';
import type { World } from './world';

/** Player shot kinds (renderer sprites). */
export const ShotKind = { Normal: 0, Focus: 1, Drone: 2 } as const;

export class Player {
  x = PLAYER_START_X;
  y = H / 2;
  px = this.x;
  py = this.y;
  /** 0 = normal, 1 = fully focused; blends smoothly between the two speeds. */
  focusT = 0;
  /** -1..1 vertical input, for the renderer's bank frames. */
  tilt = 0;
  firing = false;

  lives = LIVES_START;
  bombs = BOMBS_PER_LIFE;
  maxBombs = BOMBS_PER_LIFE;
  invuln = 0;
  /** >0: hit taken, death-bomb window open. */
  hitTimer = 0;
  /** >0: flying back in after a death, no control. */
  respawn = 0;
  bombTicks = 0;
  /** Out of lives. */
  dead = false;
  private fireCd = 0;

  // Upgrades (Phase 2); level = number of upgrades taken = visible ship stage 0..3.
  level = 0;
  spread = 0;
  rate = 0;
  lance = 0;
  drones = 0;
  /** Armor: extra hits per life before the lethal one; refilled on respawn and by repair items. */
  shield = ARMOR_START;
  shieldMax = ARMOR_START;

  get alive(): boolean {
    return !this.dead && this.respawn === 0 && this.hitTimer === 0;
  }

  /** Can be hit by bullets right now. */
  get vulnerable(): boolean {
    return this.alive && this.invuln === 0;
  }

  applyUpgrade(id: UpgradeId): void {
    this.level = Math.min(3, this.level + 1);
    switch (id) {
      case 'spread': this.spread++; break;
      case 'rate': this.rate++; break;
      case 'lance': this.lance++; break;
      case 'drones': this.drones++; break;
      case 'bombs': this.maxBombs++; this.bombs = this.maxBombs; break;
      case 'shield': this.shieldMax++; this.shield = this.shieldMax; break;
      case 'life': this.lives++; break;
    }
  }

  update(w: World, input: InputState): void {
    this.px = this.x;
    this.py = this.y;
    if (this.invuln > 0) this.invuln--;
    if (this.bombTicks > 0) this.bombTicks--;
    if (this.dead) return;

    if (this.respawn > 0) {
      // Glide in from the left edge.
      this.respawn--;
      const u = 1 - this.respawn / RESPAWN_TICKS;
      this.x = -16 + (RESPAWN_X + 16) * (1 - (1 - u) * (1 - u));
      this.y = H / 2;
      this.firing = false;
      if (this.respawn === 0) w.events.push(Ev.Respawn, this.x, this.y);
      return;
    }

    // Bomb (also inside the death-bomb window, which cancels the pending death).
    if (input.pressed[Action.Bomb] && this.bombs > 0 && this.bombTicks === 0) {
      this.bombs--;
      this.bombTicks = BOMB_TICKS;
      this.invuln = Math.max(this.invuln, BOMB_INVULN_TICKS);
      this.hitTimer = 0;
      w.onBomb();
    }

    if (this.hitTimer > 0) {
      if (--this.hitTimer === 0) w.onPlayerDeath();
      return; // frozen during the short death-bomb window
    }

    const focusTarget = input.held[Action.Focus];
    const blend = DT / FOCUS_BLEND_S;
    this.focusT = focusTarget ? Math.min(1, this.focusT + blend) : Math.max(0, this.focusT - blend);

    let dx = input.held[Action.Right] - input.held[Action.Left];
    let dy = input.held[Action.Down] - input.held[Action.Up];
    this.tilt = dy;
    if (dx !== 0 && dy !== 0) {
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    }
    // No inertia: velocity is exactly the input direction times speed.
    const speed = PLAYER_SPEED + (PLAYER_FOCUS_SPEED - PLAYER_SPEED) * this.focusT;
    this.x = Math.min(W - PLAYER_MARGIN_X, Math.max(PLAYER_MARGIN_X, this.x + dx * speed * DT));
    this.y = Math.min(H - PLAYER_MARGIN_Y, Math.max(PLAYER_MARGIN_Y, this.y + dy * speed * DT));

    this.firing = input.held[Action.Fire] === 1;
    if (this.fireCd > 0) this.fireCd--;
    if (this.firing && this.fireCd === 0) {
      this.fireCd = this.rate > 0 ? SHOT_EVERY_TICKS_FAST : SHOT_EVERY_TICKS;
      this.volley(w, focusTarget === 1);
    }
  }

  private shot(w: World, x: number, y: number, a: number, kind: number, dmg: number): void {
    const j = a + w.rng.range(-SHOT_JITTER, SHOT_JITTER);
    const i = w.playerShots.spawn(x, y, Math.cos(j) * SHOT_SPEED, Math.sin(j) * SHOT_SPEED, kind);
    if (i >= 0) w.playerShots.val[i] = dmg;
  }

  private volley(w: World, focus: boolean): void {
    const mul = Math.pow(UPGRADE_DMG_FACTOR, this.level);
    const x = this.x + 8;
    if (focus) {
      // Concentrated, stronger lance: parallel lanes.
      const lanes = 2 + this.lance;
      for (let k = 0; k < lanes; k++) this.shot(w, x, this.y + (k - (lanes - 1) / 2) * 3, 0, ShotKind.Focus, FOCUS_SHOT_DMG * mul);
    } else {
      const streams = 3 + 2 * this.spread;
      const step = this.spread > 0 ? SHOT_SPREAD_STEP : SHOT_SPREAD_STEP_START;
      for (let k = 0; k < streams; k++) {
        this.shot(w, x, this.y, (k - (streams - 1) / 2) * step, ShotKind.Normal, SHOT_DMG * mul);
      }
    }
    for (let d = 0; d < this.drones; d++) {
      const side = d === 0 ? 1 : -1;
      const a = focus ? 0 : side * SHOT_SPREAD_STEP * 0.6;
      this.shot(w, this.x, this.y + side * DRONE_OFFSET_Y, a, ShotKind.Drone, SHOT_DMG * mul);
    }
    w.events.push(Ev.PlayerShot, this.x, this.y, focus ? 1 : 0);
  }
}
