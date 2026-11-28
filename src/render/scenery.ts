import { Container, Sprite, Texture } from 'pixi.js';
import type { SCENERY_IDS } from '../data/scenery';
import type { World } from '../sim/world';
import { H, W } from '../sim/tuning';
import { num, PAL as P } from './palette';

// Background life between the parallax and the action: large set pieces the stage data sends past
// (`{ t, scenery }`) and ambient motes per background. Everything stays dark and low-contrast, and never
// uses bullet colors, so readability is untouched.

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

const rnd = (seed: number): (() => number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const box = (g: G, x: number, y: number, w: number, h: number, c: string, a = 1): void => {
  g.globalAlpha = a;
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  g.globalAlpha = 1;
};
const poly = (g: G, pts: number[], c: string, a = 1): void => {
  g.globalAlpha = a;
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
  g.fill();
  g.globalAlpha = 1;
};
const disc = (g: G, x: number, y: number, r: number, c: string, a = 1): void => {
  g.globalAlpha = a;
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.globalAlpha = 1;
};
const glow = (g: G, x: number, y: number, r: number, c: string, a: number): void => {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, c);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = a;
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
};
const spire = (g: G, x: number, base: number, w: number, h: number, c: string): void =>
  poly(g, [x, base, x + w / 2, base - h, x + w, base], c);

interface PieceDef {
  w: number;
  h: number;
  /** px/s to the left. */
  speed: number;
  alpha: number;
  /** rad/s */
  spin: number;
  draw: (g: G) => void;
}

