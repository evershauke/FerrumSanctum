import type { Loop } from '../core/loop';
import type { World } from '../sim/world';

const UPDATE_MS = 250;

/** F3 overlay. Text is rebuilt 4× per second only, so string allocation stays out of the hot path. */
export class DebugOverlay {
  visible = false;
  private readonly el = document.getElementById('debug')!;
  private frames = 0;
  private sumFrame = 0;
  private maxFrame = 0;
  private sumWork = 0;
  private lastUpdate = 0;

  toggle(): void {
    this.visible = !this.visible;
    this.el.style.display = this.visible ? 'block' : 'none';
  }

  sample(loop: Loop, w: World, now: number): void {
    if (!this.visible) return;
    this.frames++;
    this.sumFrame += loop.frameMs;
    this.sumWork += loop.stepMs + loop.renderMs;
    if (loop.frameMs > this.maxFrame) this.maxFrame = loop.frameMs;
    if (now - this.lastUpdate < UPDATE_MS) return;

    const avg = this.sumFrame / this.frames;
    const b = w.enemyBullets;
    this.el.textContent =
      `FPS        ${(1000 / avg).toFixed(0)}\n` +
      `Frame      ${avg.toFixed(2)} ms (max ${this.maxFrame.toFixed(1)})\n` +
      `Arbeit     ${(this.sumWork / this.frames).toFixed(2)} ms (Sim+Render)\n` +
      `Bullets    ${b.count} / ${b.cap} (${((b.count / b.cap) * 100).toFixed(0)} %)\n` +
      `Emitter    ${w.stressLevel}  [+/-]\n` +
      `Treffer    ${w.totalHits}   Grazes ${w.totalGrazes}\n` +
      `Tick       ${w.tick}`;
    this.frames = this.sumFrame = this.maxFrame = this.sumWork = 0;
    this.lastUpdate = now;
  }
}
