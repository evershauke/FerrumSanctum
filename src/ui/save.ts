import { DEFAULT_KEYS, isBindableKey } from '../core/input';
import { RUSH_BOSSES } from '../data/rush';
import { STAGES } from '../data/stages';
import { browserLang, type Lang } from '../i18n';
import { isReplay, type Replay } from '../sim/replay';
import { MULT_MAX } from '../sim/tuning';
import { ACHIEVEMENTS } from './achievements';
import { addWreck, cleanWrecks, type Wreck } from './wrecks';

const P = 'fs1.';

export interface Settings {
  master: number;
  music: number;
  sfx: number;
  /** Own fire loop, relative to the effects. */
  shot: number;
  shake: boolean;
  reduceFlash: boolean;
  dimBg: boolean;
  autoFire: boolean;
  keys: string[][];
  /** Last chosen ship class (index into SHIP_CLASSES). */
  ship: number;
  /** Show the own best run as a see-through ghost in campaign runs. */
  ghost: boolean;
  /** Dialogues: 0 all, 1 bosses only, 2 off. */
  dlg: number;
  /** UI language; missing in old saves (= browser language). */
  lang: Lang;
}

export interface ScoreEntry {
  name: string;
  score: number;
  /** Stage reached (1-based). */
  stage: number;
  win: boolean;
  /** Loop reached (2 = second loop); missing in old saves. */
  loop?: number;
  /** Ship class; missing in old saves (= Zealot). */
  cls?: number;
  /** Vows of the run (bit mask), shown as a seal; missing = none. */
  vows?: number;
  /** Balance season (2 = upgrade packages); missing = set before, marked "v1" in the tables. */
  season?: 2;
}

export interface Bests {
  /** 1 = the class has seen (or skipped) its prologue. */
  prolog: number[];
  maxMult: number;
  grazes: number;
  name: string;
  /** Best stage rank per stage ('' = none yet); index = stage + (loop - 1) * stage count. */
  ranks: string[];
  /** Best stage score per stage, same index as `ranks`. */
  stageBest: number[];
  runs: number;
  wins: number;
  kills: number;
  playMs: number;
  /** Best run score per ship class (Pilger, Zealot, Bastion). */
  classBest: number[];
  /** 1 per ship class that has finished the Long Rite (live run, first loop); all three unlock the choir scene. */
  clsWon: number[];
}

export function load<T extends object>(key: string, def: T): T {
  try {
    const s = localStorage.getItem(P + key);
    if (s) {
      const v: unknown = JSON.parse(s);
      if (v && typeof v === 'object') return { ...def, ...(v as T) };
    }
  } catch {
    /* private mode / corrupt data: fall back to defaults */
  }
  return def;
}

export function store(key: string, v: unknown): void {
  try {
    localStorage.setItem(P + key, JSON.stringify(v));
  } catch {
    /* storage full or blocked: progress simply is not saved */
  }
}

export function cleanKeys(k: unknown): string[][] {
  const out = DEFAULT_KEYS.map((d) => d.slice());
  if (Array.isArray(k)) {
    for (let a = 0; a < out.length; a++) {
      const row: unknown = k[a];
      if (Array.isArray(row)) for (let s = 0; s < out[a].length; s++) {
        const key = row[s];
        if (typeof key === 'string' && key.length <= 24 && (key === '' || isBindableKey(key))) out[a][s] = key;
      }
    }
  }
  // A persisted duplicate would make one action unreachable because the last mapping wins.
  const seen = new Set<string>();
  for (const row of out) for (let s = 0; s < row.length; s++) {
    const key = row[s];
    if (!key) continue;
    if (seen.has(key)) row[s] = '';
    else seen.add(key);
  }
  return out;
}

const clamp01 = (v: unknown, d: number): number => (typeof v === 'number' && v >= 0 && v <= 1 ? v : d);

export const settings: Settings = (() => {
  const s = load<Settings>('settings', { master: 0.8, music: 0.7, sfx: 0.9, shot: 0.6, shake: true, reduceFlash: false, dimBg: false, autoFire: true, ghost: false, keys: [], ship: 1, dlg: 0, lang: browserLang() });
  return {
    master: clamp01(s.master, 0.8),
    music: clamp01(s.music, 0.7),
    sfx: clamp01(s.sfx, 0.9),
    shot: clamp01(s.shot, 0.6),
    shake: s.shake !== false,
    reduceFlash: s.reduceFlash === true,
    dimBg: s.dimBg === true,
    autoFire: s.autoFire !== false,
    ghost: s.ghost === true,
    keys: cleanKeys(s.keys),
    ship: s.ship === 0 || s.ship === 2 ? s.ship : 1,
    dlg: s.dlg === 1 || s.dlg === 2 ? s.dlg : 0,
    lang: s.lang === 'de' || s.lang === 'en' ? s.lang : browserLang(),
  };
})();

