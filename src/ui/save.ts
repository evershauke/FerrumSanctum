import { DEFAULT_KEYS } from '../core/input';
import { browserLang, type Lang } from '../i18n';
import { isReplay, type Replay } from '../sim/replay';

const P = 'fs1.';

export interface Settings {
  master: number;
  music: number;
  sfx: number;
  shake: boolean;
  reduceFlash: boolean;
  dimBg: boolean;
  autoFire: boolean;
  keys: string[][];
  /** Last chosen ship class (index into SHIP_CLASSES). */
  ship: number;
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
}

export interface Bests {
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

function load<T extends object>(key: string, def: T): T {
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

function store(key: string, v: unknown): void {
  try {
    localStorage.setItem(P + key, JSON.stringify(v));
  } catch {
    /* storage full or blocked: progress simply is not saved */
  }
}

function cleanKeys(k: unknown): string[][] {
  const out = DEFAULT_KEYS.map((d) => d.slice());
  if (Array.isArray(k)) {
    for (let a = 0; a < out.length; a++) {
      const row: unknown = k[a];
      if (Array.isArray(row)) for (let s = 0; s < out[a].length; s++) out[a][s] = typeof row[s] === 'string' ? row[s] : '';
    }
  }
  return out;
}

const clamp01 = (v: unknown, d: number): number => (typeof v === 'number' && v >= 0 && v <= 1 ? v : d);

export const settings: Settings = (() => {
  const s = load<Settings>('settings', { master: 0.8, music: 0.7, sfx: 0.9, shake: true, reduceFlash: false, dimBg: false, autoFire: true, keys: [], ship: 1, dlg: 0, lang: browserLang() });
  return {
    master: clamp01(s.master, 0.8),
    music: clamp01(s.music, 0.7),
    sfx: clamp01(s.sfx, 0.9),
    shake: s.shake !== false,
    reduceFlash: s.reduceFlash === true,
    dimBg: s.dimBg === true,
    autoFire: s.autoFire !== false,
    keys: cleanKeys(s.keys),
    ship: s.ship === 0 || s.ship === 2 ? s.ship : 1,
    dlg: s.dlg === 1 || s.dlg === 2 ? s.dlg : 0,
    lang: s.lang === 'de' || s.lang === 'en' ? s.lang : browserLang(),
  };
})();

export const bests: Bests = load<Bests>('bests', { maxMult: 1, grazes: 0, name: 'AAA', ranks: [], stageBest: [], runs: 0, wins: 0, kills: 0, playMs: 0, classBest: [], clsWon: [] });
if (!Array.isArray(bests.ranks)) bests.ranks = [];
if (!Array.isArray(bests.stageBest)) bests.stageBest = [];
if (!Array.isArray(bests.classBest)) bests.classBest = [];
if (!Array.isArray(bests.clsWon)) bests.clsWon = [];
for (const k of ['runs', 'wins', 'kills', 'playMs'] as const) if (typeof bests[k] !== 'number') bests[k] = 0;

/** Unlocked achievement ids. */
export const achieved: Set<string> = (() => {
  const l: unknown = load<{ list: unknown }>('ach', { list: [] }).list;
  return new Set(Array.isArray(l) ? l.filter((x): x is string => typeof x === 'string') : []);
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

export let scores: ScoreEntry[] = (() => {
  const s = load<{ list: ScoreEntry[] }>('scores', { list: [] }).list;
  return Array.isArray(s)
    ? s.filter((e) => e && typeof e.score === 'number' && typeof e.name === 'string').slice(0, 10)
    : [];
})();

export const saveSettings = (): void => store('settings', settings);
export const saveBests = (): void => store('bests', bests);

export function qualifies(score: number): boolean {
  return score > 0 && (scores.length < 10 || score > scores[scores.length - 1].score);
}

/** Inserts a score, keeps the top 10, returns its row (or -1). */
export function addScore(e: ScoreEntry): number {
  scores.push(e);
  scores.sort((a, b) => b.score - a.score);
  const row = scores.indexOf(e);
  scores = scores.slice(0, 10);
  store('scores', { list: scores });
  return row < 10 ? row : -1;
}
