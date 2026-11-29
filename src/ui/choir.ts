import { Ev } from '../core/events';
import type { World } from '../sim/world';

/** Bullets on screen up to which a moment still counts as quiet. */
const QUIET_BULLETS = 6;
const QUIET_MS = 1000;
/** A wreck line is only worth saying while the wreck is on screen. */
const WRECK_TTL_MS = 10_000;
/** Praise for a flawless phase goes stale, too. */
const CLEAN_TTL_MS = 15_000;
/** Least time between two remarks on the player's style (a wreck line starts it too, but does not wait for it). */
export const CHOIR_COOLDOWN_MS = 75_000;
export const CHOIR_GRAZES = 60; // in one stage
export const CHOIR_BOMBS = 3; // in one stage
export const CHOIR_CONTINUES = 2; // in the run

/** When the Iron Choir speaks outside the timeline. Reads the world, never changes it. */
export class ChoirVoice {
  private quiet = 0;
  private wreckCls = -1;
  private wreckTtl = 0;
  private cleanTtl = 0;
  private cooldown = 0;
  private readonly used = new Set<string>();

  reset(): void {
    this.quiet = this.wreckTtl = this.cleanTtl = this.cooldown = 0;
    this.wreckCls = -1;
    this.used.clear();
  }

  /** A wreck of class `cls` just drifted in. */
  wreck(cls: number): void {
    this.wreckCls = cls;
    this.wreckTtl = WRECK_TTL_MS;
  }

  /**
   * Per frame while playing; `free` = the radio box may be used and no other line is due soon.
   * Returns the dialogue slot to say now, or ''. A returned slot counts as spoken for this run.
   */
  next(dtMs: number, w: World, free: boolean): string {
    this.wreckTtl -= dtMs;
    this.cleanTtl -= dtMs;
    this.cooldown -= dtMs;
    const ev = w.events;
    for (let i = 0; i < ev.count; i++) if (ev.type[i] === Ev.PhaseClean) this.cleanTtl = CLEAN_TTL_MS;
    let calm = free && w.state === 'play' && w.enemyBullets.count <= QUIET_BULLETS;
    for (let i = 0; calm && i < w.beams.length; i++) calm = !w.beams[i].active;
    this.quiet = calm ? this.quiet + dtMs : 0;
    // The iron is silent in stage 1 (docs/story.md).
    if (w.stageIndex < 1 || this.quiet < QUIET_MS) return '';
    if (this.wreckTtl > 0 && this.wreckCls >= 0) {
      const id = 'choir.wreck' + this.wreckCls;
      this.wreckCls = -1;
      if (!this.used.has(id)) return this.use(id);
    }
    if (this.cooldown > 0) return '';
    const s = w.scoring;
    if (this.cleanTtl > 0 && !this.used.has('choir.clean')) return this.use('choir.clean');
    // Everything else waits until no boss is on screen.
    if (w.boss) return '';
    if (w.continues >= CHOIR_CONTINUES && !this.used.has('choir.continue')) return this.use('choir.continue');
    if (s.stageBombs >= CHOIR_BOMBS && !this.used.has('choir.bomb')) return this.use('choir.bomb');
    if (s.stageGrazes >= CHOIR_GRAZES && !this.used.has('choir.graze')) return this.use('choir.graze');
    return '';
  }

  private use(id: string): string {
    this.used.add(id);
    this.quiet = 0;
    this.cooldown = CHOIR_COOLDOWN_MS;
    return id;
  }
}
