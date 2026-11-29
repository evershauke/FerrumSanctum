import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Action, Input } from './input';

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
    const inp = new Input();
    handlers.keydown(key('KeyK'));
    inp.clear();
    inp.latchTick();
    expect(inp.pressed[Action.Bomb]).toBe(0);
    expect(inp.held[Action.Bomb]).toBe(0);
  });
});
