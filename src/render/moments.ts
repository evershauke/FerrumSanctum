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

const PINK = num(P.pink);
const VIOLET = num(P.violet);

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

/** A column of the fortress throat: dressed stone with a pale lip on the inner edge. */
const rampart = (): Texture => canvas(24, H + 16, (g) => {
  const r = rnd(31);
  const h = H + 16;
  rect(g, 0, 0, 24, h, P.dusk);
  for (let y = h - 6, row = 0; y > -10; y -= 10, row++) {
    rect(g, 0, y, 24, 1, P.void);
    rect(g, row % 2 ? 7 : 16, y - 9, 1, 9, P.void);
    rect(g, 1, y + 1, 22, 1, P.smoke);
    if (r() < 0.25) rect(g, 3 + ((r() * 14) | 0), y - 6, 4, 3, P.greenDark);
  }
  rect(g, 0, 0, 1, h, P.smoke);
  rect(g, 23, 0, 1, h, P.void);
  // Iron teeth and the pale lip.
  for (let x = 2; x < 22; x += 5) rect(g, x, h - 12, 2, 8, P.boneDark);
  rect(g, 0, h - 5, 24, 5, P.void);
  rect(g, 0, h - 4, 24, 3, P.boneDark);
  rect(g, 0, h - 2, 24, 2, P.boneLight);
});

/** Looking into the fortress: ring after ring of gate arches. */
const throatBackdrop = (): Texture => canvas(300, 300, (g) => {
  for (let i = 0; i < 6; i++) {
    const rad = 146 - i * 23;
    g.beginPath();
    g.arc(150, 150, rad, 0, Math.PI * 2);
    g.lineWidth = 11 - i;
    g.strokeStyle = i % 2 ? P.smoke : P.dusk;
    g.stroke();
    for (let k = 0; k < 16; k++) {
      const t = (k / 16) * Math.PI * 2 + i * 0.2;
      rect(g, 150 + Math.cos(t) * rad - 2, 150 + Math.sin(t) * rad - 2, 4, 4, P.boneDark, 0.7);
    }
  }
  glow(g, 150, 150, 40, P.rust, 0.8);
});

/** The flagship's flank at the right edge: six gun decks, one per lane. */
const flagshipBackdrop = (): Texture => canvas(130, H, (g) => {
  const r = rnd(53);
  rect(g, 40, 0, 90, H, P.night);
  for (let y = 0; y < H; y += 36) {
    rect(g, 22, y + 8, 22, 20, P.night);
    rect(g, 22, y + 8, 22, 1, P.smoke);
    rect(g, 4, y + 14, 20, 8, P.dusk);
    rect(g, 4, y + 14, 20, 1, P.boneDark);
    rect(g, 40, y, 90, 2, P.smoke);
    for (let x = 52; x < 126; x += 7) if (r() < 0.45) rect(g, x, y + 8 + ((r() * 3) | 0) * 7, 2, 3, P.bronzeDark);
  }
  rect(g, 40, 0, 2, H, P.bronzeDark);
});

/** A salvo: dark rim, coloured body, bright core (the same reading as a boss lance). */
const salvoBeam = (): Texture => canvas(W + 16, 36, (g) => {
  const r = rnd(61);
  const w = W + 16;
  rect(g, 0, 0, w, 36, P.pinkRim, 0.75);
  rect(g, 0, 0, w, 2, P.void);
  rect(g, 0, 34, w, 2, P.void);
  rect(g, 0, 2, w, 1, P.pinkCore);
  rect(g, 0, 33, w, 1, P.pinkCore);
  rect(g, 0, 12, w, 12, P.pink, 0.8);
  rect(g, 0, 16, w, 4, P.pinkCore);
  for (let i = 0; i < 90; i++) rect(g, (r() * w) | 0, 4 + ((r() * 28) | 0), 6 + ((r() * 18) | 0), 1, P.pinkCore, 0.55);
});

