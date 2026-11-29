import { t } from '../i18n';
export const Action = {
  Up: 0,
  Down: 1,
  Left: 2,
  Right: 3,
  Fire: 4,
  Focus: 5,
  Bomb: 6,
} as const;
export const ACTION_COUNT = 7;
export const SLOTS = 2;

/** Menu navigation events (fixed keys + gamepad). Pause = Esc / Start, Back = gamepad B. */
export const Menu = { Up: 0, Down: 1, Left: 2, Right: 3, Ok: 4, Back: 5, Pause: 6 } as const;

/** Default key codes per action, two slots each ('' = empty). */
export const DEFAULT_KEYS: string[][] = [
  ['ArrowUp', 'KeyW'],
  ['ArrowDown', 'KeyS'],
  ['ArrowLeft', 'KeyA'],
  ['ArrowRight', 'KeyD'],
  ['Space', 'KeyJ'],
  ['ShiftLeft', 'ShiftRight'],
  ['KeyK', 'KeyX'],
];

/** Browser/OS keys that must not become game bindings (F3 toggles the debug overlay). */
const RESERVED_KEYS = new Set([
  'Escape', 'Tab', 'ContextMenu', 'PrintScreen', 'MetaLeft', 'MetaRight',
  ...Array.from({ length: 12 }, (_, i) => `F${i + 1}`),
]);

export const isBindableKey = (code: string): boolean => code !== '' && !RESERVED_KEYS.has(code);

// Y and Z swap places between QWERTY and QWERTZ; a binding on one also answers to the other.
const SWAP: Record<string, string> = { KeyY: 'KeyZ', KeyZ: 'KeyY' };
const PAD_DEAD = 0.4;
/** Touch steering: closer than this (game px) to the finger target counts as arrived. */
const STEER_DEAD = 1;

/** What the simulation reads each tick (live input, replay or demo bot). */
export interface InputState {
  readonly held: Uint8Array;
  readonly pressed: Uint8Array;
}

/** Game input as seen by the simulation: `held` = state this tick, `pressed` = went down since the last tick. */
export class Input implements InputState {
  readonly held = new Uint8Array(ACTION_COUNT);
  readonly pressed = new Uint8Array(ACTION_COUNT);
  /** Menu event sink (set by the UI). */
  onMenu: ((m: number) => void) | null = null;
  /** Game-px position of a touch tap while its Menu.Ok is handled (-1 = not a tap). */
  tapX = -1;
  tapY = -1;
  /** While set, the next key press goes here instead of the game (rebinding). */
  capture: ((code: string) => void) | null = null;
  keys: string[][] = DEFAULT_KEYS.map((k) => k.slice());
  /** Real key labels learned from `KeyboardEvent.key` (layout independent display). */
  readonly labels = new Map<string, string>();
  padConnected = false;
  /** Fire is always on; holding the fire key holds fire instead. */
  autoFire = true;
  /** Touch (driven by ui/touch.ts): steering target in game px, last known ship position. */
  touchOn = false;
  tx = 0;
  ty = 0;
  px = 0;
  py = 0;
  usedTouch = false;
  /** event.timeStamp of the last fresh action keydown, 0 = already measured (debug latency). */
  downTs = 0;
  onPlayChange: ((playing: boolean) => void) | null = null;
  private playing = false;

  private map: Record<string, number> = {};
  private readonly kdown = new Uint8Array(ACTION_COUNT);
  private readonly pdown = new Uint8Array(ACTION_COUNT);
  private readonly tdown = new Uint8Array(ACTION_COUNT);
  private readonly latched = new Uint8Array(ACTION_COUNT);
  private readonly padPrev = new Uint8Array(ACTION_COUNT + 3); // actions + A, B, Start
  private readonly padNow = new Uint8Array(ACTION_COUNT + 3);

