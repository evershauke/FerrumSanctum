import { Ev } from '../core/events';
import type { Enemy } from './enemies';
import {
  BOMB_MULT_FACTOR, CLOSE_KILL_R, DT, EXTRA_LIFE_SCORES, FAR_KILL_R, GRAZE_CHARGE_FULL, GRAZE_SCORE, ITEM_SCORE, MULT_DECAY_PER_S,
  MULT_GRAZE, MULT_IDLE_TICKS, MULT_KILL, MULT_MAX, MULT_POPCORN, POINT_BLANK_FACTOR, POINT_BLANK_GAP, RANK_BOMB_PTS, RANK_GRAZES, RANK_MISS_PTS, RANK_MULT, RANKS, VOW_BONUS,
} from './tuning';
import type { World } from './world';

/** Stage rank S…D from the stage statistics. */
export function stageRank(misses: number, bombs: number, maxMult: number, grazes: number): string {
  let pts = RANK_MISS_PTS[Math.min(misses, RANK_MISS_PTS.length - 1)] + RANK_BOMB_PTS[Math.min(bombs, RANK_BOMB_PTS.length - 1)];
  for (const m of RANK_MULT) if (maxMult >= m) pts++;
  for (const g of RANK_GRAZES) if (grazes >= g) pts++;
  return RANKS[Math.min(RANKS.length - 1, pts)];
}

export const vowFactor = (vows: number): number => VOW_BONUS.reduce((f, b, i) => (vows & (1 << i) ? f + b : f), 1);

/** Close-range bonus by kill distance: ×2 below CLOSE_KILL_R, fading to ×1 at FAR_KILL_R. */
export const closeFactor = (d: number): number => 1 + Math.max(0, Math.min(1, (FAR_KILL_R - d) / (FAR_KILL_R - CLOSE_KILL_R)));

/** One multiplier ×1..×8 (docs/architecture.md 1.2) plus run statistics for the results screen. */
export class Scoring {
  score = 0;
  /** Score factor of the run's vows. */
  factor = 1;
  mult = 1;
  maxMult = 1;
  idleTicks = 0;
  grazes = 0;
  kills = 0;
  /** Grazes collected toward the next penance pulse, 0..GRAZE_CHARGE_FULL. */
  charge = 0;
  items = 0;
  nextLife = 0;
  // Per stage, reset by World.startStage
  stageMisses = 0;
  stageBombs = 0;
  /** Bosses that outlasted their last phase in this stage. */
  stageEscapes = 0;
  stageGrazes = 0;
  stageMaxMult = 1;
  stageStartScore = 0;

  private bump(d: number): void {
    this.mult = Math.min(MULT_MAX, this.mult + d);
    if (this.mult > this.maxMult) this.maxMult = this.mult;
    if (this.mult > this.stageMaxMult) this.stageMaxMult = this.mult;
    this.idleTicks = 0;
  }

  /** Returns the points actually booked (with the vow factor), so popups show what was counted. */
  add(w: World, points: number): number {
    const got = Math.round(points * this.factor);
    this.score += got;
    while (this.nextLife < EXTRA_LIFE_SCORES.length && this.score >= EXTRA_LIFE_SCORES[this.nextLife]) {
      this.nextLife++;
      w.player.lives++;
      w.events.push(Ev.ExtraLife, w.player.x, w.player.y);
    }
    return got;
  }

  /** Points that ignore the multiplier, with a popup. */
  addFlat(w: World, points: number, x: number, y: number): void {
    w.events.push(Ev.Score, x, y, this.add(w, points));
  }

  onKill(w: World, e: Enemy): void {
    const dx = e.x - w.player.x;
    const dy = e.y - w.player.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    // Close-range bonus: ×2 below CLOSE_KILL_R, fading to ×1 at FAR_KILL_R; at point blank a flat ×3.
    const blank = d - e.def.radius <= POINT_BLANK_GAP;
    const close = blank ? POINT_BLANK_FACTOR : closeFactor(d);
    const pts = Math.round((e.def.score * close * this.mult) / 10) * 10;
    const got = this.add(w, pts);
    this.kills++;
    this.bump(e.def.popcorn ? MULT_POPCORN : MULT_KILL);
    w.events.push(Ev.Score, e.x, e.y, got);
    if (blank) w.events.push(Ev.PointBlank, e.x, e.y, got);
  }

  onGraze(w: World, n: number): void {
    this.grazes += n;
    this.stageGrazes += n;
    this.charge = Math.min(GRAZE_CHARGE_FULL, this.charge + n);
    this.add(w, GRAZE_SCORE * n * this.mult);
    this.bump(MULT_GRAZE * n);
  }

  onItem(w: World, value: number): number {
    const pts = Math.round(ITEM_SCORE * value * this.mult);
    this.items++;
    return this.add(w, pts);
  }

  onHit(): void {
    this.mult = Math.max(1, this.mult / 2);
    this.stageMisses++;
  }

  onBomb(): void {
    this.mult = Math.max(1, this.mult * BOMB_MULT_FACTOR);
    this.stageBombs++;
  }

  update(): void {
    if (++this.idleTicks > MULT_IDLE_TICKS) this.mult = Math.max(1, this.mult - MULT_DECAY_PER_S * DT);
  }
}
