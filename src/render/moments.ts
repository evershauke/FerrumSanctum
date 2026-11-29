import { Container, Sprite, Texture } from 'pixi.js';
import type { MomentDef } from '../sim/defs';
import { HAZARD_LIVE, HAZARD_OFF, hazardAt, hazardRect } from '../sim/moments';
import { H, TICK_HZ, W } from '../sim/tuning';
import type { World } from '../sim/world';
import { MOMENTS } from '../data/moments';
import { num, PAL as P } from './palette';
import { type G, glow, rect, rnd } from './pixels';

// Stage moments: a huge backdrop that announces the event, a blinking mark where it will strike, and the lethal
// parts themselves. Everything is drawn to canvases once; no yellow/orange on anything that hurts except the
// molten edge of solid structures (they are walls, not bullets).

const canvas = (w: number, h: number, draw: (g: G) => void): Texture => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = Texture.from(c);
  t.source.scaleMode = 'nearest';
  return t;
};

/** Foundry girder, 24 px wide; the bottom end faces the lane. Drawn for any height up to its own. */
const girder = (): Texture => canvas(24, H + 16, (g) => {
  const r = rnd(7);
  const h = H + 16;
  rect(g, 0, 0, 24, h, P.rustDark);
  rect(g, 0, 0, 2, h, P.rust);
  rect(g, 22, 0, 2, h, P.void);
  for (let y = h - 14; y > -12; y -= 12) {
    // Cross bracing and rivets.
    for (let i = 0; i < 12; i++) {
      rect(g, 4 + i, y + i, 2, 1, P.night);
      rect(g, 18 - i, y + i, 2, 1, P.night);
    }
    rect(g, 2, y, 20, 2, P.bronzeDark);
    rect(g, 3, y, 1, 1, P.bone);
    rect(g, 20, y, 1, 1, P.bone);
    if (r() < 0.3) rect(g, 9, y + 5, 5, 3, P.rustLight);
  }
  // Molten lip: the edge that must not be touched reads brightest.
  rect(g, 0, h - 7, 24, 7, P.void);
  rect(g, 0, h - 5, 24, 4, P.rustLight);
  rect(g, 0, h - 2, 24, 2, P.boneLight);
});

/** The foundry itself: a city-sized block of furnaces and chimneys that tips across the sky. */
const foundryBackdrop = (): Texture => canvas(240, 260, (g) => {
  const r = rnd(19);
  rect(g, 30, 110, 180, 150, P.night);
  rect(g, 30, 110, 180, 3, P.rustDark);
  for (let x = 40; x < 200; x += 32) {
    const h = 50 + r() * 55;
    rect(g, x, 112 - h, 16, h, P.night);
    rect(g, x - 2, 112 - h, 20, 4, P.rustDark);
    rect(g, x, 112 - h, 1, h, P.smoke);
    glow(g, x + 8, 106 - h, 18, P.rust, 0.7);
  }
  for (let y = 126; y < 250; y += 22) {
    for (let x = 42; x < 196; x += 20) {
      if (r() < 0.6) {
        glow(g, x + 4, y + 5, 9, P.ember, 0.35);
        rect(g, x, y, 9, 11, P.bronzeDark);
        rect(g, x + 2, y + 2, 5, 9, P.rustLight);
      }
    }
    rect(g, 30, y + 15, 180, 2, P.smoke);
  }
});

interface Look {
  part: Texture | null;
  back: Texture;
}

/** Lethal parts on screen at once (a corridor is at most this many columns × 2). */
const PART_CAP = 64;

export class MomentLayer {
  readonly container = new Container();
  private readonly back = new Sprite();
  private readonly parts: Sprite[] = [];
  private readonly marks: Sprite[] = [];
  private readonly looks: Record<MomentDef['look'], Look>;
  private shown: MomentDef | null = null;