const DEFAULT_BESTS: Bests = { maxMult: 1, grazes: 0, name: 'AAA', ranks: [], stageBest: [], runs: 0, wins: 0, kills: 0, playMs: 0, classBest: [], clsWon: [], prolog: [] };
const savedNumber = (v: unknown, d = 0): number => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : d;
const savedInt = (v: unknown): number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : 0;
const cleanName = (v: unknown): string => typeof v === 'string' ? v.slice(0, 12).replace(/[a-z]/g, (c) => c.toUpperCase()).replace(/[^A-Z0-9]/g, '').slice(0, 3).padEnd(3, 'A') : 'AAA';

export function cleanBests(v: Partial<Bests>): Bests {
  const numbers = (xs: unknown, n: number): number[] => Array.isArray(xs) ? xs.slice(0, n).map(savedInt) : [];
  return {
    maxMult: Math.max(1, Math.min(MULT_MAX, savedNumber(v.maxMult, 1))), grazes: savedInt(v.grazes),
    name: cleanName(v.name),
    ranks: Array.isArray(v.ranks) ? v.ranks.slice(0, 8).map((x) => typeof x === 'string' && ['D', 'C', 'B', 'A', 'S'].includes(x) ? x : '') : [],
    stageBest: numbers(v.stageBest, 8), runs: savedInt(v.runs), wins: savedInt(v.wins),
    kills: savedInt(v.kills), playMs: savedNumber(v.playMs), classBest: numbers(v.classBest, 3),
    clsWon: Array.isArray(v.clsWon) ? v.clsWon.slice(0, 3).map((x) => x === 1 ? 1 : 0) : [],
    prolog: Array.isArray(v.prolog) ? v.prolog.slice(0, 3).map((x) => x === 1 ? 1 : 0) : [],
  };
}

export const bests = cleanBests(load<Bests>('bests', DEFAULT_BESTS));

/** Boss rush records per ship class, stored apart from every campaign record. */
export interface RushBests {
  /** Most bosses beaten in one run. */
  bosses: number[];
  /** Fastest run that beat all bosses, in sim ticks; 0 = none yet. */
  time: number[];
}

export function cleanRush(v: Partial<RushBests>): RushBests {
  const per = (xs: unknown, max: number): number[] => [0, 1, 2].map((i) => Math.min(max, savedInt(Array.isArray(xs) ? xs[i] : 0)));
  return { bosses: per(v.bosses, RUSH_BOSSES), time: per(v.time, Number.MAX_SAFE_INTEGER) };
}

export const rushBests = cleanRush(load<RushBests>('rush', { bosses: [], time: [] }));

/** Applies a rush run's progress; returns true (and saves) if a record fell. */
export function offerRush(cls: number, bosses: number, ticks: number): boolean {
  let better = false;
  if (bosses > rushBests.bosses[cls]) {
    rushBests.bosses[cls] = bosses;
    better = true;
  }
  if (bosses === RUSH_BOSSES && (rushBests.time[cls] === 0 || ticks < rushBests.time[cls])) {
    rushBests.time[cls] = ticks;
    better = true;
  }
  if (better) store('rush', rushBests);
  return better;
}

/** Unlocked achievement ids. */
const ACHIEVEMENT_IDS = new Set(ACHIEVEMENTS.map((a) => a.id));
export const cleanAchievementIds = (v: unknown): string[] => Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && ACHIEVEMENT_IDS.has(x)) : [];
export const achieved: Set<string> = (() => {
  const l: unknown = load<{ list: unknown }>('ach', { list: [] }).list;
  return new Set(cleanAchievementIds(l));
})();
export const saveAchieved = (): void => store('ach', { list: [...achieved] });

const RANK_ORDER = 'DCBAS';
/** Keeps the better of two ranks ('' counts as none). */
export const betterRank = (a: string, b: string): string => (RANK_ORDER.indexOf(b) > RANK_ORDER.indexOf(a) ? b : a);

