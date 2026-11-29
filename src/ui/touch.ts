import { Action, Menu, type Input } from '../core/input';
import { t } from '../i18n';
import { H, PLAYER_MARGIN_X, PLAYER_MARGIN_Y, W } from '../sim/tuning';

/** Below this movement (CSS px) a touch counts as a tap, above as a swipe. */
const SWIPE_PX = 24;

/**
 * Touch controls. In a run: one finger steers relatively (the ship follows the finger's movement,
 * not its position, so the thumb never covers it) and fires while down; buttons for focus, bomb, pause.
 * In menus: tap = OK, swipe = direction, pause button = back.
 */
export function initTouch(input: Input, canvas: HTMLCanvasElement): void {
  let ready = false;
  let steerId = -1;
  let lx = 0;
  let ly = 0;
  let menuId = -1;
  let sx = 0;
  let sy = 0;

  const button = (label: string, cls: string, onDown: (down: boolean) => void): HTMLDivElement => {
    const b = document.createElement('div');
    b.className = 'tbtn ' + cls;
    b.textContent = label;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onDown(true);
    });
    const up = (e: PointerEvent): void => {
      e.stopPropagation();
      onDown(false);
    };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    document.body.appendChild(b);
    return b;
  };

  const setup = (): void => {
    ready = true;
    document.body.classList.add('touch');
    const focus = button(t('touch.focus'), 'focus', (d) => input.touchSet(Action.Focus, d));
    const bomb = button(t('touch.bomb'), 'bomb', (d) => input.touchSet(Action.Bomb, d));
    button('II', 'pause', (d) => d && input.onMenu?.(Menu.Pause));
    input.onPlayChange = (p) => {
      document.body.classList.toggle('play', p);
      focus.textContent = t('touch.focus');
      bomb.textContent = t('touch.bomb');
    };
    document.body.classList.toggle('play', input.touchPlay);
    // Fullscreen + landscape where the browser allows it (not on iPhone Safari); failures are harmless.
    try {
      void document.documentElement.requestFullscreen?.()
        .then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape'))
        .catch(() => undefined);
    } catch { /* Fullscreen is optional on mobile browsers. */ }
  };

  const release = (): void => {
    steerId = -1;
    input.touchOn = false;
    for (const a of [Action.Up, Action.Down, Action.Left, Action.Right, Action.Fire]) input.touchSet(a, false);
  };

  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    input.usedTouch = true;
    if (!ready) setup();
    if (input.touchPlay) {
      if (input.touchOn) return; // a second finger does nothing
      steerId = e.pointerId;
      lx = e.clientX;
      ly = e.clientY;
      input.tx = input.px;
      input.ty = input.py;
      input.touchOn = true;
      input.touchSet(Action.Fire, true);
    } else {
      menuId = e.pointerId;
      sx = e.clientX;
      sy = e.clientY;
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== steerId || !input.touchOn) return;
    const k = W / canvas.clientWidth; // game px per CSS px
    input.tx = Math.min(W - PLAYER_MARGIN_X, Math.max(PLAYER_MARGIN_X, input.tx + (e.clientX - lx) * k));
    input.ty = Math.min(H - PLAYER_MARGIN_Y, Math.max(PLAYER_MARGIN_Y, input.ty + (e.clientY - ly) * k));
    lx = e.clientX;
    ly = e.clientY;
  });

  const up = (e: PointerEvent): void => {
    if (e.pointerId === steerId) release();
    if (e.pointerId !== menuId) return;
    menuId = -1;
    if (e.type === 'pointercancel' || input.touchPlay) return;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    const m = Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX ? Menu.Ok
      : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? Menu.Right : Menu.Left)
      : dy > 0 ? Menu.Down : Menu.Up;
    if (m === Menu.Ok) {
      const r = canvas.getBoundingClientRect();
      input.tapY = ((e.clientY - r.top) * H) / r.height;
    }
    input.onMenu?.(m);
    input.tapY = -1;
  };
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}
