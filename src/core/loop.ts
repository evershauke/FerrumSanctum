import { MAX_FRAME_MS, MAX_STEPS_PER_FRAME, TICK_MS } from '../sim/tuning';

/** Fixed-timestep loop: logic at 120 Hz, rendering once per display frame with interpolation alpha. */
export class Loop {
  paused = false;
  /** Debug stats of the most recent frame. */
  frameMs = 0;
  stepMs = 0;
  renderMs = 0;
  /** Sim ticks run in the most recent processed frame. */
  steps = 0;

  private acc = 0;
  private last = -1;
  private alpha = 0;
  private due = 0;
  private readonly hzMs: number;

  /** hz > 0 (debug): process only rAF frames matching that rate, to emulate slower monitors. */
  constructor(
    private readonly step: () => void,
    private readonly render: (alpha: number) => void,
    hz = 0,
  ) {
    this.hzMs = hz > 0 ? 1000 / hz : 0;
  }

  start(): void {
    requestAnimationFrame(this.frame);
  }

  private readonly frame = (now: number): void => {
    requestAnimationFrame(this.frame);
    if (this.hzMs) {
      if (now < this.due - 1) return; // 1 ms tolerance; schedule advances by fixed steps, so no drift
      this.due = this.due ? Math.max(this.due + this.hzMs, now - this.hzMs) : now + this.hzMs;
    }
    if (this.last < 0) this.last = now;
    this.frameMs = now - this.last;
    this.last = now;

    const t0 = performance.now();
    if (!this.paused) {
      this.acc += Math.min(this.frameMs, MAX_FRAME_MS);
      let steps = 0;
      this.steps = 0;
      while (this.acc >= TICK_MS && steps < MAX_STEPS_PER_FRAME) {
        this.step();
        this.acc -= TICK_MS;
        steps++;
      }
      this.steps = steps;
      if (steps === MAX_STEPS_PER_FRAME) this.acc = 0; // drop backlog instead of spiralling
      this.alpha = this.acc / TICK_MS;
    }
    const t1 = performance.now();
    this.render(this.alpha);
    this.stepMs = t1 - t0;
    this.renderMs = performance.now() - t1;
  };
}
