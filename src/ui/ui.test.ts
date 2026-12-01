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
    ghost: new Container(),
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
    transitBoost() {},
    handle() {},
  };
  const ui = new Ui({ renderer: renderer as never, audio: audio as never, input, loop });
  return { ui, input, listeners, store };
}

describe('Ui navigation & state flows', () => {
  it('opens the first campaign run of a class with its prologue, once', async () => {
    const { ui, store } = await setupUi();
    const nav = (ui as unknown as { nav: (m: number) => void }).nav;
    nav(Menu.Ok); // title -> menu
    nav(Menu.Ok); // start -> ship selection
    nav(Menu.Ok);
    expect(ui.scene).toBe('prologue');
    for (let i = 0; i < 4; i++) nav(Menu.Ok);
    expect(ui.scene).toBe('prologue');
    nav(Menu.Ok); // last frame -> run
    expect(ui.scene).toBe('game');
    expect(JSON.parse(store.get('fs1.bests')!).prolog).toEqual([0, 1]);
    nav(Menu.Pause);
    for (let i = 0; i < 3; i++) nav(Menu.Down); // to title
    nav(Menu.Ok);
    nav(Menu.Ok); // start
    nav(Menu.Ok);
    expect(ui.scene).toBe('game');
  });

  it('replays a prologue from the menu and returns there when skipped', async () => {
    const { ui } = await setupUi();
    const nav = (ui as unknown as { nav: (m: number) => void }).nav;
    nav(Menu.Ok);
    nav(Menu.Up); // last menu entry: prologue
    nav(Menu.Ok);
    nav(Menu.Ok); // pick a ship
    expect(ui.scene).toBe('prologue');
    nav(Menu.Pause); // skip
    expect(ui.scene).toBe('menu');
    expect(ui.inRun).toBe(false);
  });

  it('clears stale score rows when switching ship class filter with Up/Down', async () => {
    const { ui } = await setupUi([
      { name: 'ACE', score: 50000, stage: 4, win: true, cls: 1 },
      { name: 'PRO', score: 25000, stage: 2, win: false, cls: 1 },
    ]);
    const page = (ui as unknown as { page: { labels: Array<{ visible: boolean; text: string }> } }).page;
    const nav = (ui as unknown as { nav: (m: number) => void }).nav;

    nav(Menu.Ok); // title -> menu
    for (let i = 0; i < 5; i++) nav(Menu.Down); // menu item 5: records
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
    for (let i = 0; i < 6; i++) nav(Menu.Down); // settings
    nav(Menu.Ok);
    expect(ui.scene).toBe('settings');

    for (let i = 0; i < 11; i++) nav(Menu.Down); // controls...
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

    // Esc from controls returns to settings (row 11), Esc from settings returns to menu (row 6)
    nav(Menu.Pause);
    expect(ui.scene).toBe('settings');
    expect((ui as unknown as { sel: number }).sel).toBe(11);
    nav(Menu.Pause);
    expect(ui.scene).toBe('menu');
    expect((ui as unknown as { sel: number }).sel).toBe(6);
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
    nav(Menu.Down); nav(Menu.Down); nav(Menu.Down); nav(Menu.Ok); // practice
    nav(Menu.Pause);
    expect(sel()).toBe(4);
  });

  it('runs the daily rite with its own records, no continue and no highscore', async () => {
    const { ui } = await setupUi();
    const save = await import('./save');
    const mod = await import('./daily');
    const state = ui as unknown as {
      world: { scoring: { score: number }; state: string; stages: unknown[]; stageIndex: number };
      startRun(cfg: object): void;
      enterGameOver(): void;
      doEnd(id: string): void;
      restart(): void;
      seed: number;
      ids: string[];
    };
    const d = mod.dailySpec(mod.dayOf());
    state.startRun({ stage: d.stage, startS: 0, practice: true, stress: false, cls: d.cls, ups: d.ups, daily: d });
    expect(state.world.stages.length).toBe(state.world.stageIndex + 1);
    state.world.scoring.score = 7000;
    state.world.state = 'gameover';
    state.enterGameOver();
    expect(state.ids).toEqual(['restart', 'share', 'title']);
    state.doEnd('cont');
    expect(ui.scene).toBe('gameover');
    expect(mod.daily).toMatchObject({ day: d.day, best: 7000, streak: 1 });
    expect(save.scores).toEqual([]);
    expect(save.bests.runs).toBe(0);
    state.restart();
    expect(state.seed).toBe(d.seed);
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

interface RushState {
  world: import('../sim/world').World;
  scene: string;
  time: number;
  bossKills: number;
  rushTicks: number;
  ids: string[];
  nav(m: number): void;
  tick(): void;
  update(dt: number): void;
  onKey(e: object): void;
  startRun(c: object): void;
  enterGameOver(): void;
}

describe('boss rush', () => {
  it('runs all eight bosses with three upgrades and leaves every campaign record alone', async () => {
    const { ui } = await setupUi();
    const state = ui as unknown as RushState;
    const save = await import('./save');
    const { damageEnemy } = await import('../sim/enemies');
    const { RUSH_BOSSES } = await import('../data/rush');
    const records = (): string => JSON.stringify([save.bests, save.scores, save.classScores, [...save.achieved], save.bestReplay]);
    const before = records();

    state.nav(Menu.Ok); // title -> menu
    state.nav(Menu.Down);
    state.nav(Menu.Down);
    state.nav(Menu.Ok); // rush -> ship selection
    expect(state.scene).toBe('ship');
    state.nav(Menu.Ok);

    let upgrades = 0;
    let flights = 0;
    let last = '';
    const seen = new Set<string>();
    for (let i = 0; i < 60_000 && state.scene !== 'victory'; i++) {
      if (state.scene === 'upgrade') {
        state.nav(Menu.Ok); // locked right after the fight
        expect(state.scene).toBe('upgrade');
        state.time += 1000;
        upgrades++;
        state.nav(Menu.Ok);
      }
      const w = state.world;
      w.player.invuln = 100;
      if (w.boss) {
        seen.add(w.boss.def.id);
        damageEnemy(w, w.boss, 100_000);
      }
      state.tick();
      state.tick();
      state.update(16);
      if (state.scene === 'transit' && last !== 'transit') flights++;
      last = state.scene;
      w.events.clear();
    }
    expect(state.scene).toBe('victory');
    expect(flights).toBe(3); // each upgrade leads into a flight that ends on its own
    expect(upgrades).toBe(3);
    expect(state.world.player.level).toBe(3);
    expect(seen.size).toBe(RUSH_BOSSES);
    expect(state.bossKills).toBe(RUSH_BOSSES);
    expect(state.ids).toEqual(['restart', 'share', 'title']);
    expect(save.rushBests.bosses).toEqual([0, RUSH_BOSSES, 0]);
    expect(save.rushBests.time[1]).toBeGreaterThan(0);
    expect(save.rushBests.time[1]).toBe(state.rushTicks); // the result screen shows the record time
    expect(records()).toBe(before);
  });

  it('has no continue after a game over, and a restart starts the trial again', async () => {
    const { ui } = await setupUi();
    const state = ui as unknown as RushState;
    const save = await import('./save');
    const key = (code: string): void => state.onKey({ code, repeat: false, preventDefault() {} });

    state.startRun({ stage: 0, startS: 0, practice: true, stress: false, rush: true });
    state.world.scoring.score = 5000;
    state.world.state = 'gameover';
    state.enterGameOver();
    key('KeyC');
    expect(state.scene).toBe('gameover');
    expect(state.ids).toEqual(['restart', 'share', 'title']);
    key('KeyR');
    expect(state.scene).toBe('game');
    expect(state.world.stages[0].id).toBe('rush1');
    expect(state.world.scoring.score).toBe(0);
    expect(state.rushTicks).toBe(0);
    expect(save.scores).toEqual([]);
  });

  it('sanitizes damaged rush records', async () => {
    await setupUi();
    const { cleanRush } = await import('./save');
    expect(cleanRush({})).toEqual({ bosses: [0, 0, 0], time: [0, 0, 0] });
    expect(cleanRush({ bosses: [99, -1, 3.5], time: 'x' as never })).toEqual({ bosses: [8, 0, 0], time: [0, 0, 0] });
  });

  it('keeps a won run when the tab closes before the victory screen', async () => {
    for (const scene of ['results', 'ending']) {
      const { ui, listeners, store } = await setupUi();
      const u = ui as unknown as { startRun: (c: object) => void; scene: string };
      u.startRun({ stage: 0, startS: 0, practice: false, stress: false });
      const w = ui.world!;
      w.stageIndex = w.stages.length - 1;
      w.state = 'clear';
      w.scoring.score = 4321;
      u.scene = scene;
      listeners.pagehide.forEach((fn) => fn({} as Event));
      listeners.pagehide.forEach((fn) => fn({} as Event));
      const list = JSON.parse(store.get('fs1.scores')!).list;
      expect(list).toHaveLength(1);
      expect(list[0]).toMatchObject({ score: 4321, win: true });
      vi.resetModules();
    }
  });

  it('lets touch and pad leave key rebinding', async () => {
    const { ui, input } = await setupUi();
    const u = ui as unknown as { nav: (m: number) => void; go: (s: string) => void; rebinding: boolean };
    u.go('controls');
    u.nav(Menu.Ok);
    expect(input.capture).not.toBeNull();
    u.nav(Menu.Ok);
    expect(input.capture).toBeNull();
    expect(u.rebinding).toBe(false);
    u.nav(Menu.Down);
    expect(ui.scene).toBe('controls');
  });

  it('starts the demo after idling in the menu and any menu input ends it on the title', async () => {
    const { ui } = await setupUi();
    const u = ui as unknown as { nav: (m: number) => void; update: (dt: number) => void; world: unknown; scene: string };
    u.nav(Menu.Ok); // title -> menu
    expect(ui.scene).toBe('menu');
    u.update(10_000);
    u.nav(Menu.Down); // input resets the idle timer
    u.update(15_000);
    expect(ui.scene).toBe('menu');
    u.update(6_000);
    expect(ui.scene).toBe('game');
    expect((u.world as { player: { cls: number } }).player.cls).toBe(0);
    u.nav(Menu.Ok); // ends the demo, starts nothing
    expect(ui.scene).toBe('title');
  });
});
