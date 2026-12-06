import { Container, Sprite, type Texture } from 'pixi.js';
import { LANGS, lang, setLang, t, tf, tk, type Key } from '../i18n';
import type { AudioEngine } from '../audio/audio';
import { Action, ACTION_COUNT, DEFAULT_KEYS, isBindableKey, Menu, SLOTS, type Input } from '../core/input';
import type { Loop } from '../core/loop';
import { Ev, EventQueue } from '../core/events';
import { STAGES } from '../data/stages';
import { RUSH, RUSH_BOSSES } from '../data/rush';
import { ENEMIES } from '../data/enemies';
import { rateBonus, SHIP_CLASSES } from '../data/ships';
import { PACKAGES, UPGRADES } from '../data/upgrades';
import type { Renderer } from '../render/renderer';
import type { PackageId, UpgradeId } from '../sim/defs';
import { Bot } from '../sim/bot';
import { becomeHeir, nextPhase } from '../sim/enemies';
import { Recorder, ReplayPlayer, type Replay } from '../sim/replay';
import { MAX_STRESS_LEVEL } from '../sim/stress';
import { TICK_HZ } from '../sim/tuning';
import { World, partsOf } from '../sim/world';
import { vowFactor } from '../sim/scoring';
import { dialogue } from '../data/dialogue';
import { COL, ICON, Label, rect, wrap } from './font';
import { Dialogue } from './dialogue';
import { PROLOGUE, PrologueView } from './prologue';
import { BOOST_MS, LATCH_MS, SWAP_MS, TRANSIT_MS, TransitView } from './transit';
import { ChoirVoice } from './choir';
import { HeirTrack, SAMPLE_HEIR } from './heir';
import type { Heir } from '../sim/heir';
import { WreckTrail, type Wreck } from './wrecks';
import { fmt, Hud, vowSeal } from './hud';
import { ACHIEVEMENTS, AchievementTracker } from './achievements';
import { achieved, addScore, bestReplay, bests, betterRank, classQualifies, classScores, offerReplay, offerRush, qualifies, rememberWreck, rushBests, saveAchieved, saveBests, saveSettings, scores, settings, wrecks } from './save';
import { Page } from './screens';
import { howFar, retrySpot } from './retry';
import { closeCopyBox, copyText, scoreText } from './scorecard';
import { downloadReplay, pickReplayFile } from './replay-file';
import { dailySpec, dayOf, daily as dailyBests, offerDaily, todayBest, type DailySpec } from './daily';
import { drawDaily, drawDailyEnd } from './daily-screen';
import { GhostTrack } from './ghost';
import { GhostView } from './ghost-view';
import { closeTag, ScoreTags } from './score-tags';

declare const __VERSION__: string;

type Scene =
  | 'daily' | 'title' | 'menu' | 'ship' | 'practice' | 'scores' | 'settings' | 'controls' | 'help'
  | 'game' | 'pause' | 'results' | 'upgrade' | 'gameover' | 'victory' | 'name' | 'ending' | 'prologue' | 'transit';

export interface UiDeps {
  renderer: Renderer;
  audio: AudioEngine;
  input: Input;
  loop: Loop;
}

interface RunCfg {
  stage: number;
  startS: number;
  practice: boolean;
  stress: boolean;
  /** Boss rush. Always combined with `practice`, which keeps it out of every campaign record and the ending. */
  rush?: boolean;
  phase?: number;
  /** play = live input; replay = recorded run; demo = title-screen autopilot. */
  mode?: 'play' | 'replay' | 'demo';
  /** Ship class; default = last chosen in the ship menu. */
  cls?: number;
  /** Debug (`?wreck=SEC`): a wreck of your class at that stage second. */
  wreck?: number;
  /** Upgrades the ship starts with. */
  ups?: readonly PackageId[];
  /** Daily rite: one stage with a fixed seed. Runs as practice, so no other record can change. */
  daily?: DailySpec;
  /** Vows (bit mask); default none. */
  vows?: number;
  /** Predecessor to face; missing = the stored one in campaign and practice, null = none. */
  heir?: Heir | null;
}

interface Row {
  label: string;
  target: number;
  kind: 'n' | 'x' | 'b';
}

const MAIN_KEYS: readonly Key[] = ['ui.menu.start', 'ui.menu.help', 'ui.menu.rush', 'ui.menu.daily', 'ui.menu.practice', 'ui.menu.records', 'ui.menu.settings', 'ui.menu.controls', 'ui.menu.prolog'];
/** Entries whose name does not say what they do get a line of explanation instead of the key hint. */
const MAIN_DESC: Partial<Record<Key, Key>> = {
  'ui.menu.rush': 'ui.menu.rush.desc', 'ui.menu.daily': 'ui.menu.daily.desc', 'ui.menu.practice': 'ui.menu.practice.desc',
  'ui.menu.records': 'ui.menu.records.desc', 'ui.menu.prolog': 'ui.menu.prolog.desc',
};
const TAB_KEYS: readonly Key[] = ['ui.tab.scores', 'ui.tab.bests', 'ui.tab.ach', 'ui.tab.replays'];
const TAB_REPLAYS = 3;
const ACH_PER_PAGE = 12;
const TOAST_MS = 3200;
const VOW_KEYS: readonly Key[] = ['ui.vow.0', 'ui.vow.1', 'ui.vow.2'];
const ACTION_KEYS: readonly Key[] = ['ui.act.up', 'ui.act.down', 'ui.act.left', 'ui.act.right', 'ui.act.fire', 'ui.act.focus', 'ui.act.bomb'];
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ROW_MS = 260;
const SETTING_ROWS = 13;
/** Settings row indices (the others are volume/toggle rows 0-7). */
const ROW_LANG = 8;
const ROW_DLG = 9;
const ROW_GHOST = 10;
const ROW_CONTROLS = 11;
const ROW_BACK = 12;
const DLG_KEYS: readonly Key[] = ['ui.dlg.all', 'ui.dlg.boss', 'ui.dlg.off'];
/** Delay between a boss kill and its after-dialogue, so the explosion plays first. */
const DLG_POST_MS = 900;
/** After that the dialogue also waits for the item shower to be collected (it would freeze mid-air), at most this much longer. */
const DLG_POST_WAIT_MS = 2100;
// Ending: white fade, silence, credits roll, a new penitent, then (all three classes won) the choir.
const END_FADE_MS = 2500;
const END_WHITE_MS = 2500;
const END_ROLL = 22; // credits scroll speed, px per second
const END_NEW_MS = 5000;
const END_CREDITS: readonly Key[] = ['end.title', 'end.rite', 'end.made', 'end.code', 'end.pixi', 'end.iron'];
const DEMO_IDLE_MS = 20_000;
const DEMO_MS = 35_000;
/** The rush jumps from the fight straight into a menu: ignore confirm presses meant for the game. */
const RUSH_LOCK_MS = 700;
const MAX_REC_TICKS = TICK_HZ * 60 * 60;
const CARD_W = 116;
const CARD_H = 124;
/** A card sprite: [texture, x, y, rotation, scale, tint]. */
type Art = [Texture, number, number, number?, number?, number?];
/** Upgrade cards are taller: two parts need their symbols and texts. */
const OFFER_H = 140;
const CARD_Y = 58;

const rep = (s: string, n: number): string => (n > 0 ? s.repeat(n) : '');

/** Sim ticks as m:ss.t */
export function fmtTime(ticks: number): string {
  const d = Math.floor((ticks * 10) / TICK_HZ);
  return Math.floor(d / 600) + ':' + String(Math.floor(d / 10) % 60).padStart(2, '0') + '.' + (d % 10);
}

export function touchedRow(y: number, y0: number, step: number, scale: number, count: number): number {
  const row = Math.floor((y - y0 + (step - 7 * scale) / 2) / step);
  return row >= 0 && row < count ? row : -1;
}

function startsOf(i: number, heir = false): { label: string; s: number; phases: number }[] {
  const out = [{ label: t('ui.start.begin'), s: 0, phases: 0 }];
  let n = 0;
  for (const ev of STAGES[i].events) {
    if ('boss' in ev) {
      n++;
      out.push({ label: n === 1 ? t('ui.start.mid') : n === 2 ? t('ui.start.end') : tf('ui.start.boss', n), s: Math.max(0, ev.t - 4), phases: (ENEMIES[ev.boss].boss?.phases.length ?? 0) + (heir && ev.boss === 'pontifex' ? 1 : 0) });
    }
  }
  return out;
}

/** Scene flow, HUD, menus, persistence glue. Owns the world while a run is active. */
export class Ui {
  world: World | null = null;
  scene: Scene = 'title';
  /** A run exists (the world is drawn behind overlays). */
  inRun = false;

  private readonly renderer: Renderer;
  private readonly audio: AudioEngine;
  private readonly input: Input;
  private readonly loop: Loop;
  private readonly hud = new Hud();
  private readonly tags = new ScoreTags();
  private readonly ghost = new GhostTrack();
  private readonly ghostView: GhostView;
  private readonly page = new Page();
  private readonly logo = new Container();
  private readonly logoA = new Label(this.logo);
  private readonly logoB = new Label(this.logo);
  private readonly logoLine: Sprite;
  private readonly extras = new Container();
  private readonly cardEdge: Sprite[] = [];
  private readonly cardBack: Sprite[] = [];
  /** Per card: a small picture of the upgrade, drawn from atlas sprites (ship of the next level + effect). */
  private readonly cardArt: Container[] = [];
  private readonly nameCursor: Sprite;
  private readonly noEvents = new EventQueue(1);

  private time = 0;
  private sel = 0;
  private runCfg: RunCfg = { stage: 0, startS: 0, practice: false, stress: false };
  private endT = 0;
  private pendingEntry = false;
  private hiRow = -1;
  private hiClassRow = -1;
  private scoreClass = -1;
  private settingsFrom: Scene = 'menu';
  private controlsFrom: Scene = 'menu';
  private controlsRow = 0;
  private menuRow = 0; // main menu entry to return to
  private pStage = 0;
  private pStart = 0;
  private pPhase = 0;
  private col = 0;
  private rebinding = false;
  private rows: Row[] = [];
  private resT = 0;
  /** Stage best before this result (0 = none yet), for the record line. */
  private prevBest = 0;
  /** Class best before this run (-1 = not read yet), for the class record line. */
  private classPrev = -1;
  private rowSnd = 0;
  private offer: PackageId[] = [];
  /** Upgrades the current run's ship has (for practising the spot it died at). */
  private taken: PackageId[] = [];
  private offerText: { name: string[]; desc: string[] }[] = [];
  private ids: string[] = [];
  private nameIdx = [0, 0, 0];
  private nameCur = 0;
  private unlocked = false;
  // Replays / demo
  private readonly rec = new Recorder(MAX_REC_TICKS);
  private recording = false;
  private seed = 1;
  private replayer: ReplayPlayer | null = null;
  private bot: Bot | null = null;
  private readonly feed = { held: new Uint8Array(ACTION_COUNT), pressed: new Uint8Array(ACTION_COUNT) };
  private idleT = 0;
  private demoT = 0;
  private demoCount = 0;
  private replayFrom: Scene = 'title';
  // Achievements / records
  private readonly ach = new AchievementTracker(achieved);
  private toastT = 0;
  private toastName = '';
  private tab = 0;
  private achPage = 0;
  /** Line under the replay page's menu: what went wrong, or what was saved. */
  private repMsg: Key | '' = '';
  // Dialogue (UI only: a blocking dialogue simply holds the sim, so replays and probes are unaffected)
  private readonly dlg: Dialogue;
  private dlgOk = false;
  private dlgSkip = false;
  private dlgOn = false;
  private dlgBoss = 0;
  private dlgSays: { t: number; say: string }[] = [];
  private dlgSayAt = 0;
  private dlgPost = '';
  private dlgPostId = '';
  private dlgPostName = '';
  private dlgPostT = 0;
  // The iron remembers (UI only, like the dialogue)
  private readonly trail = new WreckTrail();
  private readonly choir = new ChoirVoice();
  private readonly heirTrack = new HeirTrack();
  private ironOn = false;
  // Boss rush
  private rushPick = false;
  /** The ship screen picks whose prologue to watch (main menu entry). */
  private prologPick = false;
  private readonly prologue: PrologueView;
  private readonly transit: TransitView;
  /** Package picked for the stage the transit leads to. */
  private transitUp: PackageId | '' = '';
  /** Cues of the flight already fired: 1 latch, 2 ignition, 3 background swap. */
  private transitStep = 0;
  private prologCls = 0;
  private prologFrame = 0;
  /** What follows the prologue: the run it precedes, or back to the menu. */
  private prologDone: () => void = () => {};
  /** Vows chosen on the ship screen; for this session only, default none. */
  private vows = 0;
  private bossKills = 0;
  /** The result card of this end screen is in the clipboard. */
  private copied = false;
  /** Live ticks of the run so far (no pause, hitstop or upgrade menus). */
  private rushTicks = 0;
  private rushRecord = false;
  private dailyShown = dailySpec(dayOf());
  private dailyRecord = false;
  private lockUntil = 0;
  private endPh = 0;
  private endMs = 0;
  private endLines: string[] = [];

