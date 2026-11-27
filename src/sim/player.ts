import { Action, type Input } from '../core/input';
import {
  DT, FOCUS_BLEND_S, H, PLAYER_FOCUS_SPEED, PLAYER_MARGIN_X, PLAYER_MARGIN_Y, PLAYER_SPEED, W,
} from './tuning';

export class Player {
  x = 64;
  y = H / 2;
  px = this.x;
  py = this.y;
  /** 0 = normal, 1 = fully focused; blends smoothly between the two speeds. */
  focusT = 0;

  update(input: Input): void {
    this.px = this.x;
    this.py = this.y;

    const focusTarget = input.held[Action.Focus];
    const blend = DT / FOCUS_BLEND_S;
    this.focusT = focusTarget
      ? Math.min(1, this.focusT + blend)
      : Math.max(0, this.focusT - blend);

    let dx = input.held[Action.Right] - input.held[Action.Left];
    let dy = input.held[Action.Down] - input.held[Action.Up];
    if (dx !== 0 && dy !== 0) {
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    }
    // No inertia: velocity is exactly the input direction times speed.
    const speed = PLAYER_SPEED + (PLAYER_FOCUS_SPEED - PLAYER_SPEED) * this.focusT;
    this.x = Math.min(W - PLAYER_MARGIN_X, Math.max(PLAYER_MARGIN_X, this.x + dx * speed * DT));
    this.y = Math.min(H - PLAYER_MARGIN_Y, Math.max(PLAYER_MARGIN_Y, this.y + dy * speed * DT));
  }
}
