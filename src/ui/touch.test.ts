import { afterEach, expect, it, vi } from 'vitest';
import { lang, setLang, t } from '../i18n';
import { Menu, type Input } from '../core/input';
import { initTouch } from './touch';

const originalLang = lang;

afterEach(() => {
  setLang(originalLang);
  vi.unstubAllGlobals();
});

it('refreshes touch button labels after a language change', () => {
  const handlers: Record<string, EventListener> = {};
  const buttons: { textContent: string; className: string; addEventListener(): void }[] = [];
  const input = {
    touchPlay: false, usedTouch: false, onPlayChange: null as ((playing: boolean) => void) | null,
    onMenu: null, touchSet() {},
  } as unknown as Input;
  vi.stubGlobal('window', { addEventListener: (name: string, fn: EventListener) => { handlers[name] = fn; } });
  vi.stubGlobal('document', {
    body: { classList: { add() {}, toggle() {} }, appendChild() {} },
    createElement: () => {
      const el = { textContent: '', className: '', addEventListener() {} };
      buttons.push(el);
      return el;
    },
    documentElement: {},
  });

  initTouch(input, { clientWidth: 384 } as HTMLCanvasElement);
  handlers.pointerdown?.({ pointerType: 'touch', pointerId: 1, clientX: 0, clientY: 0 } as unknown as Event);
  setLang(originalLang === 'de' ? 'en' : 'de');
  input.onPlayChange?.(input.touchPlay);

  expect(buttons[0].textContent).toBe(t('touch.focus'));
  expect(buttons[1].textContent).toBe(t('touch.bomb'));
});

it('accepts a menu tap when fullscreen is unavailable', () => {
  const handlers: Record<string, EventListener> = {};
  let action: number | undefined;
  let tapY = -1;
  const input = {
    touchPlay: false, usedTouch: false, onPlayChange: null,
    onMenu: (m: number) => { action = m; tapY = input.tapY; }, tapY: -1, touchSet() {},
  } as unknown as Input;
  vi.stubGlobal('window', { addEventListener: (name: string, fn: EventListener) => { handlers[name] = fn; } });
  vi.stubGlobal('document', {
    body: { classList: { add() {}, toggle() {} }, appendChild() {} },
    createElement: () => ({ textContent: '', className: '', addEventListener() {} }),
    documentElement: {},
  });

  initTouch(input, {
    clientWidth: 384,
    getBoundingClientRect: () => ({ top: 0, height: 216 }),
  } as HTMLCanvasElement);
  handlers.pointerdown?.({ pointerType: 'touch', pointerId: 1, clientX: 100, clientY: 32 } as unknown as Event);
  handlers.pointerup?.({ pointerId: 1, clientX: 100, clientY: 32, type: 'pointerup' } as unknown as Event);

  expect([action, tapY]).toEqual([Menu.Ok, 32]);
});
