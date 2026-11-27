export const Action = {
  Up: 0,
  Down: 1,
  Left: 2,
  Right: 3,
  Fire: 4,
  Focus: 5,
  Bomb: 6,
} as const;
const ACTION_COUNT = 7;

const BINDINGS: Record<string, number> = {
  ArrowUp: Action.Up, KeyW: Action.Up,
  ArrowDown: Action.Down, KeyS: Action.Down,
  ArrowLeft: Action.Left, KeyA: Action.Left,
  ArrowRight: Action.Right, KeyD: Action.Right,
  KeyJ: Action.Fire, KeyZ: Action.Fire, KeyY: Action.Fire,
  ShiftLeft: Action.Focus, ShiftRight: Action.Focus,
  KeyK: Action.Bomb, KeyX: Action.Bomb,
};

/** Game input as seen by the simulation: `held` = state this tick, `pressed` = went down since the last tick. */
export class Input {
  readonly held = new Uint8Array(ACTION_COUNT);
  readonly pressed = new Uint8Array(ACTION_COUNT);
  private readonly down = new Uint8Array(ACTION_COUNT);
  private readonly latched = new Uint8Array(ACTION_COUNT);

  constructor() {
    window.addEventListener('keydown', (e) => {
      const a = BINDINGS[e.code];
      if (a === undefined) return;
      e.preventDefault();
      if (!e.repeat) this.latched[a] = 1; // kept until the next tick so short taps are never lost
      this.down[a] = 1;
    });
    window.addEventListener('keyup', (e) => {
      const a = BINDINGS[e.code];
      if (a !== undefined) this.down[a] = 0;
    });
  }

  /** Call once at the start of every simulation tick. */
  latchTick(): void {
    for (let i = 0; i < ACTION_COUNT; i++) {
      this.pressed[i] = this.latched[i];
      this.latched[i] = 0;
      this.held[i] = this.down[i] | this.pressed[i];
    }
  }

  /** On blur no keyup arrives, so drop everything. */
  clear(): void {
    this.down.fill(0);
    this.latched.fill(0);
  }
}
