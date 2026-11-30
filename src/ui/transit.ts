import { Container, Sprite } from 'pixi.js';
import type { Atlas } from '../render/atlas';
import { COL, rect } from './font';

/** Flight to the next stage: arrive, new fittings latch on, afterburner, the next stage's silhouette looms. */
export const TRANSIT_MS = 4800;
const ARRIVE_MS = 1100;
export const LATCH_MS = 1900;
export const BOOST_MS = 3200;
/** The background switches to the next stage here, the ship is nearly gone. */
export const SWAP_MS = 3900;
/** Dark shape of the destination by target stage index. */
const SILHOUETTE = ['', '', 'battlecruiser', 'core', 'pontifex'];
const SPARKS = 24;
const TRAIL = 16;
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
  private readonly core: Sprite;
  private readonly sil: Sprite;
  private readonly flash: Sprite;
  private readonly sparks: Sprite[] = [];
  private readonly trail: Sprite[] = [];
  private frame = 0;
  private prev = -1;
  private silId = '';
  t = 0;
  /** Photosensitive setting: no full-screen flashes. */
  calm = false;

  constructor(private readonly atlas: Atlas) {
    for (let i = 0; i < LINES; i++) this.lines.push(rect(this.root, i % 3 ? COL.boneDark : COL.boneLight));
    this.sil = this.root.addChild(new Sprite());
    this.sil.anchor.set(0.5);
    this.sil.tint = 0x0c0814;
    this.sil.scale.set(3.5);
    this.core = this.root.addChild(new Sprite(atlas.glow));
    this.core.anchor.set(0.5);
    this.core.blendMode = 'add';
    this.core.tint = COL.boneLight;
    for (let i = 0; i < TRAIL; i++) this.trail.push(rect(this.root, i % 2 ? COL.fire : COL.boneLight));
    this.flame = this.root.addChild(new Sprite(atlas.glow));
    this.flame.anchor.set(0.5);
    this.flame.blendMode = 'add';
    this.flame.tint = COL.fire;
    this.ship = this.root.addChild(new Sprite());
    this.ship.anchor.set(0.5);
    this.ship.scale.set(2);
    for (let i = 0; i < SPARKS; i++) this.sparks.push(rect(this.root, i % 2 ? COL.boneLight : COL.fire));
    this.flash = rect(this.root, 0xffffff, 0, 0, 384, 216, 0);
    this.root.visible = false;
  }

  /** `look` = ship class * 4 + upgrade stage; `lv` that stage (0 = no new fittings); `target` = index of the stage ahead. */
  show(look: number, lv: number, target: number): void {
    this.frame = look;
    this.prev = lv > 0 ? look - 1 : -1;
    this.silId = SILHOUETTE[target] ?? '';
    if (this.silId) this.sil.texture = this.atlas.enemy(this.silId).tex;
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
    // Old fittings until the latch, then a flash and sparks, and the new look.
    const la = ms - LATCH_MS;
    this.ship.texture = this.atlas.ship[this.prev >= 0 && la < 0 ? this.prev : this.frame][1];
    const burst = this.prev >= 0 && la >= 0 && la < 500 ? la : -1;
    for (let i = 0; i < SPARKS; i++) {
      const sp = this.sparks[i];
      sp.alpha = burst < 0 ? 0 : 1 - burst / 500;
      const ang = i * 2.4, v = 30 + ((i * 37) % 70);
      sp.position.set(x + Math.cos(ang) * v * burst / 1000 * 1.6, y + Math.sin(ang) * v * burst / 1000);
    }
    const bt = Math.max(0, ms - BOOST_MS);
    let fl = burst >= 0 ? 0.55 * (1 - burst / 220) : 0;
    if (bt < 260) fl = Math.max(fl, 0.4 * (1 - bt / 260));
    this.flash.alpha = this.calm ? 0 : Math.max(0, fl);
    // Afterburner: a hot core, a long flame and sparks streaming back.
    const flicker = 1 + 0.15 * Math.sin(ms / 23) + 0.1 * Math.sin(ms / 11);
    const fx = x - this.ship.width / 2 - 2 - boost * 26;
    this.flame.position.set(fx, y);
    this.flame.scale.set((0.7 + boost * 4.6) * flicker, (0.35 + boost * 0.35) * flicker);
    this.core.position.set(fx + 4, y);
    this.core.scale.set((0.25 + boost * 1.6) * flicker, (0.15 + boost * 0.15) * flicker);
    for (let i = 0; i < TRAIL; i++) {
      const tr = this.trail[i];
      const age = (ms / 260 + i / TRAIL) % 1;
      tr.alpha = boost * (1 - age);
      tr.position.set(x - this.ship.width / 2 - age * (50 + (i % 4) * 25), y - 5 + ((i * 7) % 11));
      tr.width = 2 + boost * 3;
    }
    // The destination looms from the right once the background has changed.
    const sw = Math.min(1, Math.max(0, ms - SWAP_MS) / (TRANSIT_MS - SWAP_MS));
    this.sil.alpha = this.silId ? 0.9 * sw : 0;
    this.sil.position.set(330 - sw * 40, 96);
  }
}
