import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Action, Input, Menu } from './input';

type Ev = { code: string; key: string; repeat: boolean; preventDefault(): void; stopImmediatePropagation(): void };
const handlers: Record<string, (e: Ev) => void> = {};
const key = (code: string, repeat = false): Ev => ({ code, key: code, repeat, preventDefault() {}, stopImmediatePropagation() {} });

beforeEach(() => {
  for (const k of Object.keys(handlers)) delete handlers[k];
  vi.stubGlobal('window', { addEventListener: (t: string, f: (e: Ev) => void) => (handlers[t] = f) });
  vi.stubGlobal('navigator', {});
});

describe('Input: Flanken (B1)', () => {
  it('Tippen zwischen zwei Ticks (runter+hoch) kommt im nächsten Tick als pressed und held an', () => {
    const inp = new Input();
    inp.autoFire = false;
    inp.latchTick();
    expect(inp.pressed[Action.Bomb]).toBe(0);
    handlers.keydown(key('KeyK'));
    handlers.keyup(key('KeyK'));
    inp.latchTick();
    expect(inp.pressed[Action.Bomb]).toBe(1);
    expect(inp.held[Action.Bomb]).toBe(1);
    inp.latchTick(); // Flanke wird genau einmal geliefert
    expect(inp.pressed[Action.Bomb]).toBe(0);
    expect(inp.held[Action.Bomb]).toBe(0);
  });

  it('gehaltene Taste: pressed nur im ersten Tick, held bleibt; Key-Repeat erzeugt keine neue Flanke', () => {
    const inp = new Input();
    inp.autoFire = false;
    handlers.keydown(key('KeyK'));
    inp.latchTick();
    handlers.keydown(key('KeyK', true));
    inp.latchTick();
    expect(inp.pressed[Action.Bomb]).toBe(0);
    expect(inp.held[Action.Bomb]).toBe(1);
  });

  it('Touch-Knopf: kurzes Tippen zwischen Ticks geht nicht verloren', () => {
    const inp = new Input();
    inp.touchSet(Action.Bomb, true);
    inp.touchSet(Action.Bomb, false);
    inp.latchTick();
    expect(inp.pressed[Action.Bomb]).toBe(1);
  });

  it('clear() (Blur) verwirft Flanken und gehaltene Tasten', () => {
    const buttons = Array.from({ length: 16 }, () => ({ pressed: false }));
    buttons[1].pressed = true;
    vi.stubGlobal('navigator', { getGamepads: () => [{ connected: true, buttons, axes: [0, 0] }] });
    const inp = new Input();
    handlers.keydown(key('KeyK'));
    inp.poll();
    inp.clear();
    inp.latchTick();
    expect(inp.pressed[Action.Bomb]).toBe(0);
    expect(inp.held[Action.Bomb]).toBe(0);
  });

  it('Gamepad-Trennung löst gehaltene Aktionen', () => {
    const buttons = Array.from({ length: 16 }, () => ({ pressed: false }));
    buttons[1].pressed = true;
    let connected = true;
    vi.stubGlobal('navigator', {
      getGamepads: () => connected ? [{ connected: true, buttons, axes: [0, 0] }] : [],
    });
    const inp = new Input();
    inp.poll();
    inp.latchTick();
    expect(inp.held[Action.Bomb]).toBe(1);

    connected = false;
    handlers.gamepaddisconnected({} as Ev);
    inp.poll();
    inp.latchTick();
    expect(inp.held[Action.Bomb]).toBe(0);
  });

  it('Gamepad löst nach Blur erst nach Loslassen eine neue Menüaktion aus', () => {
    const buttons = Array.from({ length: 16 }, () => ({ pressed: false }));
    buttons[1].pressed = true;
    vi.stubGlobal('navigator', { getGamepads: () => [{ connected: true, buttons, axes: [0, 0] }] });
    const inp = new Input();
    const menu: number[] = [];
    inp.onMenu = (m) => menu.push(m);
    inp.poll();
    expect(menu).toEqual([Menu.Back]);

    inp.clear(); // Simulate blur.
    menu.length = 0;
    buttons[1].pressed = false;
    buttons[1].pressed = true; // A press while hidden must not become a fresh edge on return.
    inp.poll();
    expect(menu).toEqual([]);

    buttons[1].pressed = false;
    inp.poll();
    buttons[1].pressed = true;
    inp.poll();
    expect(menu).toEqual([Menu.Back]);
  });
});