/** One cell under the Vigil's gaze: violet fire with a watching sigil. */
const gazeCell = (): Texture => canvas(128, 108, (g) => {
  const r = rnd(67);
  rect(g, 0, 0, 128, 108, P.violetRim, 0.8);
  glow(g, 64, 54, 56, P.violet, 0.75);
  for (let i = 0; i < 60; i++) rect(g, (r() * 126) | 0, (r() * 96) | 0, 1, 4 + ((r() * 10) | 0), P.violetCore, 0.45);
  for (let i = -26; i <= 26; i++) {
    const h = Math.round(12 * Math.cos((i / 26) * (Math.PI / 2)));
    rect(g, 64 + i, 54 - h, 1, 2, P.violetCore);
    rect(g, 64 + i, 54 + h, 1, 2, P.violetCore);
  }
  rect(g, 61, 49, 7, 11, P.violetCore);
  rect(g, 0, 0, 128, 2, P.violetCore);
  rect(g, 0, 106, 128, 2, P.violetCore);
  rect(g, 0, 0, 2, 108, P.violetCore);
  rect(g, 126, 0, 2, 108, P.violetCore);
});

const EYE_W = 150;
const EYE_H = 72;

/** One of the Vigil's eyes (without the iris). */
const eyeBall = (): Texture => canvas(EYE_W, EYE_H, (g) => {
  const half = EYE_W / 2;
  for (let x = 0; x < EYE_W; x++) {
    const k = Math.cos(((x - half) / half) * (Math.PI / 2));
    const h = Math.round((EYE_H / 2 - 5) * k);
    rect(g, x, EYE_H / 2 - h - 4, 1, h * 2 + 8, P.bronzeDark, 0.9);
    rect(g, x, EYE_H / 2 - h, 1, h * 2 + 1, P.smoke);
    rect(g, x, EYE_H / 2 - Math.round(h * 0.7), 1, Math.round(h * 1.4) + 1, P.boneDark, 0.55);
  }
});

