import { Action, type InputState } from '../core/input';
import { Ev } from '../core/events';
import type { UpgradeId } from './defs';
import {
  BOMB_INVULN_TICKS, BOMB_TICKS, DRONE_OFFSET_Y, DT, FOCUS_BLEND_S, H, LIVES_START, PLAYER_MARGIN_X, PLAYER_MARGIN_Y,
  FLANK_ANGLE, FLANK_DMG, PLAYER_START_X, RESPAWN_TICKS, RESPAWN_X, SEEK_DMG, SEEK_SPEED, SHOT_DMG, SHOT_JITTER, SHOT_SPEED, SHOT_SPREAD_STEP, SHOT_SPREAD_STEP_START,
  UPGRADE_DMG_FACTOR, W,
} from './tuning';
import { SHIP_CLASSES } from '../data/ships';
import type { World } from './world';

/** Player shot kinds (renderer sprites). */
export const ShotKind = { Normal: 0, Focus: 1, Drone: 2, Heavy: 3, Seek: 4 } as const;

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
  /** Vow "focus only": the ship flies and fires focused the whole run. */
  focusOnly = false;

  /** Ship class (index into SHIP_CLASSES); 1 = Zealot, the original ship. Set via setClass before the run. */
  cls = 1;
  lives = LIVES_START;
  bombs = SHIP_CLASSES[1].bombs;
  maxBombs = SHIP_CLASSES[1].bombs;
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
  /** Enemies each shot passes through before it stops. */
  pierce = 0;
  /** Homing sparks per fourth volley. */
  seek = 0;
  /** Angled and rear guns. */
  flank = 0;
  /** Continuous laser level (world.updateLaser). */
  laser = 0;
  private volleys = 0;
  /** Armor: extra hits per life before the lethal one; refilled on respawn and by repair items. */
  shield = SHIP_CLASSES[1].armor;
  shieldMax = SHIP_CLASSES[1].armor;

  setClass(i: number): void {
    const c = SHIP_CLASSES[i];
    this.cls = i;
    this.bombs = this.maxBombs = c.bombs;
    this.shield = this.shieldMax = c.armor;
  }

  get alive(): boolean {
    return !this.dead && this.respawn === 0 && this.hitTimer === 0;
  }

  /** Can be hit by bullets right now. */
  get vulnerable(): boolean {
    return this.alive && this.invuln === 0;
  }

  /** One package raises the ship one level, however many parts it has. */
  applyPackage(parts: readonly UpgradeId[]): void {
    this.level = Math.min(3, this.level + 1);
    for (const id of parts) this.applyPart(id);
  }

  private applyPart(id: UpgradeId): void {
    switch (id) {
      case 'spread': this.spread++; break;
      case 'rate': this.rate++; break;
      case 'lance': this.lance++; break;
      case 'drones': this.drones++; break;
      case 'bombs': this.maxBombs++; this.bombs = this.maxBombs; break;
      case 'shield': this.shieldMax++; this.shield = this.shieldMax; break;
      case 'life': this.lives++; break;
      case 'pierce': this.pierce++; break;
      case 'seek': this.seek++; break;
      case 'flank': this.flank++; break;
      case 'laser': this.laser++; break;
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
    if ((input.pressed[Action.Bomb] || w.bombQueued) && this.bombs > 0 && this.bombTicks === 0) {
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

    const focusTarget = this.focusOnly ? 1 : input.held[Action.Focus];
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
    const c = SHIP_CLASSES[this.cls];
    const speed = c.speed + (c.focusSpeed - c.speed) * this.focusT;
    this.x = Math.min(W - PLAYER_MARGIN_X, Math.max(PLAYER_MARGIN_X, this.x + dx * speed * DT));
    this.y = Math.min(H - PLAYER_MARGIN_Y, Math.max(PLAYER_MARGIN_Y, this.y + dy * speed * DT));

    this.firing = input.held[Action.Fire] === 1;
    if (this.fireCd > 0) this.fireCd--;
    if (this.firing && this.fireCd === 0) {
      this.fireCd = this.rate > 0 ? c.everyFast : c.every;
      this.volley(w, focusTarget === 1);
    }
  }

  private shot(w: World, x: number, y: number, a: number, kind: number, dmg: number, speed = SHOT_SPEED): void {
    const j = a + w.rng.range(-SHOT_JITTER, SHOT_JITTER);
    const i = w.playerShots.spawn(x, y, Math.cos(j) * speed, Math.sin(j) * speed, kind);
    if (i < 0) return;
    w.playerShots.val[i] = dmg;
    w.playerShots.flags[i] = this.pierce; // enemies left to pass through
  }

  private volley(w: World, focus: boolean): void {
    const c = SHIP_CLASSES[this.cls];
    const mul = Math.pow(UPGRADE_DMG_FACTOR, this.level);
    const x = this.x + 8;
    if (focus) {
      // Concentrated, stronger lance: parallel lanes.
      const lanes = 2 + this.lance;
      for (let k = 0; k < lanes; k++) this.shot(w, x, this.y + (k - (lanes - 1) / 2) * 3, 0, c.heavy ? ShotKind.Heavy : ShotKind.Focus, c.focusDmg * mul);
    } else {
      const streams = c.streams + 2 * this.spread;
      const step = this.spread > 0 ? SHOT_SPREAD_STEP : SHOT_SPREAD_STEP_START;
      for (let k = 0; k < streams; k++) {
        this.shot(w, x, this.y, (k - (streams - 1) / 2) * step, c.heavy ? ShotKind.Heavy : ShotKind.Normal, c.shotDmg * mul);
      }
    }
    for (let d = 0; d < this.drones; d++) {
      const side = d === 0 ? 1 : -1;
      const a = focus ? 0 : side * SHOT_SPREAD_STEP * 0.6;
      this.shot(w, this.x, this.y + side * DRONE_OFFSET_Y, a, ShotKind.Drone, SHOT_DMG * mul);
    }
    if (this.flank > 0) {
      const kind = c.heavy ? ShotKind.Heavy : ShotKind.Normal; // must read as the ship's own fire, not as debris
      this.shot(w, this.x, this.y - 3, -FLANK_ANGLE, kind, FLANK_DMG * mul);
      this.shot(w, this.x, this.y + 3, FLANK_ANGLE, kind, FLANK_DMG * mul);
      this.shot(w, this.x - 8, this.y, Math.PI, kind, FLANK_DMG * mul);
    }
    // Seekers leave up and down and then curve onto the nearest enemy (world.updateShots).
    if (this.seek > 0 && (++this.volleys & 3) === 0) {
      for (let k = 0; k < this.seek; k++) {
        const side = (((this.volleys >> 2) + k) & 1) === 1 ? 1 : -1;
        this.shot(w, this.x, this.y + side * 5, side * 0.8, ShotKind.Seek, SEEK_DMG * mul, SEEK_SPEED);
      }
    }
    w.events.push(Ev.PlayerShot, this.x, this.y, focus ? 1 : 0);
  }
}