/** Best full run (input recording), shown in the highscore list and as title demo. */
export let bestReplay: Replay | null = (() => {
  const r: unknown = load<{ r: unknown }>('replay', { r: null }).r;
  return isReplay(r) ? r : null;
})();

export function offerReplay(r: Replay): void {
  if (bestReplay && bestReplay.score >= r.score) return;
  bestReplay = r;
  store('replay', { r });
}

/** Fields that decide a highscore tie: higher score, then win, loop, and reached stage. */
export type ScoreRank = Pick<ScoreEntry, 'score' | 'stage' | 'win' | 'loop'>;

export function scoreOrder(a: ScoreRank, b: ScoreRank): number {
  return b.score - a.score
    || Number(b.win) - Number(a.win)
    || (b.loop ?? 1) - (a.loop ?? 1)
    || b.stage - a.stage;
}

export function cleanScores(v: unknown): ScoreEntry[] {
  if (!Array.isArray(v)) return [];
  return v.filter((e): e is ScoreEntry => e && typeof e === 'object'
    && typeof e.name === 'string' && typeof e.score === 'number' && Number.isSafeInteger(e.score) && e.score >= 0
    && Number.isInteger(e.stage) && e.stage >= 1 && e.stage <= STAGES.length && typeof e.win === 'boolean')
    .map((e) => ({ name: cleanName(e.name), score: e.score, stage: e.stage, win: e.win, loop: e.loop === 2 ? 2 : 1, cls: e.cls === 0 || e.cls === 2 ? e.cls : 1, ...(Number.isInteger(e.vows) && e.vows! > 0 && e.vows! <= 7 ? { vows: e.vows } : {}), ...(e.season === 2 ? { season: 2 as const } : {}) }))
    .sort(scoreOrder).slice(0, 10);
}

export let scores: ScoreEntry[] = cleanScores(load<{ list: unknown }>('scores', { list: [] }).list);

export type ClassScores = [ScoreEntry[], ScoreEntry[], ScoreEntry[]];

export function cleanClassScores(v: unknown): ClassScores {
  const list = Array.isArray(v) ? v : [];
  return [0, 1, 2].map((i) => cleanScores(list[i]).filter((e) => e.cls === i)) as ClassScores;
}

/** Top 10 per ship class; `scores` stays the global list used by the HUD and the overall table. */
export const classScores: ClassScores = (() => {
  const loaded = cleanClassScores(load<{ list: unknown }>('classScores', { list: [] }).list);
  if (loaded.every((l) => l.length === 0)) {
    // Old saves only have the global list: seed the class lists from it.
    for (const e of scores) loaded[e.cls ?? 1].push(e);
    for (const l of loaded) {
      l.sort(scoreOrder);
      l.splice(10);
    }
  }
  return loaded;
})();

export const saveSettings = (): void => store('settings', settings);
export const saveBests = (): void => store('bests', bests);
export const saveClassScores = (): void => store('classScores', { list: classScores });

export function qualifies(e: ScoreRank): boolean {
  return e.score > 0 && (scores.length < 10 || scoreOrder(e, scores[scores.length - 1]) < 0);
}

export function classQualifies(e: ScoreRank & { cls?: number }): boolean {
  const list = classScores[e.cls ?? 1];
  return e.score > 0 && (list.length < 10 || scoreOrder(e, list[list.length - 1]) < 0);
}

/** Inserts a score into the global and class lists, keeps the top 10, returns both rows (or -1). */
export function addScore(e: ScoreEntry): { row: number; clsRow: number } {
  scores.push(e);
  scores.sort(scoreOrder);
  const row = scores.indexOf(e);
  scores = scores.slice(0, 10);
  store('scores', { list: scores });

  const cls = e.cls ?? 1;
  const list = classScores[cls];
  list.push(e);
  list.sort(scoreOrder);
  const clsRow = list.indexOf(e);
  classScores[cls] = list.slice(0, 10);
  saveClassScores();
  return { row: row < 10 ? row : -1, clsRow: clsRow < 10 ? clsRow : -1 };
}

/** Where earlier runs lost a life (capped per stage, see ui/wrecks.ts). */
export let wrecks: Wreck[] = cleanWrecks(load<{ list: unknown }>('wrecks', { list: [] }).list);

export function rememberWreck(w: Wreck): void {
  wrecks = addWreck(wrecks, w);
  store('wrecks', { list: wrecks });
}
