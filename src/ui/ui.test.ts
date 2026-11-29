import { afterEach, describe, expect, it, vi } from 'vitest';
import { Action, Menu } from '../core/input';
import { Loop } from '../core/loop';
import { Ev } from '../core/events';

vi.mock('pixi.js', () => {
  class FakeObj {
    children: FakeObj[] = [];
    visible = true;
    alpha = 1;
    tint = 0xffffff;
    width = 0;
    height = 0;
    x = 0;
    y = 0;
    rotation = 0;
    texture: unknown = null;
    anchor = { set() {} };
    scale = { set() {}, copyFrom() {} };
    position = { set: (x: number, y: number) => { this.x = x; this.y = y; } };
    addChild(...xs: FakeObj[]): FakeObj { this.children.push(...xs); return xs[0]; }
    addChildAt(x: FakeObj, i: number): FakeObj { this.children.splice(i, 0, x); return x; }
  }
  class FakeGraphics extends FakeObj {
    rect(): { fill: () => void } { return { fill() {} }; }
    clear(): void {}
  }
  return {
    Container: FakeObj,
    Sprite: FakeObj,
    Graphics: FakeGraphics,
    Texture: { WHITE: {} },
  };
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function setupUi(storedScores: unknown[] = []) {
  const listeners: Record<string, EventListener[]> = {};
  const store = new Map<string, string>([
    ['fs1.scores', JSON.stringify({ list: storedScores })],
  ]);
  vi.stubGlobal('window', {
    addEventListener: (name: string, fn: EventListener) => { (listeners[name] ??= []).push(fn); },
  });
  vi.stubGlobal('location', { search: '' });
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  vi.resetModules();

  const { Input } = await import('../core/input');
  const { Ui } = await import('./ui');
  const { Container } = await import('pixi.js');

  const input = new Input();
  const loop = new Loop(() => {}, () => {});
  const atlas = {
    ship: Array.from({ length: 12 }, () => [{}, {}, {}]),
    shots: [{}, {}, {}, {}],
    drone: [{}, {}],
    items: [{}, {}, {}],
    bullets: [],
    digits: [],
    hitbox: {},
    ring: {},
    glow: {},
    px: {},
    enemy: () => ({ tex: {}, white: {}, R: 8 }),
    portrait: () => ({}),
  };
  const renderer = {
    ui: new Container(),
    radio: new Container(),
    hud: new Container(),
    atlas,
    options: { shake: true, reduceFlash: false },
    dimBg: false,
  };
  const audio = {
    volumes: { master: 0.8, music: 0.7, sfx: 0.9 },
    applyVolumes() {},
    unlock() {},
    playMusic() {},
    setPaused() {},
    ui() {},
    resetRun() {},
    voice() {},
    stopVoice() {},
    handle() {},
  };
  const ui = new Ui({ renderer: renderer as never, audio: audio as never, input, loop });
  return { ui, input, listeners };
}

describe('Ui navigation & state flows', () => {
  it('clears stale score rows when switching ship class filter with Up/Down', async () => {
    const { ui } = await setupUi([
      { name: 'ACE', score: 50000, stage: 4, win: true, cls: 1 },
      { name: 'PRO', score: 25000, stage: 2, win: false, cls: 1 },
    ]);
    const page = (ui as unknown as { page: { labels: Array<{ visible: boolean; text: string }> } }).page;
    const nav = (ui as unknown as { nav: (m: number) => void }).nav;

    nav(Menu.Ok); // title -> menu
    nav(Menu.Down); nav(Menu.Down); nav(Menu.Down); // menu item 3: records
    nav(Menu.Ok);
    expect(ui.scene).toBe('scores');
    expect(page.labels[3].visible).toBe(true);
    expect(page.labels[4].visible).toBe(true);

    // Switch to Bastion (cls 2, empty) -> old rows 3 & 4 must be hidden
    nav(Menu.Up);
    expect(page.labels[2].visible).toBe(true);
    expect(page.labels[3].visible).toBe(false);
    expect(page.labels[4].visible).toBe(false);

    // Switch back to All Ships -> "NO ENTRIES YET" at slot 2 must be hidden
    nav(Menu.Down);
    expect(page.labels[2].visible).toBe(false);
    expect(page.labels[3].visible).toBe(true);
  });

  it('returns from controls to its origin and rejects reserved keys while rebinding', async () => {
    const { ui, input } = await setupUi();
    const nav = (ui as unknown as { nav: (m: number) => void }).nav;
    const { settings } = await import('./save');

    nav(Menu.Ok); // title -> menu
    for (let i = 0; i < 4; i++) nav(Menu.Down); // settings
    nav(Menu.Ok);
    expect(ui.scene).toBe('settings');

    for (let i = 0; i < 9; i++) nav(Menu.Down); // controls...
    nav(Menu.Ok);
    expect(ui.scene).toBe('controls');

    // Start rebinding Up slot 0
    nav(Menu.Ok);
    expect(input.capture).not.toBeNull();
    input.capture?.('F3'); // reserved: must stay in capture mode and not bind F3
    expect(input.capture).not.toBeNull();
    expect(settings.keys[Action.Up][0]).not.toBe('F3');

    input.capture?.('KeyI'); // valid key
    expect(input.capture).toBeNull();
    expect(settings.keys[Action.Up][0]).toBe('KeyI');

    // Esc from controls returns to settings (row 9), Esc from settings returns to menu (row 4)
    nav(Menu.Pause);
    expect(ui.scene).toBe('settings');
    expect((ui as unknown as { sel: number }).sel).toBe(9);
    nav(Menu.Pause);
    expect(ui.scene).toBe('menu');
    expect((ui as unknown as { sel: number }).sel).toBe(4);
  });

  it('returns to the main menu entry a subpage was opened from', async () => {
    const { ui } = await setupUi();
    const nav = (ui as unknown as { nav: (m: number) => void }).nav;
    const sel = () => (ui as unknown as { sel: number }).sel;

    nav(Menu.Ok); // title -> menu
    nav(Menu.Down); nav(Menu.Ok); // help
    nav(Menu.Pause);
    expect(ui.scene).toBe('menu');
    expect(sel()).toBe(1);
    nav(Menu.Down); nav(Menu.Ok); // practice
    nav(Menu.Pause);
    expect(sel()).toBe(2);
  });

  it('keeps the highscore when the player continues or quits the second loop', async () => {
    const { ui } = await setupUi();
    const save = await import('./save');
    const state = ui as unknown as {
      world: { scoring: { score: number }; state: string; loop: number };
      startRun(cfg: object): void;
      enterGameOver(): void;
      doEnd(id: string): void;
      toTitle(): void;
    };
    const run = { stage: 0, startS: 0, practice: false, stress: false };

    state.startRun(run);
    state.world.scoring.score = 5000;
    state.world.state = 'gameover';
    state.enterGameOver();
    state.doEnd('cont');
    expect(save.scores.map((e) => e.score)).toEqual([5000]);

    // The continued run itself never counts.
    state.world.scoring.score = 9000;
    state.toTitle();
    expect(save.scores.map((e) => e.score)).toEqual([5000]);

    state.startRun(run);
    state.world.loop = 2;
    state.world.scoring.score = 7000;
    state.toTitle();
    expect(save.scores.map((e) => e.score)).toEqual([7000, 5000]);
  });

  it('keeps the highscore when the tab closes on game over or during the death animation', async () => {
    const { ui, listeners } = await setupUi();
    const save = await import('./save');
    const state = ui as unknown as {
      world: { scoring: { score: number }; state: string };
      startRun(cfg: object): void;
      enterGameOver(): void;
    };
    const run = { stage: 0, startS: 0, practice: false, stress: false };
    const closeTab = (): void => listeners.pagehide.forEach((f) => f({} as Event));

    state.startRun(run);
    state.world.scoring.score = 5000;
    closeTab(); // quitting a living first run is abandoning it
    expect(save.scores).toEqual([]);

    state.world.state = 'gameover';
    closeTab(); // game over screen not reached yet
    expect(save.scores.map((e) => e.score)).toEqual([5000]);

    state.startRun(run);
    state.world.scoring.score = 6000;
    state.world.state = 'gameover';
    state.enterGameOver();
    closeTab();
    expect(save.scores.map((e) => e.score)).toEqual([6000, 5000]);
  });

  it('skips boss introduction dialogue when practicing a later phase', async () => {
    const { ui } = await setupUi();
    const state = ui as unknown as {
      world: unknown;
      runCfg: { practice: boolean };
      debugPhase: number;
      say: ReturnType<typeof vi.fn>;
      dlg: { update: ReturnType<typeof vi.fn> };
      updateDialogue(w: unknown, dt: number): void;
    };
    const world = {
      events: { count: 1, type: [Ev.BossEnter] },
      boss: { def: { id: 'frigate', boss: { name: 'boss.frigate.name' } } },
      stageIndex: 1, stage: null, loop: 1, player: { cls: 0, y: 100 },
    };
    state.world = world;
    state.runCfg = { practice: true };
    state.debugPhase = 1;
    state.say = vi.fn();
    state.dlg.update = vi.fn();

    state.updateDialogue(world, 0);

    expect(state.say).not.toHaveBeenCalled();
  });
});
