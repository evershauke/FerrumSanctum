import type { World } from '../sim/world';

/** Bullets on screen up to which a moment still counts as quiet. */
const QUIET_BULLETS = 6;
const QUIET_MS = 1000;
/** A wreck line is only worth saying while the wreck is on screen. */
const WRECK_TTL_MS = 10_000;

/** When the Iron Choir speaks outside the timeline. Reads the world, never changes it. */
export class ChoirVoice {
  private quiet = 0;
  private wreckCls = -1;
  private wreckTtl = 0;
  private readonly used = new Set<string>();

  reset(): void {
    this.quiet = this.wreckTtl = 0;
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
    return '';
  }

  private use(id: string): string {
    this.used.add(id);
    this.quiet = 0;
    return id;
  }
}