  constructor() {
    this.setKeys(this.keys);
    window.addEventListener('keydown', (e) => {
      if (e.key.length === 1) this.labels.set(e.code, e.key.toUpperCase());
      if (this.capture) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) this.capture(e.code);
        return;
      }
      const a = this.lookup(e.code);
      if (a === undefined) return;
      e.preventDefault();
      if (!e.repeat) this.downTs = e.timeStamp;
      if (!e.repeat) this.latched[a] = 1; // kept until the next tick so short taps are never lost
      this.kdown[a] = 1;
    });
    window.addEventListener('keyup', (e) => {
      const a = this.lookup(e.code);
      if (a !== undefined) this.kdown[a] = 0;
    });
    window.addEventListener('gamepadconnected', () => (this.padConnected = true));
    window.addEventListener('gamepaddisconnected', () => {
      this.padConnected = !!this.firstPad();
      if (!this.padConnected) this.clearPad();
    });
    this.padConnected = !!this.firstPad();
  }

  setKeys(keys: string[][]): void {
    this.keys = keys;
    this.map = {};
    for (let a = 0; a < ACTION_COUNT; a++) for (const c of keys[a]) if (c) this.map[c] = a;
  }

  private lookup(code: string): number | undefined {
    return this.map[code] ?? (SWAP[code] ? this.map[SWAP[code]] : undefined);
  }

  private firstPad(): Gamepad | null {
    if (!navigator.getGamepads) return null;
    for (const g of navigator.getGamepads()) if (g && g.connected) return g;
    return null;
  }

  private clearPad(): void {
    this.padNow.fill(0);
    // Treat current buttons as held until a poll sees them neutral, preventing fresh edges after blur/reconnect.
    this.padPrev.fill(1);
    this.pdown.fill(0);
  }

  /** Gamepad: sticks/d-pad move, A fire, B bomb, LB/RB focus, Start pause. Call every frame and before every tick. */
  poll(): void {
    if (!this.padConnected) return;
    const g = this.firstPad();
    if (!g) {
      this.padConnected = false;
      this.clearPad();
      return;
    }
    const b = g.buttons;
    const ax = g.axes;
    const n = this.padNow;
    const pressed = (i: number): boolean => i < b.length && b[i].pressed;
    n[Action.Up] = +((ax[1] ?? 0) < -PAD_DEAD || pressed(12));
    n[Action.Down] = +((ax[1] ?? 0) > PAD_DEAD || pressed(13));
    n[Action.Left] = +((ax[0] ?? 0) < -PAD_DEAD || pressed(14));
    n[Action.Right] = +((ax[0] ?? 0) > PAD_DEAD || pressed(15));
    n[Action.Fire] = +(pressed(0) || pressed(7));
    n[Action.Focus] = +(pressed(4) || pressed(5) || pressed(6));
    n[Action.Bomb] = +(pressed(1) || pressed(2));
    n[ACTION_COUNT] = +pressed(0);
    n[ACTION_COUNT + 1] = +pressed(1);
    n[ACTION_COUNT + 2] = +pressed(9);
    for (let i = 0; i < ACTION_COUNT; i++) {
      if (n[i] && !this.padPrev[i]) this.latched[i] = 1;
      this.pdown[i] = n[i];
    }
    const m = this.onMenu;
    if (m) {
      const edge = (i: number): boolean => n[i] === 1 && this.padPrev[i] === 0;
      if (edge(Action.Up)) m(Menu.Up);
      if (edge(Action.Down)) m(Menu.Down);
      if (edge(Action.Left)) m(Menu.Left);
      if (edge(Action.Right)) m(Menu.Right);
      if (edge(ACTION_COUNT)) m(Menu.Ok);
      if (edge(ACTION_COUNT + 1)) m(Menu.Back);
      if (edge(ACTION_COUNT + 2)) m(Menu.Pause);
    }
    this.padPrev.set(n);
  }

  /** True while a live run is being played (touch steers instead of navigating menus). */
  get touchPlay(): boolean {
    return this.playing;
  }
  set touchPlay(p: boolean) {
    if (p === this.playing) return;
    this.playing = p;
    this.onPlayChange?.(p);
  }

  /** Touch button / finger state for one action. */
  touchSet(a: number, down: boolean): void {
    if (down && !this.tdown[a]) this.latched[a] = 1;
    this.tdown[a] = +down;
  }

  /** Turns the finger target into digital directions; call before latchTick with the ship position. */
  steer(px: number, py: number): void {
    this.px = px;
    this.py = py;
    if (!this.touchOn) return;
    const t = this.tdown;
    t[Action.Up] = +(this.ty < py - STEER_DEAD);
    t[Action.Down] = +(this.ty > py + STEER_DEAD);
    t[Action.Left] = +(this.tx < px - STEER_DEAD);
    t[Action.Right] = +(this.tx > px + STEER_DEAD);
  }

  /** Call once at the start of every simulation tick. */
  latchTick(): void {
    for (let i = 0; i < ACTION_COUNT; i++) {
      this.pressed[i] = this.latched[i];
      this.latched[i] = 0;
      this.held[i] = this.kdown[i] | this.pdown[i] | this.tdown[i] | this.pressed[i];
    }
    if (this.autoFire) this.held[Action.Fire] = 1 - (this.kdown[Action.Fire] | this.pdown[Action.Fire]);
  }

  /** On blur no keyup arrives, so drop everything. */
  clear(): void {
    this.kdown.fill(0);
    this.tdown.fill(0);
    this.touchOn = false;
    this.tapX = this.tapY = -1;
    this.latched.fill(0);
    this.clearPad();
  }

  /** Display name of a key code, e.g. "W", "PFEIL OBEN". */
  label(code: string): string {
    if (!code) return '-';
    const l = this.labels.get(code);
    if (l && l !== ' ') return l;
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code.startsWith('Numpad')) return 'NUM ' + code.slice(6).toUpperCase();
    switch (code) {
      case 'ArrowUp': return t('key.up');
      case 'ArrowDown': return t('key.down');
      case 'ArrowLeft': return t('key.left');
      case 'ArrowRight': return t('key.right');
      case 'ShiftLeft': return 'SHIFT L';
      case 'ShiftRight': return 'SHIFT R';
      case 'ControlLeft': return t('key.ctrlL');
      case 'ControlRight': return t('key.ctrlR');
      case 'AltLeft': return 'ALT L';
      case 'AltRight': return 'ALT R';
      case 'Space': return t('key.space');
      case 'Enter': return 'ENTER';
      case 'Backspace': return t('key.backspace');
      case 'Tab': return 'TAB';
      default: return code.toUpperCase();
    }
  }
}