  constructor() {
    const empty: Look = { part: null, back: Texture.EMPTY };
    this.looks = { foundry: { part: girder(), back: foundryBackdrop() }, broadside: empty, tunnel: empty, vigil: empty };
    this.back.anchor.set(0.5, 1);
    this.container.addChild(this.back);
    for (let i = 0; i < PART_CAP; i++) {
      const s = new Sprite(Texture.WHITE);
      s.visible = false;
      this.parts.push(s);
      this.container.addChild(s);
    }
    // Four 1 px edges per marked area.
    for (let i = 0; i < PART_CAP * 4; i++) {
      const s = new Sprite(Texture.WHITE);
      s.tint = num(P.pinkCore);
      s.visible = false;
      this.marks.push(s);
      this.container.addChild(s);
    }
  }

  sync(w: World, a: number, time: number): void {
    const m = w.moment && MOMENTS[w.moment.id];
    this.container.visible = !!m;
    if (!m) {
      this.shown = null;
      return;
    }
    const look = this.looks[m.look];
    if (this.shown !== m) {
      this.shown = m;
      this.back.texture = look.back;
    }
    const s = Math.max(0, w.momentTick - 1 + a) / TICK_HZ;
    this.syncBackdrop(m, s);
    let n = 0;
    let k = 0;
    for (let i = 0; i < m.parts.length; i++) {
      const p = m.parts[i];
      const state = hazardAt(p, s);
      if (state === HAZARD_OFF) continue;
      const r = hazardRect;
      if (state === HAZARD_LIVE) {
        if (r.x > W || r.x + r.w < 0 || n >= PART_CAP || !look.part) continue;
        const sp = this.parts[n++];
        sp.visible = true;
        sp.texture = look.part;
        // Solid structure from the top or bottom edge: the texture keeps its size, its lip sits on the inner edge.
        const top = r.y <= 0;
        sp.anchor.set(0, 1);
        sp.scale.set(1, top ? 1 : -1);
        sp.position.set(r.x, top ? r.y + r.h : r.y);
      } else if (k < PART_CAP * 4) {
        // Warning: blinking outline of where it will be, clamped to the screen; faster just before it strikes.
        const charge = Math.min(1, (s - p.at) / p.warn);
        const x0 = Math.min(W - 8, Math.max(0, r.x));
        const x1 = Math.max(x0 + 8, Math.min(W, r.x + r.w));
        const y0 = Math.max(0, r.y);
        const y1 = Math.min(H, r.y + r.h);
        const on = (time * (4 + 10 * charge)) % 1 < 0.65;
        const alpha = on ? 0.55 + 0.4 * charge : 0.2;
        this.edge(k++, x0, y0, x1 - x0, 1, alpha);
        this.edge(k++, x0, y1 - 1, x1 - x0, 1, alpha);
        this.edge(k++, x0, y0, 1, y1 - y0, alpha);
        this.edge(k++, x1 - 1, y0, 1, y1 - y0, alpha);
      }
    }
    for (let i = n; i < PART_CAP; i++) this.parts[i].visible = false;
    for (let i = k; i < this.marks.length; i++) this.marks[i].visible = false;
  }

  private edge(i: number, x: number, y: number, w: number, h: number, alpha: number): void {
    const s = this.marks[i];
    s.visible = true;
    s.position.set(x, y);
    s.width = w;
    s.height = h;
    s.alpha = alpha;
  }

  private syncBackdrop(m: MomentDef, s: number): void {
    const b = this.back;
    // Fades in with the warning and out at the end.
    b.alpha = Math.max(0, Math.min(1, s / 1.2, (m.length - s) / 1.5));
    if (m.look === 'foundry') {
      // Upright at the right edge, then it topples towards the player while drifting left.
      const fall = Math.min(1, Math.max(0, (s - 0.8) / (m.length - 4)));
      b.position.set(330 - 130 * fall, 250);
      b.rotation = -1.35 * fall * fall;
    }
  }
}