  constructor(d: UiDeps) {
    this.renderer = d.renderer;
    this.audio = d.audio;
    this.input = d.input;
    this.loop = d.loop;

    this.logoA.setShadow(COL.rustDark);
    this.logoB.setShadow(COL.rustDark);
    this.logoA.set('FERRUM', COL.bronzeLight, 'center');
    this.logoB.set('SANCTUM', COL.bronzeLight, 'center');
    this.logoLine = rect(this.logo, COL.bronze, 0, 0, 1, 1);
    this.dlg = new Dialogue(this.renderer.atlas, this.audio);
    this.hud.onRecord = () => this.audio.ui('record');
    this.renderer.radio.addChild(this.dlg.root);

    for (let i = 0; i < 3; i++) {
      this.cardEdge.push(rect(this.extras, COL.bronzeDark, 0, 0, CARD_W, CARD_H));
      this.cardBack.push(rect(this.extras, COL.night, 0, 0, CARD_W - 4, CARD_H - 4));
      const art = new Container();
      art.scale.set(2);
      for (let k = 0; k < 7; k++) art.addChild(new Sprite()).anchor.set(0.5); // ship + two parts of three
      this.cardArt.push(this.extras.addChild(art));
    }
    this.nameCursor = rect(this.extras, COL.fire, 0, 0, 24, 2);

    const ui = this.renderer.ui;
    this.hud.c.addChild(this.tags.c);
    this.ghostView = new GhostView(this.renderer.ghost, this.hud.c, this.renderer.atlas);
    this.renderer.hud.addChild(this.hud.c);
    ui.addChild(this.page.c, this.logo);
    // Cards and the name cursor sit between the dim/frame layers and the labels, so card text stays readable.
    this.page.c.addChildAt(this.extras, 2); // after dim + frame graphics
    this.prologue = new PrologueView(this.renderer.atlas);
    this.page.c.addChildAt(this.prologue.root, 2);
    this.transit = new TransitView(this.renderer.atlas);
    this.page.c.addChildAt(this.transit.root, 2);

    this.input.onMenu = (m) => this.nav(m);
    window.addEventListener('keydown', (e) => this.onKey(e));
    const unlock = (): void => {
      if (this.unlocked) return;
      this.unlocked = true;
      this.audio.unlock();
      if (this.scene === 'title' || this.scene === 'menu') this.audio.playMusic('title');
    };
    window.addEventListener('pointerdown', (e) => {
      unlock();
      if (e.pointerType === 'touch') return; // touch taps arrive as Menu.Ok from ui/touch.ts
      if (this.scene === 'title') this.pressStart();
      else if (this.scene === 'game' && this.watching) this.endWatch();
    });
    window.addEventListener('keydown', unlock);
    // Closing the tab must not drop an earned highscore.
    // shortcut: a page restored from the back/forward cache keeps playing although its score is already stored
    // (a second loop could then list twice); track the stored row if that ever shows up.
    window.addEventListener('pagehide', () => this.leavePage());
    this.applySettings();
    this.input.setKeys(settings.keys);

    // Debug start: ?stage=N&t=SEK, or ?stage=N&boss=K(1 = mid, 2 = end)&phase=P, optional &cls=0..2 and &vows=0..7; or ?stress
    const q = new URLSearchParams(location.search);
    if (q.has('stress')) this.startRun({ stage: 0, startS: 0, practice: true, stress: true });
    else if (q.has('stage') || q.has('t')) {
      const st = Math.max(1, Math.min(STAGES.length, Math.floor(Number(q.get('stage') ?? 1)) || 1));
      const bossStart = q.has('boss') ? startsOf(st - 1)[Number(q.get('boss'))]?.s : undefined;
      const phase = Math.max(0, Number(q.get('phase') ?? 1) - 1) || 0;
      const cls = Number(q.get('cls'));
      this.startRun({
        stage: st - 1, startS: bossStart ?? Math.max(0, Number(q.get('t') ?? 0) || 0), practice: true, stress: false, phase,
        cls: cls === 0 || cls === 2 ? cls : undefined, vows: Number(q.get('vows')) & 7,
        heir: q.has('heir') ? this.heirTrack.best ?? SAMPLE_HEIR : undefined,
        wreck: q.has('wreck') ? Number(q.get('wreck')) || 0 : undefined,
      });
      if (q.has('ending')) this.startEnding();
    } else this.go(q.has('daily') ? 'daily' : 'title');
  }

  // ---------------------------------------------------------------- frame

  /** Simulation tick (120 Hz) – only while playing. */
  tick(): void {
    const w = this.world;
    if (this.scene !== 'game' || !w) return;
    const f = this.feed;
    if (this.replayer) {
      if (this.replayer.done) return;
      this.replayer.next(w, f.held, f.pressed);
      w.step(f);
    } else if (this.bot) {
      this.bot.update(w, f.held, f.pressed);
      w.step(f);
    } else {
      // shortcut: debug phase skip changes sim state outside a tick; only reachable via the ?phase= URL.
      if (this.debugPhase > 0 && w.boss?.def.boss && w.boss.phase + 1 < w.boss.def.boss.phases.length) {
        nextPhase(w, w.boss, false);
        this.debugPhase--;
      } else if (this.debugPhase > 0 && w.heir && w.boss?.def.id === 'pontifex') {
        becomeHeir(w, w.boss);
        this.debugPhase--;
      }
      this.input.poll();
      this.input.steer(w.player.x, w.player.y);
      this.input.latchTick();
      if (this.dlg.blocking) {
        // The sim holds; fire/bomb presses go to the dialogue and never reach the sim or the recording.
        this.dlgOk ||= this.input.pressed[Action.Fire] === 1;
        this.dlgSkip ||= this.input.pressed[Action.Bomb] === 1;
        return;
      }
      if (this.recording) this.rec.push(this.input.held, this.input.pressed);
      const before = w.tick;
      w.step(this.input);
      this.ghost.step(w);
      this.heirTrack.step(w);
      // Stops at the last warden (that is the record time) and at the clear: how long that lasts depends on the frame rate.
      if (w.state === 'play' && this.bossKills < RUSH_BOSSES) this.rushTicks += w.tick - before;
    }
  }

  private get watching(): boolean {
    return this.replayer !== null || this.bot !== null;
  }

  /** One display frame, in the order docs/contracts.md demands. */
  frame(alpha: number, frameMs: number): void {
    const dt = Math.min(frameMs, 50);
    this.time += dt;
    this.input.poll();
    this.input.touchPlay = this.scene === 'game' && !this.watching;
    const w = this.world;
    const run = this.inRun && w !== null;
    if (run) this.renderer.consume(w.events);
    const loud = run && !(this.watching && this.replayFrom === 'title');
    this.audio.handle(loud ? w.events : this.noEvents, loud && this.scene === 'game' ? w : null);
    this.update(dt);
    this.ghostView.draw(this.ghost, run ? w : null, this.scene === 'game' ? alpha : 1, settings.ghost);
    if (run) w.events.clear();
    // A blocking dialogue holds the sim but not the picture: explosions and flashes play out, nothing jitters.
    const held = this.scene === 'game' && this.dlg.blocking;
    const shown = run && this.scene !== 'transit' ? w : null;
    this.renderer.draw(shown, held ? 1 : alpha, !shown || this.scene === 'game' ? dt : 0);
  }

  /** Esc/blur: never lose a life because the tab lost focus. */
  autoPause(): void {
    this.input.clear();
    if (this.scene === 'game' && this.watching) this.endWatch();
    else if (this.scene === 'game') this.go('pause');
  }

  private update(dt: number): void {
    const w = this.world;
    const showHud = this.inRun && w !== null && (this.scene === 'game' || this.scene === 'pause' || this.scene === 'gameover');
    this.hud.c.visible = showHud;
    this.hud.tipHold = this.dlg.active || this.scene !== 'game';
    // The campaign high score is no target in the boss rush.
    const d = this.runCfg.daily;
    if (showHud) this.hud.update(w, dt, this.runCfg.rush ? -1 : d ? todayBest(dailyBests, d.day) : scores.length ? scores[0].score : 0, this.ranked && !this.runCfg.practice);

    if (w && this.inRun && this.scene === 'game') this.tags.update(w, w.events, dt);
    if (w && this.inRun && this.ranked) this.track(w, dt);
    if (w && this.inRun) this.trackBosses(w);
    this.updateToast(dt);

    const overScreen = this.scene === 'results' || this.scene === 'upgrade' || this.scene === 'gameover' || this.scene === 'victory';
    // Leftover radio lines would show through the dimmed end screens.
    if (!this.inRun || this.watching || (overScreen && !this.dlg.blocking)) this.dlg.close();
    else if (this.scene === 'game' && w) this.updateDialogue(w, dt);

    if (this.scene === 'game' && w && this.watching) this.updateWatch(dt, w);
    else if (this.scene === 'game' && w && this.dlg.blocking) this.endT = 0;
    else if (this.scene === 'game' && w) {
      if (w.state === 'gameover' || w.state === 'clear') {
        this.endT += dt;
        if (this.endT > (w.state === 'gameover' ? 1500 : 1200)) {
          if (w.state === 'gameover') this.enterGameOver();
          else if (this.runCfg.rush || this.runCfg.daily) {
            // No results screen: straight to the end, without a held confirm key skipping it.
            this.lockUntil = this.time + RUSH_LOCK_MS;
            this.afterResults();
          } else this.go('results');
        }
      } else this.endT = 0;
    }

    const tm = this.time;
    if (this.logo.visible) {
      this.logoA.shine(COL.bronzeLight, COL.white, ((tm / 70) % 24) - 4);
      this.logoB.shine(COL.bronzeLight, COL.white, ((tm / 70) % 24) - 5);
    }
    switch (this.scene) {
      case 'title':
        this.page.t(0, t('ui.title.press'), 192, 148, 2, ((tm / 450) | 0) % 2 ? COL.boneDark : COL.boneLight, 'center');
        this.idleT += dt;
        if (this.idleT > DEMO_IDLE_MS) this.startDemo();
        break;
      case 'menu':
        this.idleT += dt;
        if (this.idleT > DEMO_IDLE_MS) this.startDemo();
        break;
      case 'results': this.updateResults(dt); break;
      case 'ending': this.updateEnding(dt); break;
      case 'prologue': this.prologue.update(dt); break;
      case 'transit':
        this.transit.update(dt);
        this.transitCues(this.transit.t);
        if (this.transit.t >= TRANSIT_MS) this.nextStage(this.transitUp);
        break;
      case 'name':
        this.nameCursor.visible = ((tm / 300) | 0) % 2 === 0;
        break;
      case 'controls':
        if (this.rebinding) this.page.t(30, t('ui.ctl.rebind'), 192, 190, 1, ((tm / 250) | 0) % 2 ? COL.fire : COL.boneLight, 'center');
        break;
      default: break;
    }
  }

  // ---------------------------------------------------------------- achievements / stats

  /** Live, non-practice run: the only kind that counts for achievements and stats. */
  private get ranked(): boolean {
    return !this.watching && !this.runCfg.practice && !this.runCfg.stress;
  }

  private track(w: World, dt: number): void {
    if (this.scene === 'game') bests.playMs += dt;
    const ev = w.events;
    for (let i = 0; i < ev.count; i++) if (ev.type[i] === Ev.EnemyKilled) bests.kills++;
    this.ach.update(w, ev);
  }

  /** Counts beaten bosses (result card, rush). Rush records are saved on every kill, so quitting keeps the progress. */
  private trackBosses(w: World): void {
    const ev = w.events;
    for (let i = 0; i < ev.count; i++) {
      if (ev.type[i] !== Ev.BossKilled) continue;
      this.bossKills++;
      if (this.runCfg.rush && offerRush(w.player.cls, this.bossKills, this.rushTicks)) this.rushRecord = true;
    }
  }

  private updateToast(dt: number): void {
    if (this.toastT <= 0 && this.ach.fresh.length) {
      const id = this.ach.fresh.shift();
      this.toastName = tk(ACHIEVEMENTS.find((a) => a.id === id)?.name ?? '');
      this.toastT = TOAST_MS;
      saveAchieved();
      this.audio.ui('select');
    }
    if (this.toastT <= 0) return;
    this.toastT -= dt;
    const on = this.toastT > 0;
    const blink = this.toastT > TOAST_MS - 600 && ((this.time / 80) | 0) % 2 === 0;
    // In a run the toast sits under the boss bar; on menu pages the top edge is the only free line.
    const y = this.scene === 'game' ? 30 : 0;
    this.page.t(60, on ? ICON.dot + ' ' + tf('ui.toast.ach', this.toastName) + ' ' + ICON.dot : '', 192, y, 1, blink ? COL.white : COL.fireLight, 'center');
  }

  // ---------------------------------------------------------------- run control