const PIECES: Record<(typeof SCENERY_IDS)[number], PieceDef> = {
  // A cathedral ship of the home fleet crossing far behind: slow, huge, lit windows.
  cathedral: {
    w: 330, h: 120, speed: 14, alpha: 0.8, spin: 0, draw: (g) => {
      const r = rnd(41);
      poly(g, [0, 88, 30, 70, 300, 66, 330, 74, 330, 104, 300, 110, 40, 108], P.night);
      poly(g, [30, 70, 300, 66, 300, 72, 34, 76], P.smoke, 0.8);
      for (let x = 60; x < 300; x += 22) {
        const th = 14 + r() * 22, tw = 8 + r() * 5;
        box(g, x, 70 - th, tw, th + 2, P.night);
        spire(g, x - 1, 71 - th, tw + 2, 8 + r() * 10, P.night);
        for (let y = 74 - th; y < 66; y += 5) if (r() < 0.6) box(g, x + tw / 2 - 1, y, 1, 2, P.bronzeLight, 0.55);
      }
      // Central nave tower
      box(g, 170, 22, 22, 48, P.night);
      spire(g, 166, 24, 30, 24, P.night);
      box(g, 180, 30, 2, 6, P.bronzeLight, 0.6);
      for (let i = 0; i < 4; i++) box(g, 173 + i * 4, 44, 2, 12, P.bronzeLight, 0.35);
      for (let x = 40; x < 300; x += 3) {
        if (r() < 0.45) box(g, x, 84, 1, 1, P.bronzeLight, 0.4 + r() * 0.3);
        if (r() < 0.25) box(g, x, 94, 1, 1, P.bronze, 0.5);
      }
      for (let x = 50; x < 300; x += 40) box(g, x, 100, 18, 2, P.rustDark, 0.9);
      for (let i = 0; i < 3; i++) {
        glow(g, 334, 78 + i * 11, 10, P.ember, 0.35);
        box(g, 328, 76 + i * 11, 3, 4, P.fire, 0.6);
      }
    },
  },
  // Escort squadron in formation, passing a bit closer and faster.
  convoy: {
    w: 130, h: 60, speed: 48, alpha: 0.7, spin: 0, draw: (g) => {
      const at = [[4, 26], [34, 10], [34, 42], [64, 0], [64, 52]];
      for (const [x, y] of at) {
        poly(g, [x, y + 4, x + 8, y, x + 26, y + 1, x + 26, y + 7, x + 8, y + 8], P.dusk);
        box(g, x + 10, y + 2, 10, 1, P.smoke);
        box(g, x + 26, y + 3, 2, 2, P.ember, 0.8);
        glow(g, x + 30, y + 4, 5, P.ember, 0.3);
      }
    },
  },
  // Broken hull section of the fallen fleet, slowly tumbling, still burning inside.
  wreck: {
    w: 210, h: 100, speed: 20, alpha: 0.75, spin: 0.035, draw: (g) => {
      const r = rnd(77);
      poly(g, [0, 50, 24, 22, 150, 16, 162, 28, 150, 36, 170, 44, 156, 58, 176, 70, 150, 84, 24, 80], P.night);
      poly(g, [24, 22, 150, 16, 150, 22, 28, 28], P.smoke, 0.8);
      for (let x = 150; x < 200; x += 7) {
        const y0 = 24 + r() * 10;
        box(g, x, y0, 2, 40 + r() * 20, P.smoke, 0.8);
      }
      for (let i = 0; i < 6; i++) {
        const x = 40 + r() * 110, y = 34 + r() * 40;
        glow(g, x, y, 6, P.ember, 0.3);
        box(g, x, y, 1, 1, P.fire, 0.7);
      }
      for (let x = 30; x < 150; x += 12) box(g, x, 46, 6, 2, P.rustDark);
    },
  },
  // A large asteroid with outposts of the fortress.
  rock: {
    w: 180, h: 160, speed: 18, alpha: 0.85, spin: 0.02, draw: (g) => {
      const r = rnd(91);
      disc(g, 90, 80, 72, P.night);
      disc(g, 76, 66, 58, P.dusk, 0.7);
      for (let i = 0; i < 9; i++) {
        const a = r() * TAU, d = r() * 55, s = 4 + r() * 9;
        const x = 90 + Math.cos(a) * d, y = 80 + Math.sin(a) * d;
        disc(g, x, y, s, P.night, 0.9);
        disc(g, x - s * 0.25, y - s * 0.25, s * 0.55, P.smoke, 0.35);
      }
      for (let i = 0; i < 4; i++) {
        const x = 50 + i * 24, y = 14 + Math.abs(i - 1.5) * 6;
        box(g, x, y, 6, 12, P.night);
        spire(g, x - 1, y + 1, 8, 7, P.night);
        box(g, x + 2, y + 4, 1, 2, P.bronzeLight, 0.6);
      }
    },
  },
  // A nave pillar of the cathedral ship rushing past in the foreground of the background.
  pillar: {
    w: 70, h: H + 40, speed: 64, alpha: 0.9, spin: 0, draw: (g) => {
      const h = H + 40;
      box(g, 14, 0, 42, h, P.void);
      box(g, 18, 0, 4, h, P.night);
      box(g, 46, 0, 4, h, P.night);
      for (const y of [30, h - 50]) {
        box(g, 6, y, 58, 8, P.void);
        box(g, 8, y + 2, 54, 2, P.dusk);
      }
      for (const y of [70, 120, 170]) {
        box(g, 31, y, 8, 14, P.night);
        box(g, 34, y - 4, 2, 4, P.fireLight, 0.7);
        glow(g, 35, y - 4, 6, P.fire, 0.25);
      }
    },
  },
  // Stage 1: orbital foundry wheel, slowly turning, furnace hub glowing.
  foundry: {
    w: 150, h: 150, speed: 22, alpha: 0.8, spin: 0.06, draw: (g) => {
      const c = 75;
      disc(g, c, c, 66, P.night);
      disc(g, c, c, 58, P.void);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU;
        const x = c + Math.cos(a) * 62, y = c + Math.sin(a) * 62;
        box(g, x - 4, y - 4, 8, 8, P.dusk);
        box(g, x - 1, y - 1, 2, 2, k % 3 ? P.bronzeDark : P.ember, 0.7);
      }
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + 0.26;
        for (let d = 16; d < 58; d += 2) box(g, c + Math.cos(a) * d - 1, c + Math.sin(a) * d - 1, 3, 3, P.night);
      }
      disc(g, c, c, 18, P.dusk);
      disc(g, c, c, 12, P.rustDark);
      glow(g, c, c, 28, P.ember, 0.4);
      disc(g, c, c, 6, P.fire, 0.55);
      disc(g, c, c, 3, P.fireLight, 0.6);
    },
  },
  // Stage 2: the bare keel of a dead ship, ribs curving out of the dark.
  ribs: {
    w: 280, h: 110, speed: 26, alpha: 0.75, spin: 0, draw: (g) => {
      const r = rnd(23);
      box(g, 0, 52, 280, 6, P.night);
      box(g, 0, 53, 280, 1, P.smoke, 0.6);
      g.lineCap = 'round';
      for (let x = 14; x < 270; x += 18) {
        const broken = r() < 0.3;
        const lh = broken ? 14 + r() * 16 : 40 + r() * 6;
        g.strokeStyle = P.night;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x, 54);
        g.quadraticCurveTo(x + 16, 54 - lh * 0.6, x + 6, 54 - lh);
        g.moveTo(x, 54);
        g.quadraticCurveTo(x + 16, 54 + lh * 0.6, x + 6, 54 + lh * (broken ? 1.6 : 1));
        g.stroke();
        g.strokeStyle = P.boneDark;
        g.globalAlpha = 0.35;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x - 1, 53);
        g.quadraticCurveTo(x + 15, 53 - lh * 0.6, x + 5, 53 - lh);
        g.stroke();
        g.globalAlpha = 1;
      }
      for (let i = 0; i < 4; i++) {
        const x = 30 + r() * 220;
        glow(g, x, 55, 7, P.ember, 0.3);
        box(g, x, 55, 1, 1, P.fire, 0.7);
      }
      // the broken-off skull prow
      disc(g, 286, 55, 14, P.night);
    },
  },
  // Stage 3: fortress gun battery on a rock spur, barrels raised.
  battery: {
    w: 170, h: 100, speed: 30, alpha: 0.85, spin: 0, draw: (g) => {
      poly(g, [0, 100, 20, 64, 60, 52, 120, 56, 160, 70, 170, 100], P.night);
      poly(g, [20, 64, 60, 52, 120, 56, 116, 60, 60, 57, 24, 67], P.dusk, 0.8);
      for (let i = 0; i < 3; i++) {
        const x = 40 + i * 38;
        box(g, x, 34, 22, 20, P.night);
        box(g, x, 34, 22, 2, P.smoke, 0.7);
        poly(g, [x + 4, 36, x - 26, 12, x - 22, 8, x + 10, 32], P.night);
        box(g, x + 8, 42, 2, 3, P.ember, 0.6);
        glow(g, x + 9, 43, 6, P.ember, 0.25);
      }
      box(g, 86, 10, 8, 26, P.night);
      poly(g, [84, 11, 90, 0, 96, 11], P.night);
      box(g, 89, 16, 2, 3, P.bronzeLight, 0.55);
    },
  },
  // Stage 4: organ pipes of the cathedral ship rising from below.
  organ: {
    w: 120, h: 150, speed: 40, alpha: 0.85, spin: 0, draw: (g) => {
      const hs = [70, 96, 118, 140, 118, 96, 70, 52];
      for (let i = 0; i < hs.length; i++) {
        const x = 4 + i * 14, top = 150 - hs[i];
        box(g, x, top, 11, hs[i], P.night);
        box(g, x + 2, top, 2, hs[i], P.dusk, 0.8);
        poly(g, [x, top, x + 5.5, top - 7, x + 11, top], P.night);
        box(g, x + 3, top + 18, 5, 3, P.void);
        box(g, x + 4, top + 19, 3, 1, P.bronzeDark, 0.7);
      }
      box(g, 0, 132, 120, 18, P.void);
      box(g, 0, 132, 120, 2, P.dusk);
    },
  },
  // Stage 4: huge rose window far behind, glowing faintly.
  rosewin: {
    w: 130, h: 130, speed: 10, alpha: 0.45, spin: 0, draw: (g) => {
      const c = 65;
      disc(g, c, c, 62, P.night);
      glow(g, c, c, 60, P.bronze, 0.22);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU;
        disc(g, c + Math.cos(a) * 42, c + Math.sin(a) * 42, 10, P.dusk);
        disc(g, c + Math.cos(a) * 42, c + Math.sin(a) * 42, 6, k % 2 ? P.greenDark : P.rustDark, 0.9);
        disc(g, c + Math.cos(a + 0.26) * 24, c + Math.sin(a + 0.26) * 24, 5, P.dusk);
      }
      disc(g, c, c, 13, P.dusk);
      disc(g, c, c, 8, P.bronzeDark, 0.9);
      disc(g, c, c, 3, P.bronzeLight, 0.6);
    },
  },
};

