import { Ev } from '../core/events';
import type { Enemy } from './enemies';
import {
  BOMB_MULT_FACTOR, CLOSE_KILL_R, DT, EXTRA_LIFE_SCORES, FAR_KILL_R, GRAZE_SCORE, ITEM_SCORE, MULT_DECAY_PER_S,
  MULT_GRAZE, MULT_IDLE_TICKS, MULT_KILL, MULT_MAX, MULT_POPCORN,
} from './tuning';
import type { World } from './world';

/** One multiplier ×1..×8 (docs/architecture.md 1.2) plus run statistics for the results screen. */
export class Scoring {
  score = 0;
  mult = 1;
  maxMult = 1;
  idleTicks = 0;
  grazes = 0;
  kills = 0;
  items = 0;
  nextLife = 0;
  // Per stage, reset by World.startStage
  stageMisses = 0;
  stageBombs = 0;
  stageGrazes = 0;
  stageStartScore = 0;

  private bump(d: number): void {
    this.mult = Math.min(MULT_MAX, this.mult + d);
    if (this.mult > this.maxMult) this.maxMult = this.mult;
    this.idleTicks = 0;
  }

  add(w: World, points: number): void {
    this.score += Math.round(points);
    while (this.nextLife < EXTRA_LIFE_SCORES.length && this.score >= EXTRA_LIFE_SCORES[this.nextLife]) {
      this.nextLife++;
      w.player.lives++;
      w.events.push(Ev.ExtraLife, w.player.x, w.player.y);
    }
  }

  /** Points that ignore the multiplier, with a popup. */
  addFlat(w: World, points: number, x: number, y: number): void {
    this.add(w, points);
    w.events.push(Ev.Score, x, y, points);
  }

  onKill(w: World, e: Enemy): void {
    const dx = e.x - w.player.x;
    const dy = e.y - w.player.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    // Close-range bonus: ×2 below CLOSE_KILL_R, fading to ×1 at FAR_KILL_R.
    const close = 1 + Math.max(0, Math.min(1, (FAR_KILL_R - d) / (FAR_KILL_R - CLOSE_KILL_R)));
    const pts = Math.round((e.def.score * close * this.mult) / 10) * 10;
    this.add(w, pts);
    this.kills++;
    this.bump(e.def.popcorn ? MULT_POPCORN : MULT_KILL);
    w.events.push(Ev.Score, e.x, e.y, pts);
  }

  onGraze(w: World, n: number): void {
    this.grazes += n;
    this.stageGrazes += n;
    this.add(w, GRAZE_SCORE * n * this.mult);
    this.bump(MULT_GRAZE * n);
  }

  onItem(w: World, value: number): number {
    const pts = Math.round(ITEM_SCORE * value * this.mult);
    this.items++;
    this.add(w, pts);
    return pts;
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