const iris = (): Texture => canvas(44, 44, (g) => {
  glow(g, 22, 22, 22, P.violet, 1);
  g.beginPath();
  g.arc(22, 22, 14, 0, Math.PI * 2);
  g.fillStyle = P.violetRim;
  g.fill();
  rect(g, 20, 11, 4, 22, P.violetCore, 0.9);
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
  private readonly fills: Sprite[] = [];
  private readonly eyes: Sprite[] = [];
  private readonly pupils: Sprite[] = [];
  private readonly looks: Record<MomentDef['look'], Look>;
  private shown: MomentDef | null = null;

  constructor() {
    this.looks = {
      foundry: { part: girder(), back: foundryBackdrop() },
      broadside: { part: salvoBeam(), back: flagshipBackdrop() },
      tunnel: { part: rampart(), back: throatBackdrop() },
      vigil: { part: gazeCell(), back: Texture.EMPTY },
    };
    this.container.addChild(this.back);
    const ball = eyeBall();
    const eye = iris();
    for (let i = 0; i < 2; i++) {
      const lid = new Sprite(ball);
      const pupil = new Sprite(eye);
      lid.anchor.set(0.5);
      pupil.anchor.set(0.5);
      this.eyes.push(lid);
      this.pupils.push(pupil);
      this.container.addChild(lid, pupil);
    }
    // Faint fill of marked strike areas, so the free spot is the one that stays dark.
    for (let i = 0; i < PART_CAP; i++) {
      const s = new Sprite(Texture.WHITE);
      s.tint = num(P.pink);
      s.visible = false;
      this.fills.push(s);
      this.container.addChild(s);
    }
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

  sync(w: World, a: number, time: number, reduceFlash: boolean): void {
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
      this.back.anchor.set(0.5, m.look === 'foundry' ? 1 : 0.5);
      this.back.rotation = 0;
      this.back.scale.set(1);
    }
    const s = Math.max(0, w.momentTick - 1 + a) / TICK_HZ;
    this.syncBackdrop(w, m, s);
    // Walls are solid shapes; salvos and gazes are strikes that fill their whole area.
    const walls = m.look === 'foundry' || m.look === 'tunnel';
    let f = 0;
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
        if (walls) {
          // Solid structure from the top or bottom edge: the texture keeps its size, its lip sits on the inner edge.
          const top = r.y <= 0;
          sp.anchor.set(0, 1);
          sp.scale.set(1, top ? 1 : -1);
          sp.position.set(r.x, top ? r.y + r.h : r.y);
          sp.alpha = 1;
        } else {
          sp.anchor.set(0, 0);
          sp.position.set(r.x, r.y);
          sp.width = r.w;
          sp.height = r.h;
          // The last moments fade, so the end of a strike is readable.
          const left = p.at + p.warn + p.keys[p.keys.length - 1][0] - s;
          sp.alpha = Math.min(reduceFlash ? 0.6 : 1, left / 0.15);
        }
      } else if (k < PART_CAP * 4) {
        // Warning: blinking outline of where it will be, clamped to the screen; faster just before it strikes.
        const charge = Math.min(1, (s - p.at) / p.warn);
        const x0 = Math.min(W - 8, Math.max(0, r.x));
        const x1 = Math.max(x0 + 8, Math.min(W, r.x + r.w));
        const y0 = Math.max(0, r.y);
        const y1 = Math.min(H, r.y + r.h);
        const on = (time * (4 + 10 * charge)) % 1 < 0.65;
        const alpha = on ? 0.55 + 0.4 * charge : 0.2;
        if (!walls && f < PART_CAP) {
          const fill = this.fills[f++];
          fill.visible = true;
          fill.tint = m.look === 'vigil' ? VIOLET : PINK;
          fill.position.set(x0 + 1, y0 + 1);
          fill.width = x1 - x0 - 2;
          fill.height = y1 - y0 - 2;
          fill.alpha = 0.06 + 0.16 * charge;
        }
        this.edge(k++, x0, y0, x1 - x0, 1, alpha);
        this.edge(k++, x0, y1 - 1, x1 - x0, 1, alpha);
        this.edge(k++, x0, y0, 1, y1 - y0, alpha);
        this.edge(k++, x1 - 1, y0, 1, y1 - y0, alpha);
      }
    }
    for (let i = n; i < PART_CAP; i++) this.parts[i].visible = false;
    for (let i = k; i < this.marks.length; i++) this.marks[i].visible = false;
    for (let i = f; i < PART_CAP; i++) this.fills[i].visible = false;
  }

  private edge(i: number, x: number, y: number, w: number, h: number, alpha: number): void {
    const s = this.marks[i];
    s.visible = true;
    s.position.set(x, y);
    s.width = w;
    s.height = h;
    s.alpha = alpha;
  }

  private syncBackdrop(w: World, m: MomentDef, s: number): void {
    const b = this.back;
    // Fades in with the warning and out at the end.
    b.alpha = Math.max(0, Math.min(1, s / 1.2, (m.length - s) / 1.5));
    if (m.look === 'foundry') {
      // Upright at the right edge, then it topples towards the player while drifting left.
      const fall = Math.min(1, Math.max(0, (s - 0.8) / (m.length - 4)));
      b.position.set(330 - 130 * fall, 250);
      b.rotation = -1.35 * fall * fall;
    } else if (m.look === 'broadside') {
      // The flank slides in from the right.
      const come = Math.min(1, s / 2.4);
      b.position.set(W - 65 + 130 * (1 - come) * (1 - come), H / 2);
    } else if (m.look === 'tunnel') {
      b.position.set(W - 90, H / 2);
      b.scale.set(0.5 + 0.7 * Math.min(1, s / m.length));
    }
    const vigil = m.look === 'vigil';
    const open = Math.min(1, Math.max(0, (s - 0.5) / 2.4));
    for (let i = 0; i < 2; i++) {
      const lid = this.eyes[i];
      const pupil = this.pupils[i];
      lid.visible = pupil.visible = vigil;
      if (!vigil) continue;
      const x = i ? 282 : 102;
      lid.position.set(x, 96);
      lid.scale.set(1, 0.03 + 0.97 * open * open);
      lid.alpha = b.alpha;
      // The irises follow the ship.
      pupil.position.set(x + (w.player.x - x) * 0.09, 96 + (w.player.y - 96) * 0.12);
      pupil.scale.set(1, Math.max(0, open * 1.4 - 0.4));
      pupil.alpha = b.alpha;
    }
  }
}