  private startRun(cfg: RunCfg, seed = ((Date.now() ^ (performance.now() * 1000)) >>> 0) || 1): void {
    this.audio.resetRun();
    this.runCfg = cfg;
    this.debugPhase = cfg.phase ?? 0;
    this.classPrev = -1;
    this.dlg.reset(); // speakers introduce themselves again
    this.seed = cfg.daily?.seed ?? seed;
    const mode = cfg.mode ?? 'play';
    this.replayer = null;
    this.bot = mode === 'demo' ? new Bot(6) : null;
    this.recording = mode === 'play' && !cfg.practice && !cfg.stress;
    this.rec.reset();
    this.ghost.start(this.recording && !cfg.rush);
    this.ach.reset();
    if (mode === 'play' && !cfg.practice && !cfg.stress) bests.runs++;
    this.demoT = 0;
    const w = new World(this.seed);
    w.player.setClass(cfg.cls ?? (mode === 'demo' ? 1 : settings.ship));
    w.setVows(cfg.vows ?? 0);
    w.heir = cfg.heir !== undefined ? cfg.heir : mode === 'play' && !cfg.rush && !cfg.daily && !cfg.stress ? this.heirTrack.best : null;
    this.heirTrack.reset();
    this.taken = cfg.ups?.slice() ?? [];
    for (const u of this.taken) w.player.applyPackage(partsOf(PACKAGES.find((k) => k.id === u)!, w.vows));
    this.world = w;
    this.inRun = true;
    this.pendingEntry = false;
    this.winFlag = false;
    this.endT = 0;
    this.bossKills = this.rushTicks = 0;
    this.rushRecord = false;
    if (cfg.rush) w.stages = RUSH;
    if (cfg.daily) w.stages = STAGES.slice(0, cfg.daily.stage + 1); // the rite ends with its stage
    const tips = mode === 'play' && cfg.stage === 0 && !cfg.stress && !cfg.rush && bests.runs <= 5;
    this.hud.reset(tips ? (this.input.usedTouch ? [t('ui.tip.finger'), t('ui.tip.focus'), t('ui.tip.bomb')] : [4, 5, 6].map((a) => this.input.label(settings.keys[a][0]))) : null);
    // Score labels are a first-runs aid like the hint lines, in every stage and in practice.
    this.tags.reset(mode === 'play' && !cfg.stress && !cfg.rush && bests.runs <= 5);
    if (cfg.stress) w.stressLevel = Math.min(MAX_STRESS_LEVEL, 3);
    else w.startStage(cfg.stage, cfg.startS);
    if (mode === 'play') this.audio.playMusic(w.music || 'none');
    this.dlgOn = mode === 'play' && !cfg.stress && !cfg.rush && !cfg.daily;
    this.dlgStage(w, cfg.startS);
    this.ironOn = mode === 'play' && !cfg.stress && !cfg.rush;
    this.choir.reset();
    const fake: Wreck[] = cfg.wreck === undefined ? [] : [{ s: cfg.stage, t: cfg.wreck, y: 70, c: w.player.cls, l: 0 }];
    this.trail.reset([...wrecks, ...fake]);
    this.go('game');
  }

  // ---------------------------------------------------------------- prologue

  private startPrologue(cls: number, done: () => void): void {
    this.prologCls = cls;
    this.prologFrame = 0;
    this.prologDone = done;
    this.go('prologue');
  }

  /** Watched or skipped: either way it does not open the next run again. */
  private endPrologue(): void {
    while (bests.prolog.length <= this.prologCls) bests.prolog.push(0);
    bests.prolog[this.prologCls] = 1;
    saveBests();
    this.prologDone();
  }

  private renderPrologue(): void {
    const p = this.page;
    const f = PROLOGUE[this.prologCls][this.prologFrame];
    this.renderer.idleBg = f.bg;
    p.dim.alpha = f.dim;
    this.prologue.show(this.prologCls, this.prologFrame);
    p.frame(14, 156, 356, 40);
    const lines = wrap(tk(`prolog.${this.prologCls}.${this.prologFrame}`), 56);
    const y = 177 - lines.length * 5;
    for (let i = 0; i < lines.length; i++) p.t(1 + i, lines[i], 192, y + i * 10, 1, COL.boneLight, 'center');
    if (this.input.usedTouch) p.t(10, t('ui.prolog.skip') + ' ' + ICON.right, 376, 8, 1, COL.bone, 'right');
    this.hint(t(this.input.usedTouch ? 'ui.prolog.touch' : 'ui.prolog.hint') + ' · ' + (this.prologFrame + 1) + '/' + PROLOGUE[this.prologCls].length);
  }

  // ---------------------------------------------------------------- dialogue

  /** New stage: radio cues from the timeline, then the start line. Dialogues only run in the first loop. */
  private dlgStage(w: World, fromS = 0): void {
    this.dlg.close();
    this.dlgBoss = 0;
    for (const ev of w.stages[w.stageIndex].events) if ('boss' in ev && ev.t < fromS) this.dlgBoss++; // debug ?t= jumps
    this.dlgPost = '';
    this.dlgOk = this.dlgSkip = false;
    this.dlgSays = [];
    for (const ev of w.stages[w.stageIndex].events) if ('say' in ev && ev.t >= fromS) this.dlgSays.push(ev);
    this.dlgSays.sort((a, b) => a.t - b.t);
    this.dlgSayAt = 0;
    if (fromS === 0) this.say(w, this.slot(w, 'start'), false);
  }

  private slot(w: World, name: string): string {
    return 's' + (w.stageIndex + 1) + '.' + name;
  }

  /** Opens a slot (full id, e.g. 's2.mid.pre') for the current class if the dialogue setting allows it. */
  private say(w: World, id: string, blocking: boolean, bossId = '', bossName = ''): void {
    if (!this.dlgOn || w.loop !== 1 || settings.dlg === 2 || (settings.dlg === 1 && !blocking)) return;
    if (this.dlg.blocking) return;
    const lines = dialogue(lang, w.player.cls, id);
    this.dlg.keyHelp = this.dialogueKeys();
    if (lines) this.dlg.open(lines, blocking, bossId, bossName);
  }

  private dialogueKeys(): string {
    return this.input.usedTouch ? '' : tf('ui.dlg.keys', this.input.label(settings.keys[4][0]), this.input.label(settings.keys[6][0]));
  }

  private updateDialogue(w: World, dt: number): void {
    const ev = w.events;
    for (let i = 0; i < ev.count; i++) {
      const b = w.boss;
      if (ev.type[i] === Ev.BossEnter && b?.def.boss) {
        // Remembered here: world.boss is already cleared when the kill event is read.
        this.dlgBoss++;
        this.dlgPostId = b.def.id;
        this.dlgPostName = b.def.boss.name;
        if (!this.runCfg.practice || this.debugPhase === 0) {
          this.say(w, this.slot(w, (this.dlgBoss === 1 ? 'mid' : 'end') + '.pre'), true, b.def.id, b.def.boss.name);
        }
      } else if (ev.type[i] === Ev.BossKilled && this.dlgBoss > 0) {
        this.dlgPost = this.slot(w, (this.dlgBoss === 1 ? 'mid' : 'end') + '.post');
        this.dlgPostT = DLG_POST_MS;
      }
    }
    if (this.dlgPost && (this.dlgPostT -= dt) <= 0 && (w.items.count === 0 || this.dlgPostT <= -DLG_POST_WAIT_MS)) {
      this.say(w, this.dlgPost, true, this.dlgPostId, this.dlgPostName);
      this.dlgPost = '';
    }
    const s = w.stage;
    if (s && this.dlgSayAt < this.dlgSays.length && this.dlgSays[this.dlgSayAt].t <= s.seconds) this.say(w, this.dlgSays[this.dlgSayAt++].say, false);
    if (this.ironOn) this.updateIron(w, dt);
    this.dlg.update(dt, this.dlgOk, this.dlgSkip, w.player.y, w);
    this.dlgOk = this.dlgSkip = false;
  }

  /** Wrecks of earlier runs and the choir's own remarks. */
  private updateIron(w: World, dt: number): void {
    const s = w.stage;
    if (!s) return;
    const ev = w.events;
    for (let i = 0; i < ev.count; i++) {
      // Practice deaths leave nothing behind, like they count for no record.
      if (ev.type[i] === Ev.PlayerDeath && !this.runCfg.practice) rememberWreck({ s: w.stageIndex, t: s.seconds, y: Math.max(0, Math.min(216, ev.y[i])), c: w.player.cls, l: Math.min(3, w.player.level) });
    }
    const wr = this.trail.due(s, w.stageIndex);
    if (wr) {
      this.renderer.wrecks.spawn(w, wr);
      this.choir.wreck(wr.c);
    }
    // The radio may speak: same rules as say(), nothing open or pending, no timeline cue about to cut the line off.
    const cue = this.dlgSays[this.dlgSayAt];
    const free = this.dlgOn && w.loop === 1 && settings.dlg === 0 && !this.dlg.active && !this.dlgPost && (!cue || cue.t - s.seconds > 6);
    const id = this.choir.next(dt, w, free);
    if (id) this.say(w, id, false);
  }

  // ---------------------------------------------------------------- replays / demo

  private startReplay(r: Replay, from: Scene): void {
    this.replayFrom = from;
    this.startRun({ stage: 0, startS: 0, practice: true, stress: false, mode: 'replay', cls: r.cls ?? 1, vows: r.vows ?? 0, heir: r.heir ?? null }, r.seed);
    this.replayer = new ReplayPlayer(r);
    if (from !== 'title') this.audio.playMusic(this.world?.music || 'none');
  }

  /** Title idle: alternate between the best recorded run and the autopilot on a varying stage. */
  private startDemo(): void {
    this.idleT = 0;
    const r = bestReplay;
    if (r && this.demoCount++ % 2 === 0) {
      this.startReplay(r, 'title');
      return;
    }
    this.replayFrom = 'title';
    this.startRun({ stage: this.demoCount % STAGES.length, startS: 0, practice: true, stress: false, mode: 'demo', cls: this.demoCount % 3 });
  }

  private updateWatch(dt: number, w: World): void {
    this.demoT += dt;
    const demo = this.replayFrom === 'title';
    const label = demo ? t('ui.demo') : t('ui.replay');
    this.page.t(0, label, 192, 196, 1, ((this.time / 500) | 0) % 2 ? COL.boneDark : COL.boneLight, 'center');
    const over = w.state === 'gameover' || (this.bot !== null && w.state === 'clear') || (this.replayer?.done ?? false);
    if (over) this.endT += dt;
    if (this.endT > 2000 || (demo && this.demoT > DEMO_MS)) this.endWatch();
  }

  private endWatch(): void {
    const to = this.replayFrom;
    this.replayer = null;
    this.bot = null;
    this.inRun = false;
    this.world = null;
    this.audio.playMusic('title');
    this.go(to);
  }

  /** Keeps the run as best replay if it is a full, uncontinued run. */
  private saveReplay(): void {
    const w = this.world;
    if (!this.recording || !w || w.continues > 0) return;
    this.ghost.offer(w.scoring.score, w.player.cls);
    if (this.rec.ok) offerReplay(this.rec.finish(this.seed, w.scoring.score, w.player.cls, w.vows, w.heir));
  }

  private restart(): void {
    if (this.watching) return;
    this.autoCommit();
    this.startRun(this.runCfg);
  }

  private toTitle(): void {
    this.autoCommit();
    this.inRun = false;
    this.world = null;
    this.audio.playMusic('title');
    this.go('menu');
  }

  private recordBests(): void {
    const w = this.world;
    if (!w || this.runCfg.practice) return;
    const r = w.result;
    if (r && w.state === 'clear') {
      const k = r.stage + (w.loop - 1) * STAGES.length;
      bests.ranks[k] = betterRank(bests.ranks[k] ?? '', r.rank);
      bests.stageBest[k] = Math.max(bests.stageBest[k] ?? 0, r.stageScore);
    }
    const s = w.scoring;
    const c = w.player.cls;
    if (this.classPrev < 0) this.classPrev = bests.classBest[c] ?? 0;
    if (w.continues === 0) bests.classBest[c] = Math.max(bests.classBest[c] ?? 0, s.score);
    saveBests();
    if (s.maxMult > bests.maxMult || s.grazes > bests.grazes) {
      bests.maxMult = Math.max(bests.maxMult, s.maxMult);
      bests.grazes = Math.max(bests.grazes, s.grazes);
      saveBests();
    }
  }

  private leavePage(): void {
    const w = this.world;
    if (!this.inRun || !w) return;
    // A run is won with the last stage clear; results and credits still come before the victory screen books it.
    const won = !this.watching && w.state === 'clear' && w.stageIndex + 1 >= w.stages.length;
    if (won && this.scene !== 'victory' && this.scene !== 'name') this.enterVictory();
    this.autoCommit();
  }

  /** Stores a pending highscore with the last used name (instant restart must not block on name entry). */
  private autoCommit(): void {
    saveBests(); // play time and kill count of an abandoned run
    const w = this.world;
    // Two cases have no pending entry yet: quitting mid second loop (the won run's entry was postponed)
    // and quitting during the death animation, before the game over screen.
    if (w && (w.loop > 1 || w.state === 'gameover') && w.continues === 0 && this.ranked) {
      const rank = { score: w.scoring.score, stage: w.stageIndex + 1, win: this.winFlag, loop: w.loop };
      this.pendingEntry ||= qualifies(rank) || classQualifies({ ...rank, cls: w.player.cls });
    }
    if (this.pendingEntry) this.commit(bests.name);
  }

  private commit(name: string): void {
    const w = this.world;
    if (!w || !this.pendingEntry) return;
    this.pendingEntry = false;
    bests.name = name;
    saveBests();
    const rows = addScore({ name, score: w.scoring.score, stage: w.stageIndex + 1, win: this.winFlag, loop: w.loop, cls: w.player.cls, vows: w.vows || undefined, season: 2 });
    this.hiRow = rows.row;
    this.hiClassRow = rows.clsRow;
    this.scoreClass = rows.row >= 0 ? -1 : w.player.cls;
  }