interface Ambient {
  colors: string[];
  n: number;
  vx: number;
  vy: number;
  jitter: number;
  /** Mote length along x (streaks for fast dust). */
  len: number;
  alpha: number;
}
const EMBERS: Ambient = { colors: [P.ember, P.rustLight, P.fire], n: 36, vx: -26, vy: -9, jitter: 7, len: 1, alpha: 0.55 };
const AMBIENT: Record<string, Ambient> = {
  forge: EMBERS,
  refinery: EMBERS,
  wreckfield: { colors: [P.boneDark, P.smoke, P.rust], n: 40, vx: -42, vy: 0, jitter: 5, len: 2, alpha: 0.5 },
  wreck_core: { colors: [P.boneDark, P.ember, P.smoke], n: 40, vx: -36, vy: -3, jitter: 6, len: 1, alpha: 0.5 },
  asteroids: { colors: [P.boneDark, P.smoke], n: 48, vx: -95, vy: 0, jitter: 3, len: 4, alpha: 0.4 },
  fortress: { colors: [P.boneDark, P.rust], n: 48, vx: -80, vy: 0, jitter: 3, len: 3, alpha: 0.4 },
  cathedral_hull: { colors: [P.bone, P.boneDark], n: 44, vx: -18, vy: 7, jitter: 5, len: 1, alpha: 0.45 },
  cathedral_nave: { colors: [P.bone, P.bronzeLight, P.boneDark], n: 44, vx: -14, vy: 9, jitter: 6, len: 1, alpha: 0.5 },
};
const MAX_MOTES = 48;
const MAX_PIECES = 4;

