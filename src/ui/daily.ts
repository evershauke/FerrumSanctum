import { Rng } from '../core/rng';
import { STAGES } from '../data/stages';
import { fits, PACKAGES } from '../data/upgrades';
import type { PackageId, UpgradeId } from '../sim/defs';
import { load, store } from './save';

/** The daily rite: the same one-stage run for everyone on a calendar day (UTC). */
export interface DailySpec {
  /** Days since 1970 (UTC). */
  day: number;
  /** World seed of every attempt of the day. */
  seed: number;
  stage: number;
  cls: number;
  /** Packages the ship starts with. */
  ups: PackageId[];
}

export const dayOf = (ms = Date.now()): number => Math.floor(ms / 86_400_000);
export const dayText = (day: number): string => new Date(day * 86_400_000).toISOString().slice(0, 10);

/** Changing this draw changes the rite of every day, past and future. */
export function dailySpec(day: number): DailySpec {
  const r = new Rng(Math.imul(day, 0x9e3779b1));
  const pick = (n: number): number => Math.floor(r.next() * n);
  const stage = pick(STAGES.length);
  const cls = pick(3);
  const ups: PackageId[] = [];
  const taken: Partial<Record<UpgradeId, number>> = {};
  // One more package than the campaign has at this stage, so even the first one plays differently.
  while (ups.length < stage + 1) {
    const pool = PACKAGES.filter((k) => fits(taken, k.parts));
    const k = pool[pick(pool.length)];
    ups.push(k.id);
    for (const id of k.parts) taken[id] = (taken[id] ?? 0) + 1;
  }
  return { day, seed: pick(0xffffffff) + 1, stage, cls, ups };
}

/** Daily records, kept apart from every other record. Only finished attempts (game over or clear) count. */
export interface DailySave {
  /** Last day with a finished attempt; 0 = never. */
  day: number;
  /** Best score of that day, and whether it was ever cleared that day. */
  best: number;
  cleared: boolean;
  /** Days in a row with a finished attempt. */
  streak: number;
  bestStreak: number;
  /** Best score of any day. */
  allTime: number;
}

const int = (v: unknown): number => (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : 0);

export function cleanDaily(v: Partial<DailySave>): DailySave {
  return { day: int(v.day), best: int(v.best), cleared: v.cleared === true, streak: int(v.streak), bestStreak: int(v.bestStreak), allTime: int(v.allTime) };
}

export function finishDaily(s: DailySave, day: number, score: number, cleared: boolean): DailySave {
  // A clock turned back must not rewrite newer records.
  if (day < s.day) return s;
  const same = day === s.day;
  const streak = same ? s.streak : s.day === day - 1 ? s.streak + 1 : 1;
  return {
    day,
    best: same ? Math.max(s.best, score) : score,
    cleared: cleared || (same && s.cleared),
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
    allTime: Math.max(s.allTime, score),
  };
}

export const todayBest = (s: DailySave, day: number): number => (s.day === day ? s.best : 0);
/** A streak is still alive if the last finished day is today or yesterday. */
export const liveStreak = (s: DailySave, today: number): number => (s.day >= today - 1 ? s.streak : 0);

export let daily: DailySave = cleanDaily(load<Partial<DailySave>>('daily', {}));

/** Stores a finished attempt; returns true if it beat the day's best. */
export function offerDaily(day: number, score: number, cleared: boolean): boolean {
  const better = day >= daily.day && score > todayBest(daily, day);
  daily = finishDaily(daily, day, score, cleared);
  store('daily', daily);
  return better;
}