  private winFlag = false;
  /** Boss phases still to skip (debug URL ?phase=). */
  private debugPhase = 0;

  private pressStart(): void {
    this.audio.unlock();
    this.audio.ui('select');
    this.audio.playMusic('title');
    this.go('menu');
  }

  // ---------------------------------------------------------------- scene switching

  private go(s: Scene, sel = 0): void {
    this.scene = s;
    this.idleT = 0;
    this.sel = sel;
    this.col = 0;
    this.rebinding = false;
    this.input.capture = null;
    this.loop.paused = s !== 'game';
    this.audio.setPaused(s === 'pause');
    if (s !== 'game') this.input.clear();
    this.page.clear();
    this.page.dim.alpha = 0.6;
    this.page.dim.tint = COL.void;
    this.extras.visible = false;
    this.logo.visible = false;
    for (const e of this.cardEdge) e.visible = false;
    for (const e of this.cardBack) e.visible = false;
    for (const e of this.cardArt) {
      e.visible = false;
      e.alpha = 1;
      e.scale.set(2);
    }
    this.nameCursor.visible = false;
    this.prologue.root.visible = false;
    this.transit.root.visible = false;
    this.renderer.idleBg = '';
    this.rowN = 0;
    this.copied = false;
    closeCopyBox();
    this.render();
  }

  private setLogo(big: boolean): void {
    this.logo.visible = true;
    const sc = big ? 5 : 3;
    this.logoA.scale.set(sc);
    this.logoB.scale.set(sc);
    this.logoA.position.set(192, big ? 30 : 8);
    this.logoB.position.set(192, big ? 76 : 8);
    if (!big) {
      // One line in the main menu: both words side by side with one letter of space.
      this.logoA.position.x = 192 - ((this.logoB.tw + 7) * sc) / 2;
      this.logoB.position.x = 192 + ((this.logoA.tw + 7) * sc) / 2;
    }
    const lw = (big ? this.logoB.tw : this.logoA.tw + this.logoB.tw + 7) * sc + 20;
    this.logoLine.width = lw;
    this.logoLine.height = 1;
    this.logoLine.position.set(192 - lw / 2, big ? 124 : 36);
  }

  /** Tap targets of the current vertical list (touch): first row's text top, row step, glyph scale, count. */
  private rowY0 = 0;
  private rowStep = 0;
  private rowScale = 1;
  private rowN = 0;

  private tapRows(y0: number, step: number, scale: number, n: number): void {
    this.rowY0 = y0;
    this.rowStep = step;
    this.rowScale = scale;
    this.rowN = n;
  }

  private menu(items: string[], y0: number, step: number, scale: number, base = 1): void {
    this.tapRows(y0, step, scale, items.length);
    for (let i = 0; i < items.length; i++) {
      const on = i === this.sel;
      this.page.t(base + i, on ? ICON.right + ' ' + items[i] + ' ' + ICON.left : items[i], 192, y0 + i * step, scale, on ? COL.boneLight : COL.bone, 'center');
    }
  }

  private title(text: string, y = 16, color: number = COL.boneLight): void {
    this.page.t(0, text, 192, y, 2, color, 'center');
  }

  private hint(text: string): void {
    this.page.t(40, text, 192, 204, 1, COL.bone, 'center');
  }

  private render(): void {
    const p = this.page;
    const w = this.world;
    switch (this.scene) {
      case 'title':
        this.setLogo(true);
        p.dim.alpha = 0.35;
        p.t(1, t('ui.title.keys'), 192, 176, 1, COL.bone, 'center');
        p.t(2, t('ui.title.early'), 192, 204, 1, COL.bone, 'center');
        p.t(3, __VERSION__, 380, 4, 1, COL.boneDark, 'right');
        break;
      case 'menu':
        this.setLogo(false);
        p.dim.alpha = 0.4;
        this.menu(MAIN_KEYS.map(t), 45, 17, 2);
        this.hint(t(MAIN_DESC[MAIN_KEYS[this.sel]] ?? 'ui.hint.nav'));
        break;
      case 'daily':
        this.dailyShown = dailySpec(dayOf());
        drawDaily(p, this.dailyShown);
        this.menu([t('ui.daily.go'), t('ui.back')], 160, 13, 1, 40);
        break;
      case 'practice': {
        p.frame(40, 24, 304, 168);
        this.title(t('ui.practice.title'), 36);
        const st = startsOf(this.pStage);
        if (this.pStart >= st.length) this.pStart = 0;
        const stageTxt = tf('ui.practice.stage', this.pStage + 1, tk(STAGES[this.pStage].name));
        const items = [
          stageTxt,
          tf('ui.practice.start', st[this.pStart].label),
          st[this.pStart].phases ? tf('ui.practice.phase', this.pPhase + 1, st[this.pStart].phases) : t('ui.practice.phase.none'),
          t('ui.practice.go'),
          t('ui.back'),
        ];
        this.menu(items, 72, 14, 1);
        p.t(10, t('ui.practice.lr'), 192, 150, 1, COL.bone, 'center');
        p.t(11, t('ui.practice.nocount'), 192, 164, 1, COL.rustLight, 'center');
        const rk = bests.ranks[this.pStage];
        p.t(12, tf('ui.practice.rank', rk || '-'), 192, 56, 1, rk === 'S' ? COL.fireLight : COL.bronze, 'center');
        break;
      }
      case 'scores': this.renderScores(); break;
      case 'help': {
        p.frame(4, 4, 376, 208);
        this.title(t('ui.help.title'), 10);
        const k = (a: number): string => this.input.label(settings.keys[a][0]);
        const lines: Array<[string, string]> = [
          [tf('ui.help.fire', k(4)), t(settings.autoFire ? 'ui.help.fire.auto' : 'ui.help.fire.hold')],
          [tf('ui.help.focus', k(5)), t('ui.help.focus.t')],
          [t('ui.help.hitbox'), t('ui.help.hitbox.t')],
          [t('ui.help.armor'), t('ui.help.armor.t')],
          [tf('ui.help.bomb', k(6)), t('ui.help.bomb.t')],
          [t('ui.help.last'), t('ui.help.last.t')],
          [t('ui.help.graze'), t('ui.help.graze.t')],
          [t('ui.help.mult'), t('ui.help.mult.t')],
          ['', t('ui.help.mult.t2')],
          ['', t('ui.help.mult.t3')],
          [t('ui.help.boss'), t('ui.help.boss.t')],
          [t('ui.help.after'), t('ui.help.after.t')],
          [t('ui.help.ships'), t('ui.help.ships.t')],
          ['', t('ui.help.ships.t2')],
        ];
        // Description column starts right after the widest label (key names vary with rebinding), capped so descriptions fit.
        let lw = 0;
        let dw = 0;
        for (let i = 0; i < lines.length; i++) {
          lw = Math.max(lw, p.t(1 + i * 2, lines[i][0], 14, 30 + i * 12, 1, COL.bronzeLight).tw);
          dw = Math.max(dw, p.t(2 + i * 2, lines[i][1], 0, 30 + i * 12, 1, COL.bone).tw);
        }
        const dx = Math.min(14 + lw + 8, 370 - dw);
        for (let i = 0; i < lines.length; i++) p.t(2 + i * 2, lines[i][1], dx, 30 + i * 12, 1, COL.bone);
        p.t(40, t('ui.help.hint'), 192, 198, 1, COL.bone, 'center');
        // Example picture for the score bonus, in the free cells left of the multiplier rows: points, wreck, label.
        p.t(41, '1200', 44, 122, 1, COL.boneLight, 'center');
        p.t(42, closeTag('hud.tag.close', 1.5), 44, 140, 1, COL.fire, 'center');
        const art = this.cardArt[0];
        this.extras.visible = art.visible = true;
        art.scale.set(1);
        art.position.set(44, 135);
        art.children.forEach((c, k) => (c.visible = k === 0));
        const mite = art.children[0] as Sprite;
        mite.texture = this.renderer.atlas.enemy('mite').tex;
        mite.position.set(0, 0);
        mite.scale.set(1);
        mite.tint = 0xffffff;
        break;
      }
      case 'settings': {
        p.frame(40, 14, 304, 188);
        this.title(t('ui.set.title'), 24);
        const vol = (v: number): string => {
          const n = Math.round(v * 10);
          return rep(ICON.dot, n) + rep(ICON.ring, 10 - n) + ' ' + String(n * 10).padStart(3) + '%';
        };
        const lbl = (k: Key): string => t(k).padEnd(18);
        const onOff = (v: boolean): string => t(v ? 'ui.on' : 'ui.off');
        const rows = [
          lbl('ui.set.master') + vol(settings.master),
          lbl('ui.set.music') + vol(settings.music),
          lbl('ui.set.sfx') + vol(settings.sfx),
          lbl('ui.set.shot') + vol(settings.shot),
          lbl('ui.set.shake') + onOff(settings.shake),
          lbl('ui.set.flash') + onOff(settings.reduceFlash),
          lbl('ui.set.bg') + t(settings.dimBg ? 'ui.bg.dim' : 'ui.bg.norm'),
          lbl('ui.set.autofire') + onOff(settings.autoFire),
          lbl('ui.set.lang') + t('lang.name'),
          lbl('ui.set.dlg') + t(DLG_KEYS[settings.dlg]),
          lbl('ui.set.ghost') + onOff(settings.ghost),
          t('ui.set.controls'),
          t('ui.back'),
        ];
        this.tapRows(44, 11, 1, SETTING_ROWS);
        for (let i = 0; i < SETTING_ROWS; i++) p.t(1 + i, (i === this.sel ? ICON.right + ' ' : '  ') + rows[i], 62, 44 + i * 11, 1, i === this.sel ? COL.boneLight : COL.boneDark);
        p.t(20, t('ui.set.hint'), 192, 188, 1, COL.bone, 'center');
        break;
      }
      case 'controls': {
        p.frame(24, 8, 336, 200);
        this.title(t('ui.ctl.title'), 18);
        const k = settings.keys;
        for (let a = 0; a < ACTION_COUNT; a++) {
          const y = 42 + a * 13;
          p.t(1 + a * 3, t(ACTION_KEYS[a]), 50, y, 1, this.sel === a ? COL.boneLight : COL.bone);
          for (let s = 0; s < SLOTS; s++) {
            const on = this.sel === a && this.col === s;
            const txt = on && this.rebinding ? '...' : this.input.label(k[a][s]);
            p.t(2 + a * 3 + s, (on ? ICON.right + ' ' : '  ') + txt, 130 + s * 110, y, 1, on ? COL.fire : COL.bone);
          }
        }
        p.t(25, (this.sel === 7 ? ICON.right + ' ' : '  ') + t('ui.ctl.default'), 50, 138, 1, this.sel === 7 ? COL.boneLight : COL.bone);
        p.t(26, (this.sel === 8 ? ICON.right + ' ' : '  ') + t('ui.back'), 50, 151, 1, this.sel === 8 ? COL.boneLight : COL.bone);
        p.t(27, tf('ui.ctl.pad', t(this.input.padConnected ? 'ui.ctl.pad.yes' : 'ui.ctl.pad.no')), 50, 170, 1, COL.bone);
        p.t(28, this.rebinding ? '' : t('ui.ctl.pad1'), 50, 181, 1, COL.bone);
        p.t(29, this.rebinding ? '' : t('ui.ctl.pad2'), 50, 192, 1, COL.bone);
        break;
      }
      case 'pause':
        p.dim.alpha = 0.55;
        p.frame(104, 50, 176, 120);
        this.title(t('ui.pause.title'), 62, COL.bronzeLight);
        this.menu([t('ui.pause.resume'), t('ui.restart'), t('ui.menu.settings'), t('ui.totitle')], 92, 16, 1);
        break;
      case 'results': this.renderResults(); break;
      case 'upgrade': this.renderUpgrade(); break;
      case 'ship': this.renderShips(); break;
      case 'prologue': this.renderPrologue(); break;
      case 'gameover': {
        if (this.runCfg.daily) {
          this.renderDailyEnd(this.runCfg.daily);
          break;
        }
        if (this.runCfg.rush) {
          this.renderRushEnd();
          break;
        }
        p.dim.alpha = 0.7;
        p.frame(84, 28, 216, 160, COL.void, 0.9);
        this.title(t('ui.over.title'), 38, COL.red);
        p.t(10, tf('ui.score', fmt(w?.scoring.score ?? 0)), 192, 58, 1, COL.boneLight, 'center');
        if (w) {
          const far = howFar(w);
          const key = far.boss === 0 ? 'ui.over.stage' : far.boss === 1 ? 'ui.over.mid' : 'ui.over.end';
          p.t(13, tf(key, w.stageIndex + 1, far.pct), 192, 68, 1, COL.bronzeLight, 'center');
        }
        if (w && w.continues > 0) p.t(11, tf('ui.credits', w.continues), 192, 77, 1, COL.rustLight, 'center');
        else if (this.pendingEntry) p.t(11, t('ui.newhigh'), 192, 77, 1, COL.fireLight, 'center');
        else if (this.classRecord()) p.t(11, this.classRecord(), 192, 77, 1, COL.fireLight, 'center');
        this.endMenu(['cont', 'practice', 'restart', 'share', 'name', 'title'], 88);
        const note = this.ids[this.sel] === 'cont' ? t('ui.end.contnote') : this.ids[this.sel] === 'practice' ? t('ui.end.practicenote') : '';
        p.t(12, note, 192, 172, 1, COL.rustLight, 'center');
        break;
      }
      case 'victory': {
        if (this.runCfg.daily) {
          this.renderDailyEnd(this.runCfg.daily);
          break;
        }
        if (this.runCfg.rush) {
          this.renderRushEnd();
          break;
        }
        p.dim.alpha = 0.7;
        p.frame(64, 12, 256, 192, COL.void, 0.9);
        p.t(0, w && w.loop > 1 ? t('ui.win') + ' ' + ICON.dot + ' ' + w.loop : t('ui.win'), 192, 22, 4, COL.fireLight, 'center');
        const s = w?.scoring;
        p.t(10, t('ui.win.total'), 100, 66, 1, COL.bone);
        p.t(11, fmt(s?.score ?? 0), 284, 66, 1, COL.boneLight, 'right');
        p.t(12, t('ui.grazes'), 100, 79, 1, COL.bone);
        p.t(13, fmt(s?.grazes ?? 0), 284, 79, 1, COL.boneLight, 'right');
        p.t(14, t('ui.maxmult'), 100, 92, 1, COL.bone);
        p.t(15, '×' + (s?.maxMult ?? 1).toFixed(1), 284, 92, 1, COL.boneLight, 'right');
        if (w && w.continues > 0) p.t(16, tf('ui.credits', w.continues), 192, 108, 1, COL.rustLight, 'center');
        else if (this.runCfg.practice) p.t(16, t('ui.win.practice'), 192, 108, 1, COL.rustLight, 'center');
        else if (this.pendingEntry) p.t(16, t('ui.newhigh'), 192, 108, 1, COL.fireLight, 'center');
        else if (this.classRecord()) p.t(16, this.classRecord(), 192, 108, 1, COL.fireLight, 'center');
        this.endMenu(['name', 'loop', 'restart', 'share', 'title'], 119);
        if (this.ids.includes('loop')) p.t(17, t('ui.win.loophint'), 192, 190, 1, COL.bone, 'center');
        break;
      }
      case 'name': {
        p.dim.alpha = 0.8;
        p.frame(84, 40, 216, 136, COL.void, 0.92);
        this.title(t('ui.name.title'), 52, COL.fireLight);
        p.t(1, tf('ui.score', fmt(w?.scoring.score ?? 0)), 192, 76, 1, COL.boneLight, 'center');
        for (let i = 0; i < 3; i++) p.t(2 + i, CHARS[this.nameIdx[i]], 192 - 48 + i * 48, 96, 4, i === this.nameCur ? COL.boneLight : COL.boneDark, 'center');
        this.extras.visible = true;
        this.nameCursor.visible = true;
        this.nameCursor.position.set(192 - 48 + this.nameCur * 48 - 12, 130);
        p.t(6, t('ui.name.ud'), 192, 146, 1, COL.bone, 'center');
        p.t(7, t('ui.name.lr'), 192, 158, 1, COL.bone, 'center');
        break;
      }
      case 'game':
        p.dim.alpha = 0;
        break;
    }
  }