export class Scenery {
  readonly container = new Container();
  private readonly tex = new Map<string, Texture>();
  private readonly pieces: Sprite[] = [];
  private readonly pieceDef: (PieceDef | null)[] = [];
  private readonly motes: Sprite[] = [];
  private readonly mx = new Float32Array(MAX_MOTES);
  private readonly my = new Float32Array(MAX_MOTES);
  private readonly mph = new Float32Array(MAX_MOTES);
  private amb: Ambient | null = null;
  private ambId = '';
  private seq = 0;
  private lastWorld: World | null = null;
  private t = 0;

  constructor() {
    const dot = document.createElement('canvas');
    dot.width = dot.height = 1;
    dot.getContext('2d')!.fillStyle = '#fff';
    dot.getContext('2d')!.fillRect(0, 0, 1, 1);
    const white = Texture.from(dot);
    for (let i = 0; i < MAX_PIECES; i++) {
      const s = new Sprite();
      s.anchor.set(0.5);
      s.visible = false;
      this.pieces.push(s);
      this.pieceDef.push(null);
      this.container.addChild(s);
    }
    for (let i = 0; i < MAX_MOTES; i++) {
      const m = new Sprite(white);
      m.visible = false;
      this.motes.push(m);
      this.container.addChild(m);
      this.mx[i] = Math.random() * W;
      this.my[i] = Math.random() * H;
      this.mph[i] = Math.random() * TAU;
    }
  }

  private texture(id: string, d: PieceDef): Texture {
    let t = this.tex.get(id);
    if (!t) {
      const c = document.createElement('canvas');
      c.width = d.w + 12;
      c.height = d.h;
      d.draw(c.getContext('2d')!);
      t = Texture.from(c);
      this.tex.set(id, t);
    }
    return t;
  }

  update(w: World | null, bg: string, dt: number): void {
    if (w !== this.lastWorld) {
      this.lastWorld = w;
      this.seq = w ? w.scenerySeq : 0;
      for (const s of this.pieces) s.visible = false;
    }
    if (w && w.scenerySeq !== this.seq) {
      this.seq = w.scenerySeq;
      this.spawn(w.scenery, w.sceneryY);
    }
    this.t += dt;
    for (let i = 0; i < MAX_PIECES; i++) {
      const s = this.pieces[i], d = this.pieceDef[i];
      if (!s.visible || !d) continue;
      s.x -= d.speed * dt;
      s.rotation += d.spin * dt;
      if (s.x < -d.w) s.visible = false;
    }
    if (bg !== this.ambId) this.setAmbient(bg);
    const a = this.amb;
    if (!a) return;
    for (let i = 0; i < a.n; i++) {
      const m = this.motes[i];
      this.mx[i] += a.vx * dt * (0.6 + (i % 5) * 0.2);
      this.my[i] += (a.vy + Math.sin(this.t * 1.3 + this.mph[i]) * a.jitter) * dt;
      if (this.mx[i] < -6) this.mx[i] += W + 12;
      else if (this.mx[i] > W + 6) this.mx[i] -= W + 12;
      if (this.my[i] < -4) this.my[i] += H + 8;
      else if (this.my[i] > H + 4) this.my[i] -= H + 8;
      m.position.set(this.mx[i], this.my[i]);
      m.alpha = a.alpha * (0.6 + 0.4 * Math.sin(this.t * 3 + this.mph[i]));
    }
  }

  private spawn(id: string, y: number): void {
    const d = (PIECES as Record<string, PieceDef | undefined>)[id];
    if (!d) return;
    let i = this.pieces.findIndex((s) => !s.visible);
    if (i < 0) i = 0;
    const s = this.pieces[i];
    s.texture = this.texture(id, d);
    s.position.set(W + d.w / 2 + 8, id === 'pillar' ? H / 2 : y * H);
    s.rotation = 0;
    s.alpha = d.alpha;
    s.visible = true;
    this.pieceDef[i] = d;
  }

  private setAmbient(bg: string): void {
    this.ambId = bg;
    this.amb = AMBIENT[bg] ?? null;
    for (let i = 0; i < MAX_MOTES; i++) {
      const m = this.motes[i], a = this.amb;
      m.visible = !!a && i < a.n;
      if (!a || i >= a.n) continue;
      m.tint = num(a.colors[i % a.colors.length]);
      m.scale.set(a.len, 1);
    }
  }
}
