import { t, tf } from '../i18n';
import type { Input } from '../core/input';
import type { Loop } from '../core/loop';
import type { Ui } from './ui';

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
  private latLast = 0;
  private latSum = 0;
  private latN = 0;

  toggle(): void {
    this.visible = !this.visible;
    this.el.style.display = this.visible ? 'block' : 'none';
  }

  sample(loop: Loop, ui: Ui, now: number, input: Input): void {
    // Input latency: keydown -> end of the first frame that ran a tick afterwards (EMA over ~20 inputs).
    if (input.downTs && loop.steps > 0) {
      if (this.visible) {
        this.latLast = performance.now() - input.downTs;
        this.latN = Math.min(this.latN + 1, 20);
        this.latSum += (this.latLast - this.latSum) / this.latN;
      }
      input.downTs = 0;
    }
    if (!this.visible) return;
    this.frames++;
    this.sumFrame += loop.frameMs;
    this.sumWork += loop.stepMs + loop.renderMs;
    if (loop.frameMs > this.maxFrame) this.maxFrame = loop.frameMs;
    if (now - this.lastUpdate < UPDATE_MS) return;

    const avg = this.sumFrame / this.frames;
    let text =
      `FPS        ${(1000 / avg).toFixed(0)}\n` +
      `Frame      ${avg.toFixed(2)} ms (max ${this.maxFrame.toFixed(1)})\n` +
      tf('debug.work', (this.sumWork / this.frames).toFixed(2)) + '\n' +
      `Eingabe    ${this.latLast.toFixed(1)} ms (Ø ${this.latSum.toFixed(1)}, n=${this.latN})
` +
      tf('debug.scene', ui.scene, loop.paused ? t('debug.paused') : '');
    const w = ui.world;
    if (w) {
      const b = w.enemyBullets;
      let en = 0;
      for (const e of w.enemies) if (e.active) en++;
      text +=
        `\nState      ${w.state}   Stage ${w.stageIndex + 1}  t=${w.stage ? w.stage.seconds.toFixed(1) : '-'} s\n` +
        `Bullets    ${b.count} / ${b.cap} (${((b.count / b.cap) * 100).toFixed(0)} %)\n` +
        tf('debug.enemies', en, w.enemies.length) + '\n' +
        tf('debug.items', w.items.count, w.items.cap, w.playerShots.count) + '\n' +
        `Emitter    ${w.stressLevel}  [+/-]\n` +
        tf('debug.hits', w.totalHits, w.totalGrazes, w.scoring.mult.toFixed(2)) + '\n' +
        `Tick       ${w.tick}`;
    }
    this.el.textContent = text;
    this.frames = this.sumFrame = this.maxFrame = this.sumWork = 0;
    this.lastUpdate = now;
  }
}