  private renderDailyEnd(spec: DailySpec): void {
    drawDailyEnd(this.page, spec, this.world?.scoring.score ?? 0, this.scene === 'gameover', this.dailyRecord);
    this.endMenu(['restart', 'share', 'title'], 138);
  }

  /** Result of a boss rush, for game over and for the finished trial. */
  private renderRushEnd(): void {
    const p = this.page;
    const w = this.world;
    if (!w) return;
    const c = w.player.cls;
    const lost = this.scene === 'gameover';
    p.dim.alpha = 0.7;
    p.frame(64, 12, 256, 192, COL.void, 0.9);
    // A boss that outlasts its timer flees: the trial can end without all of them beaten.
    p.t(0, t(lost ? 'ui.over.title' : this.bossKills === RUSH_BOSSES ? 'ui.rush.won' : 'ui.rush.fled'), 192, 20, 2, lost ? COL.red : COL.fireLight, 'center');
    p.t(1, tk(SHIP_CLASSES[c].name), 192, 40, 1, COL.boneDark, 'center');
    const row = (slot: number, label: string, value: string, y: number): void => {
      p.t(slot, label, 88, y, 1, COL.bone);
      p.t(slot + 1, value, 296, y, 1, COL.boneLight, 'right');
    };
    row(10, t('ui.rush.bosses'), this.bossKills + '/' + RUSH_BOSSES, 56);
    row(12, t('ui.rush.time'), fmtTime(this.rushTicks), 69);
    row(14, t('ui.win.total'), fmt(w.scoring.score), 82);
    p.t(16, t('ui.rush.bests'), 192, 100, 1, COL.bronzeLight, 'center');
    row(17, t('ui.rush.best.bosses'), rushBests.bosses[c] + '/' + RUSH_BOSSES, 113);
    row(19, t('ui.rush.best.time'), rushBests.time[c] ? fmtTime(rushBests.time[c]) : '-', 126);
    if (this.rushRecord) p.t(21, t('ui.rush.record'), 192, 141, 1, COL.fireLight, 'center');
    this.endMenu(['restart', 'share', 'title'], 156);
  }

