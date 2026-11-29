import { Container } from 'pixi.js';
import { Ev, type EventQueue } from '../core/events';
import { t, type Key } from '../i18n';
import { CLOSE_KILL_R, FAR_KILL_R, TICK_HZ, W } from '../sim/tuning';
import type { World } from '../sim/world';
import { COL, Label } from './font';

export const Tag = { Graze: 0, Chain: 1, Close: 2 } as const;
const KEYS: readonly Key[] = ['hud.tag.graze', 'hud.tag.chain', 'hud.tag.close'];
const TINT = [COL.boneLight, COL.fireLight, COL.fire];
export const SHOW_MS = 900;
/** Quiet time per kind, and how often each kind shows per run: enough to learn it, not a second HUD. */
export const AGAIN_MS = 4000;
export const PER_RUN = 5;
/** Kills this close together are a chain; the label names the third one. */
const CHAIN_TICKS = TICK_HZ;
const CHAIN_KILLS = 3;
/** Distance up to which the close-range bonus is at least x1.5. */
const NEAR_R = (CLOSE_KILL_R + FAR_KILL_R) / 2;

/**
 * Short words that say why points just came in. One label per kind, drawn in the HUD layer,
 * so enemy bullets always stay above them.
 */
export class ScoreTags {
  readonly c = new Container();
  private readonly labels = KEYS.map(() => new Label(this.c));
  private readonly age = new Float32Array(KEYS.length);
  private readonly shown = new Uint8Array(KEYS.length);
  private on = false;
  private chain = 0;
  private lastKill = 0;

  constructor() {
    this.reset(false);
  }

  reset(on: boolean): void {
    this.on = on;
    this.chain = this.lastKill = 0;
    this.age.fill(AGAIN_MS);
    this.shown.fill(0);
    for (const l of this.labels) l.visible = false;
  }

  update(w: World, ev: EventQueue, dtMs: number): void {
    if (!this.on) return;
    for (let k = 0; k < this.labels.length; k++) {
      this.age[k] += dtMs;
      const l = this.labels[k];
      if (!l.visible) continue;
      l.visible = this.age[k] < SHOW_MS;
      l.alpha = Math.min(1, (SHOW_MS - this.age[k]) / 250);
    }
    // A point-blank kill has its own callout; two words for one kill would be noise.
    let blank = false;
    for (let i = 0; i < ev.count; i++) if (ev.type[i] === Ev.PointBlank) blank = true;
    for (let i = 0; i < ev.count; i++) {
      if (ev.type[i] === Ev.Graze) this.show(Tag.Graze, w.player.x, w.player.y - 18);
      if (ev.type[i] !== Ev.EnemyKilled) continue;
      const x = ev.x[i];
      const y = ev.y[i];
      this.chain = w.tick - this.lastKill <= CHAIN_TICKS ? this.chain + 1 : 1;
      this.lastKill = w.tick;
      // Just below the point popup, which starts above the wreck and rises.
      if (Math.hypot(x - w.player.x, y - w.player.y) <= NEAR_R) {
        if (!blank) this.show(Tag.Close, x, y + 2);
      }
      else if (this.chain >= CHAIN_KILLS) this.show(Tag.Chain, x, y + 2);
    }
  }

  private show(k: number, x: number, y: number): void {
    if (this.age[k] < AGAIN_MS || this.shown[k] >= PER_RUN) return;
    // Both kill words sit at the wreck: one at a time, or they print over each other.
    if (k !== Tag.Graze && (this.labels[Tag.Chain].visible || this.labels[Tag.Close].visible)) return;
    this.age[k] = 0;
    this.shown[k]++;
    const l = this.labels[k];
    l.set(t(KEYS[k]), TINT[k], 'center');
    l.position.set(Math.round(Math.max(24, Math.min(W - 24, x))), Math.round(Math.max(30, Math.min(188, y))));
    l.alpha = 1;
    l.visible = true;
  }
}
