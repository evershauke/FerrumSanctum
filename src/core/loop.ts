import { MAX_FRAME_MS, MAX_STEPS_PER_FRAME, TICK_MS } from '../sim/tuning';

/** Fixed-timestep loop: logic at 120 Hz, rendering once per display frame with interpolation alpha. */
export class Loop {
  paused = false;
  /** Debug stats of the most recent frame. */
  frameMs = 0;
  stepMs = 0;
  renderMs = 0;

  private acc = 0;
  private last = -1;
  private alpha = 0;

  constructor(
    private readonly step: () => void,
    private readonly render: (alpha: number) => void,
  ) {}

  start(): void {
    requestAnimationFrame(this.frame);
  }

  private readonly frame = (now: number): void => {
    requestAnimationFrame(this.frame);
    if (this.last < 0) this.last = now;
    this.frameMs = now - this.last;
    this.last = now;

    const t0 = performance.now();
    if (!this.paused) {
      this.acc += Math.min(this.frameMs, MAX_FRAME_MS);
      let steps = 0;
      while (this.acc >= TICK_MS && steps < MAX_STEPS_PER_FRAME) {
        this.step();
        this.acc -= TICK_MS;
        steps++;
      }
      if (steps === MAX_STEPS_PER_FRAME) this.acc = 0; // drop backlog instead of spiralling
      this.alpha = this.acc / TICK_MS;
    }
    const t1 = performance.now();
    this.render(this.alpha);
    this.stepMs = t1 - t0;
    this.renderMs = performance.now() - t1;
  };
}