  private renderScores(): void {
    const p = this.page;
    p.frame(4, 4, 376, 208);
    const cnt = this.tab === 2 ? ' ' + achieved.size + '/' + ACHIEVEMENTS.length : '';
    this.title(ICON.left + ' ' + t(TAB_KEYS[this.tab]) + cnt + ' ' + ICON.right, 9);
    // Up/down does something different on each tab.
    p.t(59, t(this.tab === 0 ? 'ui.sc.hint' : this.tab === 1 ? 'ui.sc.hint.tab' : this.tab === 2 ? 'ui.sc.hint.ach' : 'ui.sc.hint.rep'), 192, 199, 1, COL.bone, 'center');
    if (this.tab === TAB_REPLAYS) {
      p.t(1, bestReplay ? tf('ui.rep.best', fmt(bestReplay.score), tk(SHIP_CLASSES[bestReplay.cls ?? 1].name)) : t('ui.rep.none'), 192, 42, 1, bestReplay ? COL.bronzeLight : COL.bone, 'center');
      this.menu([t('ui.rep.watch'), t('ui.rep.save'), t('ui.rep.load'), t('ui.back')], 66, 18, 1, 2);
      p.t(10, this.repMsg ? t(this.repMsg) : '', 192, 150, 1, this.repMsg === 'ui.rep.saved' ? COL.fireLight : COL.rustLight, 'center');
      p.t(11, t('ui.rep.note'), 192, 176, 1, COL.bone, 'center');
    } else if (this.tab === 0) {
      const list = this.scoreClass < 0 ? scores : classScores[this.scoreClass];
      p.t(1, this.scoreClass < 0 ? t('ui.sc.all') : tk(SHIP_CLASSES[this.scoreClass].name), 192, 29, 1, COL.bone, 'center');
      if (!list.length) p.t(2, t('ui.sc.empty'), 192, 100, 1, COL.bone, 'center');
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        const lp = (e.loop ?? 1) > 1;
        const line = String(i + 1).padStart(2, '0') + '  ' + e.name.padEnd(3) + ' ' + t('ui.sc.letters')[e.cls ?? 1] + ' ' + fmt(e.score).padStart(10) + '  ' + (e.win ? t(lp ? 'ui.sc.win2' : 'ui.sc.win') : tf(lp ? 'ui.sc.st2' : 'ui.sc.st', e.stage)) + (e.vows ? ' · ' + vowSeal(e.vows) : '') + (e.season ? '' : ' v1');
        const hi = this.scoreClass < 0 ? i === this.hiRow : i === this.hiClassRow;
        p.t(3 + i, line, 90, 40 + i * 13, 1, hi ? COL.fireLight : i === 0 ? COL.bronzeLight : COL.bone);
      }
      if (bestReplay) p.t(22, t('ui.sc.replay'), 192, 178, 1, COL.bronzeLight, 'center');
    } else if (this.tab === 1) {
      const n = STAGES.length;
      const loops = bests.stageBest.length > n || bests.ranks.length > n ? 2 : 1;
      p.t(1, t('ui.sc.stage'), 40, 34, 1, COL.bone);
      p.t(2, t('ui.sc.best'), 280, 34, 1, COL.bone, 'right');
      p.t(3, t('ui.sc.rank'), 320, 34, 1, COL.bone, 'center');
      for (let k = 0; k < n * loops; k++) {
        const y = 45 + k * 10;
        const rk = bests.ranks[k] || '-';
        p.t(4 + k * 3, tf('ui.sc.stagen', tk(STAGES[k % n].name).split(' · ')[0]) + (k >= n ? t('ui.sc.loop2') : ''), 40, y, 1, COL.bone);
        p.t(5 + k * 3, bests.stageBest[k] ? fmt(bests.stageBest[k]) : '-', 280, y, 1, COL.boneLight, 'right');
        p.t(6 + k * 3, rk, 320, y, 1, rk === 'S' ? COL.fireLight : COL.bronze, 'center');
      }
      const min = Math.floor(bests.playMs / 60000);
      const stats = [
        [t('ui.sc.runs'), fmt(bests.runs)], [t('ui.sc.wins'), fmt(bests.wins)],
        [t('ui.sc.kills'), fmt(bests.kills)], [t('ui.sc.time'), tf('ui.sc.time.fmt', Math.floor(min / 60), String(min % 60).padStart(2, '0'))],
        [t('ui.sc.bestmult'), '×' + bests.maxMult.toFixed(1)], [t('ui.sc.mostgraze'), fmt(bests.grazes)],
      ];
      const y0 = 53 + n * loops * 10;
      for (let i = 0; i < stats.length; i++) {
        const x = i % 2 ? 200 : 24;
        const y = y0 + (i >> 1) * 12;
        p.t(30 + i * 2, stats[i][0], x, y, 1, COL.bone);
        p.t(31 + i * 2, stats[i][1], x + 152, y, 1, COL.boneLight, 'right');
      }
      const cb = (i: number): string => tk(SHIP_CLASSES[i].name).slice(0, 3) + ' ' + (bests.classBest[i] ? fmt(bests.classBest[i]) : '-');
      p.t(45, t('ui.sc.classbest'), 192, y0 + 38, 1, COL.bone, 'center');
      p.t(44, cb(0) + '   ' + cb(1) + '   ' + cb(2), 192, y0 + 48, 1, COL.bronzeLight, 'center');
    } else {
      for (let i = 0; i < ACH_PER_PAGE; i++) {
        const a = ACHIEVEMENTS[this.achPage * ACH_PER_PAGE + i];
        if (!a) {
          p.t(2 + i * 2, '', 0, 0);
          p.t(3 + i * 2, '', 0, 0);
          continue;
        }
        const got = achieved.has(a.id);
        const x = i % 2 ? 196 : 18;
        const y = 36 + (i >> 1) * 26;
        p.t(2 + i * 2, (got ? ICON.dot : ICON.ring) + ' ' + tk(a.name), x, y, 1, got ? COL.fireLight : COL.bone);
        p.t(3 + i * 2, tk(a.desc), x + 12, y + 10, 1, got ? COL.bone : COL.boneDark);
      }
    }
  }

  /** The second loop is a reward for a clean (uncontinued, non-practice) first win. */
  private canLoop(): boolean {
    const w = this.world;
    return !!w && w.loop === 1 && w.continues === 0 && !this.runCfg.practice;
  }

  private endMenu(want: string[], y0: number): void {
    this.ids.length = 0;
    const txt: string[] = [];
    for (const id of want) {
      if (id === 'cont' && this.scene !== 'gameover') continue;
      if (id === 'name' && !this.pendingEntry) continue;
      if (id === 'loop' && !this.canLoop()) continue;
      if (id === 'share' && this.runCfg.practice && !this.runCfg.daily && !this.runCfg.rush) continue;
      this.ids.push(id);
      txt.push(
        id === 'practice' ? this.practiceLabel()
        : id === 'share' ? t(this.copied ? 'ui.end.copied' : 'ui.end.share')
        : t(id === 'cont' ? 'ui.end.cont' : id === 'restart' ? 'ui.restart' : id === 'name' ? 'ui.end.name' : id === 'loop' ? 'ui.end.loop' : 'ui.totitle'),
      );
    }
    this.sel = Math.min(this.sel, this.ids.length - 1);
    this.menu(txt, y0, 16, 1, 30);
  }

  private practiceLabel(): string {
    if (!this.world) return '';
    const s = retrySpot(this.world);
    if (s.boss === 0) return t('ui.end.practice.here');
    return tf('ui.end.practice.boss', s.boss === 1 ? t('ui.start.mid') : s.boss === 2 ? t('ui.start.end') : tf('ui.start.boss', s.boss), s.phase + 1);
  }

  // ---------------------------------------------------------------- results / upgrade

  private renderResults(): void {
    const w = this.world;
    const r = w?.result;
    if (!w || !r) return;
    this.prevBest = bests.stageBest[r.stage + (w.loop - 1) * STAGES.length] ?? 0;
    this.recordBests();
    this.audio.playMusic('results');
    this.resT = 0;
    this.rowSnd = 0;
    this.rows = [
      { label: t('ui.res.stagescore'), target: r.stageScore, kind: 'n' },
      { label: t('ui.grazes'), target: r.grazes, kind: 'n' },
      { label: t('ui.maxmult'), target: r.maxMult, kind: 'x' },
      { label: t('ui.res.nohit'), target: r.noMissBonus, kind: 'b' },
      { label: t('ui.res.nobomb'), target: r.noBombBonus, kind: 'b' },
      { label: t('ui.res.bombbonus'), target: r.bombBonus, kind: 'b' },
      { label: t('ui.res.total'), target: w.scoring.score, kind: 'n' },
    ];
    const p = this.page;
    p.dim.alpha = 0.75;
    p.frame(48, 8, 288, 200, COL.void, 0.9);
    p.t(0, tf('ui.res.cleared', r.stage + 1), 192, 18, 2, COL.fireLight, 'center');
    const fled = w.scoring.stageEscapes > 0;
    p.t(1, fled ? t('ui.res.escaped') : tk(STAGES[r.stage].name), 192, 37, 1, fled ? COL.red : COL.bone, 'center');
  }

  private updateResults(dt: number): void {
    const p = this.page;
    this.resT += dt;
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i];
      const t0 = i * ROW_MS + (i === this.rows.length - 1 ? 250 : 0);
      if (this.resT < t0) continue;
      if (i >= this.rowSnd) {
        this.rowSnd = i + 1;
        this.audio.ui('move');
      }
      const k = Math.min(1, (this.resT - t0) / 500);
      const y = 50 + i * 14 + (i === this.rows.length - 1 ? 8 : 0);
      const big = i === this.rows.length - 1;
      const txt = row.kind === 'x' ? '×' + (row.target * k).toFixed(1) : row.kind === 'b' ? (row.target === 0 ? '-' : '+' + fmt(row.target * k)) : fmt(row.target * k);
      p.t(10 + i * 2, row.label, 72, y, 1, big ? COL.bronzeLight : COL.bone);
      p.t(11 + i * 2, txt, 312, y - (big ? 4 : 0), big ? 2 : 1, row.kind === 'b' && row.target === 0 ? COL.boneDark : big ? COL.fireLight : COL.boneLight, 'right');
    }
    // Rank stamp: slams in after the last row.
    const r = this.world?.result;
    const tr = this.resT - (this.rows.length * ROW_MS + 250);
    if (r && tr >= 0) {
      if (this.rowSnd <= this.rows.length) {
        this.rowSnd = this.rows.length + 1;
        this.audio.ui('select');
      }
      const k = Math.min(1, tr / 160);
      const col = r.rank === 'S' ? COL.fireLight : r.rank === 'A' ? COL.bronzeLight : r.rank === 'B' ? COL.bone : r.rank === 'C' ? COL.boneDark : COL.rustLight;
      p.t(41, t('ui.sc.rank'), 148, 167, 1, COL.bone, 'right');
      p.t(42, r.rank, 164, 160 - (1 - k) * 12, 3 + (1 - k) * 3, col, 'center');
      const rec = !this.runCfg.practice && r.stageScore > this.prevBest;
      p.t(43, rec ? t('ui.res.record') : '', 72, 167, 1, ((this.time / 250) | 0) % 2 ? COL.fireLight : COL.boneLight);
      p.t(44, this.prevBest ? tf('ui.res.prev', fmt(this.prevBest)) : '', 312, 167, 1, COL.bone, 'right');
    }
    if (this.resultsDone()) p.t(40, t('ui.res.continue'), 192, 195, 1, ((this.time / 400) | 0) % 2 ? COL.boneDark : COL.boneLight, 'center');
  }

  /** 'CLASS RECORD' line when this ranked run beat the class best it started with, else ''. */
  private classRecord(): string {
    const w = this.world;
    if (!w || w.continues > 0 || this.runCfg.practice || w.scoring.score <= this.classPrev) return '';
    return tf('ui.rec.class', tk(SHIP_CLASSES[w.player.cls].name));
  }

  private resultsDone(): boolean {
    return this.resT > (this.rows.length - 1) * ROW_MS + 250 + 600;
  }

  private afterResults(): void {
    const w = this.world;
    if (!w) return;
    if (w.stageIndex + 1 < w.stages.length) {
      w.offerUpgrades(this.offer);
      if (this.offer.length > 0) {
        this.buildOffer();
        if (this.runCfg.rush) this.audio.playMusic('results'); // the campaign starts this on its results screen
        this.go('upgrade');
        return;
      }
      this.startTransit('');
    } else if (w.loop === 1 && !this.runCfg.practice) this.startEnding();
    else this.enterVictory();
  }

  // ---------------------------------------------------------------- ending

  private startEnding(): void {
    const w = this.world;
    if (!w) return;
    if (this.ranked) {
      bests.clsWon[w.player.cls] = 1;
      saveBests();
    }
    const c = END_CREDITS.map((k) => t(k));
    this.endLines = [c[0], '', c[1], '', ...STAGES.map((s) => tk(s.name)), '', '', c[2], c[3], '', c[4], '', '', '', c[5]];
    this.endPh = 0;
    this.endMs = 0;
    this.audio.playMusic('none');
    this.go('ending');
  }

  private updateEnding(dt: number): void {
    const p = this.page;
    const ms = (this.endMs += dt);
    switch (this.endPh) {
      case 0: // white fade, then silence
        p.dim.tint = COL.white;
        p.dim.alpha = Math.min(1, ms / END_FADE_MS);
        if (ms > END_FADE_MS + END_WHITE_MS) this.endNext();
        break;
      case 1: { // credits roll
        p.dim.alpha = 1;
        const y0 = 216 - (ms * END_ROLL) / 1000;
        for (let i = 0; i < this.endLines.length; i++) p.t(i, this.endLines[i], 192, y0 + i * 14, i === 0 ? 2 : 1, i === 0 ? COL.fireLight : COL.bone, 'center');
        if (y0 + this.endLines.length * 14 < 0) this.endNext();
        break;
      }
      case 2: // the cycle starts over: a new penitent at stage 1
        p.dim.alpha = 1;
        p.t(0, t('end.new'), 192, 96, 1, COL.boneLight, 'center');
        p.t(1, tk(STAGES[0].name), 192, 112, 1, COL.bronzeLight, 'center');
        if (ms > END_NEW_MS) this.endNext();
        break;
      default: // the choir: all three penitents as one voice
        p.dim.alpha = 1;
        this.dlg.update(dt, this.dlgOk, this.dlgSkip);
        this.dlgOk = this.dlgSkip = false;
        if (!this.dlg.active) this.endNext();
    }
  }

  /** Next part of the ending (also on fire / back), finally the victory screen. */
  private endNext(): void {
    const w = this.world;
    this.page.clear();
    this.page.dim.tint = COL.void;
    this.endMs = 0;
    this.endPh++;
    if (this.endPh === 2) this.audio.playMusic(STAGES[0].music);
    if (this.endPh === 3) {
      const lines = w && SHIP_CLASSES.every((_, i) => bests.clsWon[i]) ? dialogue(lang, w.player.cls, 'end.choir') : undefined;
      if (lines) {
        this.page.c.addChild(this.dlg.root);
        this.dlg.keyHelp = this.dialogueKeys();
        this.dlg.open(lines, true);
        return;
      }
      this.endPh++;
    }
    if (this.endPh > 3) {
      this.renderer.radio.addChild(this.dlg.root);
      this.enterVictory();
    }
  }

  /** The flight to the next stage; the stage itself starts when it ends or is skipped. */
  private startTransit(up: PackageId | ''): void {
    const w = this.world;
    if (!w) return;
    const next = w.stages[w.stageIndex + 1];
    this.transitUp = up;
    this.go('transit');
    this.page.dim.alpha = 0.15;
    this.transitStep = 0;
    this.transit.calm = this.renderer.options.reduceFlash;
    this.renderer.idleBg = w.bg || w.stages[w.stageIndex].bg;
    this.transit.show(w.player.cls * 4 + w.player.level, w.player.level, w.stageIndex + 1);
    const name = tk(next.name);
    this.page.t(0, name, 192, 170, name.length > 30 ? 1 : 2, COL.boneLight, 'center');
  }

  private transitCues(t: number): void {
    const w = this.world;
    if (this.transitStep < 1 && t >= LATCH_MS) {
      this.transitStep = 1;
      if (w && w.player.level > 0) this.audio.transitBoost('latch');
    }
    if (this.transitStep < 2 && t >= BOOST_MS - 100) {
      this.transitStep = 2;
      this.audio.transitBoost();
    }
    if (this.transitStep < 3 && t >= SWAP_MS && w) {
      this.transitStep = 3;
      this.renderer.idleBg = w.stages[w.stageIndex + 1].bg;
    }
  }

  private nextStage(up: PackageId | ''): void {
    const w = this.world;
    if (!w) return;
    if (this.recording) this.rec.mark('next', up);
    w.startStage(w.stageIndex + 1);
    this.audio.playMusic(w.music || 'none');
    this.dlgStage(w);
    this.go('game');
  }

  private renderUpgrade(): void {
    const p = this.page;
    const w = this.world;
    p.dim.alpha = 0.8;
    this.extras.visible = true;
    this.title(t('ui.up.title'), 14, COL.fireLight);
    const lv = (w?.player.level ?? 0) + 1;
    p.t(1, tf('ui.up.level', lv, Math.min(4, lv + 1)), 192, 34, 1, COL.bone, 'center');
    for (let i = 0; i < this.offer.length; i++) {
      const on = i === this.sel;
      const x = 12 + i * (CARD_W + 6);
      const y = CARD_Y - (on ? 4 : 0);
      this.cardEdge[i].visible = this.cardBack[i].visible = true;
      this.cardEdge[i].position.set(x, y);
      this.cardBack[i].position.set(x + 2, y + 2);
      this.cardEdge[i].height = OFFER_H;
      this.cardBack[i].height = OFFER_H - 4;
      this.cardEdge[i].tint = on ? COL.boneLight : COL.bronzeDark;
      this.cardBack[i].tint = on ? COL.dusk : COL.night;
      const t = this.offerText[i];
      const cx = x + CARD_W / 2;
      // Seven text slots per card; slot 40 is the hint.
      for (let l = 0; l < 2; l++) p.t(10 + i * 9 + l, t.name[l] ?? '', cx, y + 10 + l * 10, 1, on ? COL.bronzeLight : COL.bronze, 'center');
      const art = this.cardArt[i];
      art.visible = true;
      art.position.set(cx, y + 58);
      art.alpha = on ? 1 : 0.6;
      for (let l = 0; l < 5; l++) p.t(10 + i * 9 + 2 + l, t.desc[l] ?? '', cx, y + 84 + l * 10, 1, on ? COL.boneLight : COL.bone, 'center');
    }
    this.hint(t('ui.up.hint'));
  }

  /** Class selection before a run: the three level-0 ships on the upgrade cards. */
  private renderShips(): void {
    const p = this.page;
    const a = this.renderer.atlas;
    p.dim.alpha = 0.8;
    this.extras.visible = true;
    this.title(t(this.prologPick ? 'ui.menu.prolog' : this.rushPick ? 'ui.rush.title' : 'ui.ship.title'), 14, COL.fireLight);
    const campaign = !this.rushPick && !this.prologPick;
    const vowRow = campaign && this.col > 0; // col 1..3 = a vow below the cards has the focus
    const vowNote = campaign && (vowRow || this.vows > 0);
    p.t(1, vowNote ? tf('ui.vow.note', vowFactor(this.vows)) : t(this.prologPick ? 'ui.prolog.note' : this.rushPick ? 'ui.rush.note' : 'ui.ship.note'), 192, 34, 1, vowNote ? COL.bronzeLight : COL.bone, 'center');
    if (campaign) {
      for (let k = 0; k < 3; k++) {
        const focus = this.col === k + 1;
        const text = (focus ? ICON.right + ' ' : '') + (this.vows & (1 << k) ? ICON.dot : ICON.ring) + ' ' + t(VOW_KEYS[k]);
        p.t(50 + k, text, 68 + k * 124, 190, 1, focus ? COL.white : this.vows & (1 << k) ? COL.bronzeLight : COL.bone, 'center');
      }
    }
    for (let i = 0; i < 3; i++) {
      const c = SHIP_CLASSES[i];
      const on = i === this.sel;
      const x = 12 + i * (CARD_W + 6);
      const y = CARD_Y - (on ? 4 : 0);
      this.cardEdge[i].visible = this.cardBack[i].visible = true;
      this.cardEdge[i].position.set(x, y);
      this.cardBack[i].position.set(x + 2, y + 2);
      this.cardEdge[i].height = CARD_H;
      this.cardBack[i].height = CARD_H - 4;
      this.cardEdge[i].tint = on ? COL.boneLight : COL.bronzeDark;
      this.cardBack[i].tint = on ? COL.dusk : COL.night;
      const cx = x + CARD_W / 2;
      p.t(10 + i * 12, tk(c.name), cx, y + 14, 1, on ? COL.bronzeLight : COL.bronze, 'center');
      const art = this.cardArt[i];
      art.visible = true;
      art.position.set(cx, y + (this.rushPick ? 58 : 52));
      art.alpha = on ? 1 : 0.6;
      art.children.forEach((ch, k) => {
        const s = ch as Sprite;
        s.visible = k === 0;
        s.texture = a.ship[i * 4][1];
        s.position.set(0, 0);
        s.rotation = 0;
        s.scale.set(1.5);
        s.tint = 0xffffff;
      });
      for (let l = 0; l < 3; l++) p.t(10 + i * 12 + 3 + l, tk(c.desc[l]), cx, y + 84 + l * 10, 1, on ? COL.boneLight : COL.bone, 'center');
      if (this.rushPick) {
        const time = rushBests.time[i];
        p.t(10 + i * 12 + 7, time ? tf('ui.rush.card.time', fmtTime(time)) : tf('ui.rush.card.bosses', rushBests.bosses[i], RUSH_BOSSES), cx, y + 26, 1, COL.fire, 'center');
      }
    }
    this.hint(t(vowRow ? 'ui.vow.hint' : campaign ? 'ui.ship.hint.vow' : 'ui.ship.hint'));
  }

  private buildOffer(): void {
    const w = this.world;
    const cls = w?.player.cls ?? 1;
    // Under a vow a card only lists what it really gives.
    const cards = this.offer.map((id) => {
      const k = PACKAGES.find((x) => x.id === id)!;
      return { name: k.name, parts: partsOf(k, w?.vows ?? 0) };
    });
    // 16 glyphs (96 px) keep a margin inside the card; long names may break after a hyphen.
    this.offerText = cards.map((c) => ({
      name: wrap(tk(c.name).replace(/-/g, '- '), 16),
      desc: [...new Set(c.parts)].flatMap((id, n) => {
        const u = UPGRADES.find((x) => x.id === id)!;
        const twice = c.parts.filter((x) => x === id).length > 1;
        const lines = wrap(tk((twice && u.desc2) || u.desc).replace('{0}', String(rateBonus(cls))), 16);
        return n > 0 ? ['', ...lines] : lines; // a gap sets the two parts apart
      }),
    }));
    const ship = this.renderer.atlas.ship[cls * 4 + Math.min(3, (w?.player.level ?? 0) + 1)][1];
    cards.forEach((c, i) => {
      // Card art in game px (drawn at scale 2): the next ship on top, one symbol per part below.
      const parts: Art[] = [[ship, 0, -5]];
      const ids = [...new Set(c.parts)];
      ids.forEach((id, n) => {
        const dx = ids.length > 1 ? (n ? 14 : -14) : 0;
        for (const [tex, x, y, ...rest] of this.partArt(id, ship)) parts.push([tex, x + dx, y + 5.5, ...rest]);
      });
      this.cardArt[i].children.forEach((child, k) => {
        const s = child as Sprite;
        const q = parts[k];
        s.visible = !!q;
        if (!q) return;
        s.texture = q[0];
        s.position.set(q[1], q[2]);
        s.rotation = q[3] ?? 0;
        s.scale.set(q[4] ?? 1);
        s.tint = q[5] ?? 0xffffff;
      });
    });
  }

  /** Symbol of an upgrade part: at most three sprites around (0, 0). */
  private partArt(id: UpgradeId, ship: Texture): Art[] {
    const a = this.renderer.atlas;
    const shot = a.shots[0];
    switch (id) {
      case 'spread': return [[shot, -1, -2.5, -0.35, 0.6], [shot, 1, 0, 0, 0.6], [shot, -1, 2.5, 0.35, 0.6]];
      case 'rate': return [[shot, -5, -2, 0, 0.8], [shot, 5, -2, 0, 0.8], [shot, 0, 2, 0, 0.8]];
      case 'lance': return [[a.shots[1], 0, -2, 0, 0.6], [a.shots[1], 0, 0, 0, 0.6], [a.shots[1], 0, 2, 0, 0.6]];
      case 'drones': return [[a.drone[0], -4, 0], [a.shots[2], 5, 0, 0, 0.8]];
      case 'bombs': return [[a.ring, 0, 0, 0, 0.15, COL.fireLight], [a.glow, 0, 0, 0, 0.3, COL.fire]];
      case 'shield': return [[a.items[2], 0, 0]];
      case 'life': return [[a.glow, 0, 0, 0, 0.6, COL.fire], [ship, 0, 0, 0, 0.5]];
      case 'pierce': return [[a.items[0], 0, 0], [shot, -5, 0, 0, 0.6], [shot, 5, 0, 0, 0.6]];
      case 'seek': return [[a.shots[4], -3, -2.5, -0.7], [a.shots[4], 1, 0, 0], [a.shots[4], -3, 2.5, 0.7]];
      case 'laser': return [[a.shots[1], -6, 0, 0, 0.7], [a.shots[1], 3, 0, 0, 0.7], [a.glow, 9, 0, 0, 0.3, COL.fireLight]];
      case 'flank': return [[shot, 1, -2.5, -0.6, 0.6], [shot, 1, 2.5, 0.6, 0.6], [shot, -4, 0, Math.PI, 0.6]];
    }
  }

  private finishDailyRun(cleared: boolean): void {
    const d = this.runCfg.daily;
    if (d && this.world) this.dailyRecord = offerDaily(d.day, this.world.scoring.score, cleared);
  }

  private enterVictory(): void {
    const w = this.world;
    if (w) {
      this.winFlag = true;
      if (this.ranked) {
        bests.wins++;
        this.ach.victory(w);
        if (!this.runCfg.rush) this.heirTrack.offer(w.player.cls, w.player.level);
      }
      const rank = { score: w.scoring.score, stage: w.stageIndex + 1, win: this.winFlag, loop: w.loop };
      this.pendingEntry = w.continues === 0 && !this.runCfg.practice && (qualifies(rank) || classQualifies({ ...rank, cls: w.player.cls }));
    }
    this.recordBests();
    this.saveReplay();
    this.finishDailyRun(true);
    this.audio.playMusic('victory');
    this.go('victory');
  }

  private enterGameOver(): void {
    const w = this.world;
    if (!w) return;
    this.winFlag = false;
    const rank = { score: w.scoring.score, stage: w.stageIndex + 1, win: this.winFlag, loop: w.loop };
    this.pendingEntry = w.continues === 0 && !this.runCfg.practice && !this.runCfg.stress && (qualifies(rank) || classQualifies({ ...rank, cls: w.player.cls }));
    this.recordBests();
    this.saveReplay();
    this.finishDailyRun(false);
    this.audio.playMusic('gameover');
    this.go('gameover');
  }

  // ---------------------------------------------------------------- input

  private onKey(e: KeyboardEvent): void {
    if (e.code === 'F3') return;
    this.idleT = 0;
    const s = this.scene;
    if (s === 'title') {
      if (!e.repeat && !/^(Shift|Control|Alt|Meta)|^F\d/.test(e.code)) this.pressStart();
      return;
    }
    if (s === 'game' && this.watching) {
      if (!e.repeat && !/^F\d/.test(e.code)) {
        e.preventDefault();
        this.endWatch();
      }
      return;
    }
    if (s === 'name' && !e.repeat) {
      if (e.key.length === 1 && /[a-zA-Z0-9]/.test(e.key)) {
        this.nameIdx[this.nameCur] = CHARS.indexOf(e.key.toUpperCase());
        this.nameCur = Math.min(2, this.nameCur + 1);
        this.audio.ui('move');
        this.render();
        return;
      }
      if (e.code === 'Backspace') {
        this.nameCur = Math.max(0, this.nameCur - 1);
        this.render();
        return;
      }
    }
    if (!e.repeat) {
      // Enter advances boss dialogue too. shortcut: binding fire to Enter would advance two lines.
      if (s === 'game' && this.dlg.blocking && (e.code === 'Enter' || e.code === 'NumpadEnter')) this.dlgOk = true;
      if (e.code === 'KeyR' && (s === 'pause' || s === 'gameover' || s === 'victory')) {
        this.audio.ui('select');
        this.restart();
        return;
      }
      if (e.code === 'KeyC' && s === 'gameover') {
        this.doEnd('cont');
        return;
      }
    }
    if (this.runCfg.stress && s === 'game') {
      const w = this.world;
      // shortcut: debug key changes sim state outside a tick (not deterministic); fine for the stress scene only.
      if (w && e.key === '+') w.stressLevel = Math.min(MAX_STRESS_LEVEL, w.stressLevel + 1);
      else if (w && e.key === '-') w.stressLevel = Math.max(0, w.stressLevel - 1);
    }
    switch (e.code) {
      case 'ArrowUp': this.nav(Menu.Up); break;
      case 'ArrowDown': this.nav(Menu.Down); break;
      case 'ArrowLeft': this.nav(Menu.Left); break;
      case 'ArrowRight': this.nav(Menu.Right); break;
      case 'Enter': case 'NumpadEnter': case 'Space': if (!e.repeat) this.nav(Menu.Ok); break;
      case 'Escape': if (!e.repeat) this.nav(Menu.Pause); break;
      default: break;
    }
  }

  /** Moves the cursor in a vertical list; returns true if it changed. */
  private move(m: number, n: number): boolean {
    if (m !== Menu.Up && m !== Menu.Down) return false;
    this.sel = (this.sel + (m === Menu.Down ? 1 : n - 1)) % n;
    this.audio.ui('move');
    this.render();
    return true;
  }

  /** Esc returns to the screen and row the controls page was opened from. */
  private openControls(): void {
    this.controlsFrom = this.scene;
    this.controlsRow = this.sel;
    this.go('controls');
  }

  private back(to: Scene): void {
    this.audio.ui('back');
    this.go(to, to === 'menu' ? this.menuRow : 0);
  }

  private readonly nav = (m: number): void => {
    this.idleT = 0;
    if (this.input.capture) {
      // Input swallows keys while rebinding, so this is touch or pad: neither can press a key, so it cancels.
      this.input.capture('Escape');
      return;
    }
    if (m === Menu.Ok && this.time < this.lockUntil) return;
    const isBack = m === Menu.Back || m === Menu.Pause;
    const ok = m === Menu.Ok;
    const a = this.audio;
    // Touch: tapping a list row selects it; tapping the selected row confirms.
    const touchTap = ok && this.rowN > 0 && this.input.tapY >= 0;
    const tap = touchTap ? touchedRow(this.input.tapY, this.rowY0, this.rowStep, this.rowScale, this.rowN) : -1;
    if (touchTap && tap < 0) return;
    if (tap >= 0 && tap !== this.sel) {
      this.sel = tap;
      a.ui('move');
      this.render();
      return;
    }
    switch (this.scene) {
      case 'title':
        if (ok) this.pressStart();
        break;
      case 'game':
        if (this.watching) {
          if (ok || isBack) this.endWatch();
        } else if (m === Menu.Pause) this.go('pause');
        break;
      case 'menu':
        if (this.move(m, MAIN_KEYS.length)) break;
        if (isBack) {
          this.go('title');
          a.ui('back');
        } else if (ok) {
          a.ui('select');
          this.menuRow = this.sel;
          switch (this.sel) {
            case 0: case 2: case 8:
              this.rushPick = this.sel === 2;
              this.prologPick = this.sel === 8;
              this.go('ship', settings.ship);
              break;
            case 1: this.go('help'); break;
            case 3: this.go('daily'); break;
            case 4: this.go('practice'); break;
            case 5: this.hiRow = this.hiClassRow = -1; this.scoreClass = -1; this.tab = 0; this.repMsg = ''; this.go('scores'); break;
            case 6: this.settingsFrom = 'menu'; this.go('settings'); break;
            default: this.openControls(); break;
          }
        }
        break;
      case 'ship':
        if (!this.rushPick && !this.prologPick && (this.col > 0 ? !isBack : m === Menu.Down)) {
          // Vow row: left/right choose, OK toggles, up returns to the ships.
          if (this.col === 0) this.col = 1;
          else if (ok) this.vows ^= 1 << (this.col - 1);
          else if (m === Menu.Up) this.col = 0;
          else if (m === Menu.Left || m === Menu.Right) this.col = 1 + ((this.col - 1 + (m === Menu.Right ? 1 : 2)) % 3);
          a.ui(ok ? 'select' : 'move');
          this.render();
        } else if (m === Menu.Left || m === Menu.Right || m === Menu.Up || m === Menu.Down) {
          this.sel = (this.sel + (m === Menu.Right || m === Menu.Down ? 1 : 2)) % 3;
          a.ui('move');
          this.render();
        } else if (isBack) this.back('menu');
        else if (ok) {
          a.ui('select');
          if (this.prologPick) {
            this.startPrologue(this.sel, () => this.go('menu', this.menuRow));
            break;
          }
          settings.ship = this.sel;
          saveSettings();
          this.debugPhase = 0;
          const cfg: RunCfg = { stage: 0, startS: 0, practice: this.rushPick, stress: false, rush: this.rushPick, vows: this.rushPick ? 0 : this.vows };
          // The first campaign run of a class opens with its story.
          if (!this.rushPick && !bests.prolog[this.sel]) this.startPrologue(this.sel, () => this.startRun(cfg));
          else this.startRun(cfg);
        }
        break;
      case 'prologue':
        // Touch has no back key: a tap on the top strip (the skip label) skips.
        if (isBack || (ok && this.input.tapY >= 0 && this.input.tapY < 24)) {
          a.ui('back');
          this.endPrologue();
        } else if (ok) {
          a.ui('select');
          if (++this.prologFrame >= PROLOGUE[this.prologCls].length) this.endPrologue();
          else this.go('prologue');
        }
        break;
      case 'daily':
        if (this.move(m, 2)) break;
        if (isBack || (ok && this.sel === 1)) this.back('menu');
        else if (ok) {
          a.ui('select');
          const d = this.dailyShown;
          this.startRun({ stage: d.stage, startS: 0, practice: true, stress: false, cls: d.cls, ups: d.ups, daily: d });
        }
        break;
      case 'practice': {
        if (this.move(m, 5)) break;
        const lr = m === Menu.Left ? -1 : m === Menu.Right ? 1 : 0;
        if (lr && this.sel === 0 && STAGES.length > 1) {
          this.pStage = (this.pStage + lr + STAGES.length) % STAGES.length;
          this.pStart = 0;
          this.pPhase = 0;
          a.ui('move');
          this.render();
        } else if (lr && this.sel === 1) {
          const n = startsOf(this.pStage).length;
          this.pStart = (this.pStart + lr + n) % n;
          this.pPhase = 0;
          a.ui('move');
          this.render();
        } else if (lr && this.sel === 2) {
          const n = startsOf(this.pStage, !!this.heirTrack.best)[this.pStart].phases;
          if (n) {
            this.pPhase = (this.pPhase + lr + n) % n;
            a.ui('move');
            this.render();
          }
        } else if (isBack || (ok && this.sel === 4)) this.back('menu');
        else if (ok && this.sel === 3) {
          a.ui('select');
          this.startRun({ stage: this.pStage, startS: startsOf(this.pStage)[this.pStart].s, practice: true, stress: false, phase: this.pPhase });
        } else if (ok) {
          this.sel = 3;
          this.render();
        }
        break;
      }
      case 'scores':
        if (this.tab === TAB_REPLAYS && (m === Menu.Up || m === Menu.Down || ok)) {
          this.navReplays(m, ok);
        } else if (this.tab === 0 && (m === Menu.Up || m === Menu.Down)) {
          this.scoreClass = (this.scoreClass + (m === Menu.Down ? 2 : 4)) % 4 - 1;
          a.ui('move');
          this.page.clear();
          this.render();
        } else if (this.tab === 2 && (m === Menu.Up || m === Menu.Down)) {
          const pages = Math.ceil(ACHIEVEMENTS.length / ACH_PER_PAGE);
          this.achPage = (this.achPage + (m === Menu.Down ? 1 : pages - 1)) % pages;
          a.ui('move');
          this.page.clear();
          this.render();
        } else if (m === Menu.Left || m === Menu.Right) {
          this.tab = (this.tab + (m === Menu.Right ? 1 : TAB_KEYS.length - 1)) % TAB_KEYS.length;
          this.repMsg = '';
          a.ui('move');
          this.go('scores');
        } else if (ok && bestReplay && this.tab === 0) {
          a.ui('select');
          this.startReplay(bestReplay, 'scores');
        } else if (isBack || ok) this.back('menu');
        break;
      case 'help':
        if (isBack || ok) this.back('menu');
        break;
      case 'settings': this.navSettings(m, isBack, ok); break;
      case 'controls': this.navControls(m, isBack, ok); break;
      case 'pause':
        if (this.move(m, 4)) break;
        if (m === Menu.Pause) this.resume();
        else if (ok) {
          a.ui('select');
          if (this.sel === 0) this.resume();
          else if (this.sel === 1) this.restart();
          else if (this.sel === 2) {
            this.settingsFrom = 'pause';
            this.go('settings');
          } else this.toTitle();
        }
        break;
      case 'results':
        if (ok || isBack) {
          if (!this.resultsDone()) this.resT = 1e6;
          else {
            a.ui('select');
            this.afterResults();
          }
        }
        break;
      case 'upgrade': {
        const n = this.offer.length;
        if (m === Menu.Left || m === Menu.Right) {
          this.sel = (this.sel + (m === Menu.Right ? 1 : n - 1)) % n;
          a.ui('move');
          this.render();
        } else if (ok && this.world) {
          a.ui('select');
          this.world.chooseUpgrade(this.offer[this.sel]);
          this.taken.push(this.offer[this.sel]);
          this.startTransit(this.offer[this.sel]);
        }
        break;
      }
      case 'transit':
        // The first moment ignores input, so a double press on the upgrade card does not skip the flight.
        if ((ok || isBack) && this.transit.t > 400) this.nextStage(this.transitUp);
        break;
      case 'ending':
        if (this.endPh === 3) {
          this.dlgOk ||= ok;
          this.dlgSkip ||= isBack;
        } else if (ok || isBack) this.endNext();
        break;
      case 'gameover':
      case 'victory':
        if (this.move(m, this.ids.length)) break;
        if (ok) this.doEnd(this.ids[this.sel]);
        break;
      case 'name': this.navName(m, isBack, ok); break;
    }
  };

  private navReplays(m: number, ok: boolean): void {
    if (this.move(m, 4) || !ok) return;
    this.audio.ui('select');
    if (this.sel === 3) this.back('menu');
    else if (this.sel === 2) {
      this.showReplayMsg('');
      pickReplayFile((res) => {
        // The player may have left the page while the file dialog was open.
        if (this.scene !== 'scores' || this.tab !== TAB_REPLAYS) return;
        // A foreign run is only watched: never stored, so it cannot touch any own record.
        if (res.r) this.startReplay(res.r, 'scores');
        else this.showReplayMsg(res.error);
      });
    } else if (!bestReplay) this.showReplayMsg('ui.rep.none');
    else if (this.sel === 0) this.startReplay(bestReplay, 'scores');
    else {
      downloadReplay(bestReplay);
      this.showReplayMsg('ui.rep.saved');
    }
  }

  private showReplayMsg(msg: Key | ''): void {
    this.repMsg = msg;
    this.render();
  }

  private resume(): void {
    this.audio.ui('back');
    this.go('game');
  }

  private share(w: World): void {
    const s = w.scoring;
    const d = this.runCfg.daily;
    const card = scoreText({
      cls: w.player.cls, stage: w.stageIndex + 1, stages: w.stages.length,
      // The rush lists its bosses itself; otherwise every stage brings two, and a second loop meets them all again.
      bosses: this.bossKills, bossTotal: this.runCfg.rush ? RUSH_BOSSES : d ? 2 : 2 * w.stages.length * w.loop,
      score: s.score, maxMult: s.maxMult, grazes: s.grazes, vows: w.vows, loop: w.loop,
      won: this.scene === 'victory', continues: w.continues, rush: !!this.runCfg.rush, day: d ? d.day : null,
    });
    void copyText(card).then((ok) => {
      if (!ok || (this.scene !== 'gameover' && this.scene !== 'victory')) return;
      this.copied = true;
      this.render();
    });
  }

  private doEnd(id: string): void {
    const w = this.world;
    this.audio.ui('select');
    // Rush and daily rite have no continue (KeyC lands here too).
    if (id === 'cont' && w && w.state === 'gameover' && !this.runCfg.rush && !this.runCfg.daily) {
      this.autoCommit(); // the score up to here was earned without a continue; store it before it is zeroed
      w.continueRun();
      this.recording = false;
      this.endT = 0;
      this.audio.playMusic(w.music || 'none');
      this.go('game');
    } else if (id === 'loop' && w && this.canLoop()) {
      // The score keeps running; the highscore entry is offered when the second loop ends.
      this.pendingEntry = false;
      this.winFlag = false;
      if (this.recording) this.rec.mark('loop');
      w.startLoop();
      this.audio.playMusic(w.music || 'none');
      this.go('game');
    } else if (id === 'practice' && w) {
      this.autoCommit();
      const s = retrySpot(w);
      this.startRun({ stage: w.stageIndex, startS: s.startS, phase: s.phase, practice: true, stress: false, cls: w.player.cls, vows: w.vows, ups: this.taken, heir: w.heir });
    } else if (id === 'restart') this.restart();
    else if (id === 'share' && w) this.share(w);
    else if (id === 'title') this.toTitle();
    else if (id === 'name') {
      const n = bests.name.padEnd(3, 'A');
      for (let i = 0; i < 3; i++) this.nameIdx[i] = Math.max(0, CHARS.indexOf(n[i]));
      this.nameCur = 0;
      this.go('name');
    }
  }

  private navName(m: number, isBack: boolean, ok: boolean): void {
    const i = this.nameCur;
    if (m === Menu.Up || m === Menu.Down) {
      this.nameIdx[i] = (this.nameIdx[i] + (m === Menu.Up ? 1 : CHARS.length - 1)) % CHARS.length;
      this.audio.ui('move');
      this.render();
    } else if (m === Menu.Left || m === Menu.Right) {
      this.nameCur = Math.max(0, Math.min(2, i + (m === Menu.Right ? 1 : -1)));
      this.audio.ui('move');
      this.render();
    } else if (ok) {
      if (i < 2) {
        this.nameCur = i + 1;
        this.audio.ui('move');
        this.render();
      } else {
        this.audio.ui('select');
        this.commit(CHARS[this.nameIdx[0]] + CHARS[this.nameIdx[1]] + CHARS[this.nameIdx[2]]);
        this.inRun = false;
        this.world = null;
        this.audio.playMusic('title');
        this.tab = 0;
        this.go('scores');
      }
    } else if (isBack) {
      this.audio.ui('back');
      this.go(this.winFlag ? 'victory' : 'gameover');
    }
  }

  private applySettings(): void {
    this.audio.volumes.master = settings.master;
    this.audio.volumes.music = settings.music;
    this.audio.volumes.sfx = settings.sfx;
    this.audio.volumes.shot = settings.shot;
    this.audio.applyVolumes();
    this.renderer.options.shake = settings.shake;
    this.renderer.options.reduceFlash = settings.reduceFlash;
    this.renderer.dimBg = settings.dimBg;
    this.input.autoFire = settings.autoFire;
    saveSettings();
  }

  private navSettings(m: number, isBack: boolean, ok: boolean): void {
    if (this.move(m, SETTING_ROWS)) return;
    const lr = m === Menu.Left ? -1 : m === Menu.Right ? 1 : 0;
    const s = settings;
    if (isBack || (ok && this.sel === ROW_BACK)) {
      this.audio.ui('back');
      this.go(this.settingsFrom, this.settingsFrom === 'pause' ? 2 : 6);
      return;
    }
    if (ok && this.sel === ROW_CONTROLS) {
      this.audio.ui('select');
      this.openControls();
      return;
    }
    if (this.sel <= 3 && lr) {
      const key = (['master', 'music', 'sfx', 'shot'] as const)[this.sel];
      s[key] = Math.max(0, Math.min(1, Math.round((s[key] + lr * 0.1) * 10) / 10));
    } else if (this.sel === 4 && (lr || ok)) s.shake = !s.shake;
    else if (this.sel === 5 && (lr || ok)) s.reduceFlash = !s.reduceFlash;
    else if (this.sel === 6 && (lr || ok)) s.dimBg = !s.dimBg;
    else if (this.sel === 7 && (lr || ok)) s.autoFire = !s.autoFire;
    else if (this.sel === ROW_LANG && (lr || ok)) {
      s.lang = LANGS[(LANGS.indexOf(lang) + (lr || 1) + LANGS.length) % LANGS.length];
      setLang(s.lang);
      this.input.onPlayChange?.(this.input.touchPlay);
    } else if (this.sel === ROW_DLG && (lr || ok)) s.dlg = (s.dlg + (lr || 1) + 3) % 3;
    else if (this.sel === ROW_GHOST && (lr || ok)) s.ghost = !s.ghost;
    else return;
    this.applySettings();
    this.audio.ui('move');
    this.render();
  }

  private navControls(m: number, isBack: boolean, ok: boolean): void {
    if (this.move(m, ACTION_COUNT + 2)) return;
    if (isBack || (ok && this.sel === ACTION_COUNT + 1)) {
      this.audio.ui('back');
      this.go(this.controlsFrom, this.controlsRow);
      return;
    }
    if (this.sel < ACTION_COUNT && (m === Menu.Left || m === Menu.Right)) {
      this.col = (this.col + 1) % SLOTS;
      this.audio.ui('move');
      this.render();
    } else if (ok && this.sel === ACTION_COUNT) {
      settings.keys = DEFAULT_KEYS.map((k) => k.slice());
      this.input.setKeys(settings.keys);
      saveSettings();
      this.audio.ui('select');
      this.render();
    } else if (ok && this.sel < ACTION_COUNT) {
      this.audio.ui('select');
      this.rebinding = true;
      this.render();
      this.input.capture = (code) => {
        const c = code === 'Delete' || code === 'Backspace' ? '' : code;
        if (code !== 'Escape' && c !== '' && !isBindableKey(c)) return;
        this.input.capture = null;
        this.rebinding = false;
        this.page.t(30, '', 0, 0);
        if (code !== 'Escape') {
          const k = settings.keys;
          if (c) for (const row of k) for (let s = 0; s < SLOTS; s++) if (row[s] === c) row[s] = '';
          k[this.sel][this.col] = c;
          this.input.setKeys(k);
          saveSettings();
          this.audio.ui('select');
        }
        this.render();
      };
    }
  }
}
