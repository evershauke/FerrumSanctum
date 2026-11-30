import { Container, Sprite } from 'pixi.js';
import type { Atlas } from '../render/atlas';
import { COL, rect } from './font';

/** Flight to the next stage: the ship arrives, hangs for a moment, then burns away to the right. */
export const TRANSIT_MS = 3400;
const ARRIVE_MS = 1100;
const BOOST_MS = 2300;
const HOLD_X = 150;
const LINES = 28;

/** Ship x on screen at `ms`: eases in from the left, creeps forward, then accelerates off the right edge. */
export function transitX(ms: number): number {
  if (ms < ARRIVE_MS) {
    const k = 1 - ms / ARRIVE_MS;
    return HOLD_X - (HOLD_X + 60) * k * k * k;
  }
  const creep = HOLD_X + (Math.min(ms, BOOST_MS) - ARRIVE_MS) * 0.012;
  const b = Math.max(0, ms - BOOST_MS) / (TRANSIT_MS - BOOST_MS);
  return creep + 300 * b * b * b;
}

/** The animation between two stages. The UI draws the stage name; the renderer crossfades the background. */
export class TransitView {
  readonly root = new Container();
  private readonly lines: Sprite[] = [];
  private readonly flame: Sprite;
  private readonly ship: Sprite;
  private frame = 0;
  t = 0;

  constructor(private readonly atlas: Atlas) {
    for (let i = 0; i < LINES; i++) this.lines.push(rect(this.root, i % 3 ? COL.boneDark : COL.boneLight));
    this.flame = this.root.addChild(new Sprite(atlas.glow));
    this.flame.anchor.set(0.5);
    this.flame.blendMode = 'add';
    this.flame.tint = COL.fire;
    this.ship = this.root.addChild(new Sprite());
    this.ship.anchor.set(0.5);
    this.ship.scale.set(2);
    this.root.visible = false;
  }

  /** `look` = ship class * 4 + upgrade stage, so the new fittings are on show. */
  show(look: number): void {
    this.frame = look;
    this.ship.texture = this.atlas.ship[look][1];
    this.t = 0;
    this.root.visible = true;
    this.update(0);
  }

  update(dtMs: number): void {
    const ms = (this.t += dtMs);
    const boost = Math.min(1, Math.max(0, ms - BOOST_MS) / 400);
    for (let i = 0; i < LINES; i++) {
      const l = this.lines[i];
      const speed = 90 + ((i * 53) % 170);
      const travelled = (speed * (ms + Math.max(0, ms - BOOST_MS) * 3)) / 1000;
      const len = 3 + speed * (0.03 + 0.25 * boost);
      l.position.set(Math.round(460 - ((i * 137 + travelled) % 520)), 14 + ((i * 71) % 150));
      l.width = len;
      l.height = 1;
      l.alpha = 0.25 + 0.45 * boost;
    }
    const x = transitX(ms);
    const y = 92 + Math.sin(ms / 320) * 3 * (1 - boost);
    this.ship.position.set(x, y);
    this.ship.texture = this.atlas.ship[this.frame][1];
    const flicker = 1 + 0.15 * Math.sin(ms / 23) + 0.1 * Math.sin(ms / 11);
    this.flame.position.set(x - this.ship.width / 2 - 2 - boost * 18, y);
    this.flame.scale.set((0.7 + boost * 2.8) * flicker, (0.35 + boost * 0.25) * flicker);
  }
}
