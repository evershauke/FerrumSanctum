import { Container, Texture, TilingSprite } from 'pixi.js';
import { H, W } from '../sim/tuning';
import { PAL as P } from './palette';

// Procedural parallax backgrounds: 3 tileable 512×256 layers per background id, dark and low-contrast so
// that bullets stay readable. Layers are built lazily on first use.

const TW = 512;
const TH = 256;
const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;

interface LayerDef {
  speed: number;
  draw: (g: G) => void;
}

const mk = (seed: number): (() => number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Runs `fn` three times shifted by -TW/0/+TW so features crossing the tile edge wrap seamlessly. */
const wrap = (g: G, fn: () => void): void => {
  for (let dx = -TW; dx <= TW; dx += TW) {
    g.save();
    g.translate(dx, 0);
    fn();
    g.restore();
  }
};
const rect = (g: G, x: number, y: number, w: number, h: number, c: string, a = 1): void => {
  g.globalAlpha = a;
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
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
const archPath = (g: G, x: number, yb: number, w: number, h: number): void => {
  g.beginPath();
  g.moveTo(x - w / 2, yb);
  g.bezierCurveTo(x - w / 2, yb - h * 0.6, x - w * 0.1, yb - h * 0.85, x, yb - h);
  g.bezierCurveTo(x + w * 0.1, yb - h * 0.85, x + w / 2, yb - h * 0.6, x + w / 2, yb);
  g.closePath();
};
/** Opaque base: vertical gradient plus a few stars. */
const base = (g: G, top: string, bottom: string, stars: number, seed: number): void => {
  const r = mk(seed);
  const gr = g.createLinearGradient(0, 0, 0, TH);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bottom);
  g.fillStyle = gr;
  g.fillRect(0, 0, TW, TH);
  for (let i = 0; i < stars; i++) rect(g, (r() * TW) | 0, (r() * TH) | 0, 1, 1, i % 5 === 0 ? P.boneLight : P.boneDark, 0.15 + r() * 0.3);
};
const blob = (g: G, x: number, y: number, r: number, c: string, a: number): void => {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, c);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = a;
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
};
/** Periodic height function (integer cycles per tile) → seamless skyline. */
const ridge = (seed: number, y0: number, a: number): ((x: number) => number) => {
  const r = mk(seed);
  const ph = [r() * TAU, r() * TAU, r() * TAU];
  return (x) => y0 + a * Math.sin((TAU * 2 * x) / TW + ph[0]) + a * 0.55 * Math.sin((TAU * 5 * x) / TW + ph[1]) + a * 0.25 * Math.sin((TAU * 11 * x) / TW + ph[2]);
};
const fillBelow = (g: G, h: (x: number) => number, c: string, a: number): void => {
  g.globalAlpha = a;
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(0, TH);
  for (let x = 0; x <= TW; x += 2) g.lineTo(x, h(x));
  g.lineTo(TW, TH);
  g.fill();
  g.globalAlpha = 1;
};
const rimLine = (g: G, h: (x: number) => number, c: string, a: number): void => {
  g.globalAlpha = a;
  g.strokeStyle = c;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, h(0));
  for (let x = 2; x <= TW; x += 2) g.lineTo(x, h(x));
  g.stroke();
  g.globalAlpha = 1;
};

const BACKGROUNDS: Record<string, LayerDef[]> = {
  forge: [
    { speed: 3, draw: (g) => { base(g, P.void, '#240d14', 70, 1); } },
    {
      speed: 12, draw: (g) => {
        const h = ridge(2, 176, 9);
        const r = mk(3);
        blob(g, 100, 150, 120, P.rust, 0.25);
        blob(g, 380, 160, 140, P.rustDark, 0.35);
        fillBelow(g, h, P.night, 0.96);
        for (let i = 0; i < 46; i++) {
          const x = r() * TW;
          const y = 190 + r() * 60;
          wrap(g, () => {
            g.globalAlpha = 0.28 + r() * 0.2;
            g.strokeStyle = r() < 0.3 ? P.rustLight : P.rust;
            g.beginPath();
            g.moveTo(x, y);
            for (let k = 0; k < 4; k++) g.lineTo(x + (k + 1) * 8 * (r() - 0.3), y + (r() - 0.5) * 12);
            g.stroke();
            g.globalAlpha = 1;
          });
        }
        rimLine(g, h, P.rustLight, 0.3);
        for (let i = 0; i < 40; i++) rect(g, (r() * TW) | 0, (190 + r() * 60) | 0, 1, 1, P.fire, 0.25);
      },
    },
    {
      speed: 38, draw: (g) => {
        const r = mk(4);
        for (let i = 0; i < 5; i++) {
          const x = (i * TW) / 5 + r() * 40;
          const w = 5 + r() * 6;
          const h = 30 + r() * 40;
          wrap(g, () => {
            rect(g, x, TH - h, w, h, P.void, 0.7);
            rect(g, x - 3, TH - h, w + 6, 4, P.void, 0.7);
            rect(g, x + w / 2, TH - h - 10, 1, 10, P.void, 0.7);
          });
        }
      },
    },
  ],
  refinery: [
    { speed: 3, draw: (g) => { base(g, P.void, '#1a1020', 50, 11); blob(g, 256, 230, 200, P.rustDark, 0.35); } },
    {
      speed: 14, draw: (g) => {
        const r = mk(12);
        const h = ridge(13, 205, 4);
        fillBelow(g, h, P.dusk, 0.95);
        for (let i = 0; i < 9; i++) {
          const x = (i * TW) / 9 + r() * 20;
          const w = 8 + r() * 10;
          const top = 120 + r() * 60;
          wrap(g, () => {
            rect(g, x, top, w, TH - top, P.night, 1);
            rect(g, x - 2, top, w + 4, 3, P.smoke, 0.8);
            rect(g, x + 2, top + 8, 2, TH - top, P.dusk, 0.8);
            if (i % 2 === 0) {
              blob(g, x + w / 2, top - 6, 18, P.ember, 0.4);
              disc(g, x + w / 2, top - 3, 2.5, P.fire, 0.55);
            }
          });
        }
      },
    },
    {
      speed: 40, draw: (g) => {
        const r = mk(14);
        wrap(g, () => {
          rect(g, 0, 18, TW, 3, P.void, 0.7);
          rect(g, 0, 26, TW, 2, P.void, 0.5);
        });
        for (let i = 0; i < 8; i++) {
          const x = i * 64 + r() * 20;
          wrap(g, () => { rect(g, x, 18, 3, 40 + r() * 20, P.void, 0.6); rect(g, x, TH - 30, 3, 30, P.void, 0.6); });
        }
      },
    },
  ],
  wreckfield: [
    { speed: 3, draw: (g) => { base(g, P.void, P.night, 90, 21); blob(g, 150, 100, 140, P.greenDark, 0.35); blob(g, 400, 170, 120, P.rustDark, 0.3); } },
    { speed: 12, draw: (g) => wreckLayer(g, 22, 6, 28, 70, 0.6) },
    { speed: 36, draw: (g) => wreckLayer(g, 23, 10, 6, 16, 0.5) },
  ],
  wreck_core: [
    { speed: 3, draw: (g) => { base(g, P.void, '#101a14', 60, 31); blob(g, 256, 110, 180, P.greenDark, 0.4); } },
    {
      speed: 14, draw: (g) => {
        wreckLayer(g, 32, 5, 50, 100, 0.75);
        const r = mk(33);
        for (let i = 0; i < 30; i++) rect(g, (r() * TW) | 0, (r() * TH) | 0, 1, 1, P.greenLight, 0.35);
      },
    },
    { speed: 40, draw: (g) => wreckLayer(g, 34, 7, 10, 24, 0.55) },
  ],
  asteroids: [
    { speed: 3, draw: (g) => { base(g, P.void, '#1a1224', 110, 41); blob(g, 300, 80, 150, P.smoke, 0.18); } },
    { speed: 12, draw: (g) => rockLayer(g, 42, 9, 12, 30, 0.55) },
    { speed: 36, draw: (g) => rockLayer(g, 43, 12, 4, 9, 0.4) },
  ],
  fortress: [
    { speed: 3, draw: (g) => { base(g, '#14090c', '#2a1218', 40, 51); blob(g, 256, 220, 240, P.rustDark, 0.4); } },
    {
      speed: 14, draw: (g) => {
        const r = mk(52);
        rect(g, 0, 150, TW, 106, P.night, 0.95);
        rect(g, 0, 150, TW, 106, P.dusk, 0.45);
        for (let x = 0; x < TW; x += 16) rect(g, x, 142, 10, 10, P.dusk, 0.95);
        for (let y = 158; y < TH; y += 10) rect(g, 0, y, TW, 1, P.night, 0.7);
        for (let x = 0; x < TW; x += 20) for (let y = 158; y < TH; y += 20) rect(g, x + ((y / 10) & 1 ? 10 : 0), y, 1, 10, P.night, 0.7);
        for (let i = 0; i < 6; i++) rect(g, (r() * TW) | 0, 165 + ((r() * 60) | 0), 3, 8, P.void, 0.9);
        for (let i = 0; i < 10; i++) rect(g, (r() * TW) | 0, 150 + ((r() * 90) | 0), 2, 1, P.rust, 0.35);
      },
    },
    {
      speed: 38, draw: (g) => {
        for (let i = 0; i < 4; i++) {
          const x = i * 128 + 30;
          rect(g, x, 0, 14, 40, P.void, 0.65);
          rect(g, x - 3, 36, 20, 6, P.void, 0.65);
          rect(g, x, TH - 52, 14, 52, P.void, 0.65);
          rect(g, x - 3, TH - 56, 20, 6, P.void, 0.65);
        }
      },
    },
  ],
  cathedral_hull: [
    { speed: 3, draw: (g) => { base(g, '#0d0a16', '#1c1226', 60, 61); } },
    {
      speed: 14, draw: (g) => {
        const r = mk(62);
        rect(g, 0, 0, TW, TH, P.dusk, 0.85);
        for (let y = 0; y < TH; y += 18) rect(g, 0, y, TW, 1, P.night, 0.9);
        for (let i = 0; i < 8; i++) {
          const x = i * 64 + 8;
          rect(g, x, 0, 10, TH, P.night, 0.7);
          rect(g, x + 10, 0, 1, TH, P.smoke, 0.5);
          for (let y = 6; y < TH; y += 18) disc(g, x + 5, y, 1, P.smoke, 0.8);
          if (i % 2) {
            archPath(g, x + 32, 150, 26, 60);
            g.fillStyle = [P.greenDark, P.dusk, P.smoke][i % 3];
            g.globalAlpha = 0.5;
            g.fill();
            g.globalAlpha = 1;
          }
        }
        for (let i = 0; i < 20; i++) rect(g, (r() * TW) | 0, (r() * TH) | 0, 3, 1, P.rust, 0.25);
      },
    },
    {
      speed: 40, draw: (g) => {
        for (let i = 0; i < 4; i++) {
          const x = i * 128 + 40;
          g.fillStyle = P.void;
          g.globalAlpha = 0.7;
          g.beginPath();
          g.moveTo(x - 8, TH);
          g.lineTo(x, TH - 70);
          g.lineTo(x + 8, TH);
          g.fill();
          g.beginPath();
          g.moveTo(x - 8, 0);
          g.lineTo(x, 60);
          g.lineTo(x + 8, 0);
          g.fill();
          g.globalAlpha = 1;
        }
      },
    },
  ],
  cathedral_nave: [
    { speed: 3, draw: (g) => { base(g, '#0b0612', '#1a0f20', 0, 71); blob(g, 256, 110, 220, P.rustDark, 0.35); } },
    {
      speed: 12, draw: (g) => {
        const glass = [P.greenDark, P.dusk, P.smoke, P.greenDark];
        for (let i = 0; i < 6; i++) {
          const x = 43 + i * 85;
          archPath(g, x, 200, 56, 130);
          g.fillStyle = P.night;
          g.fill();
          archPath(g, x, 192, 40, 100);
          g.fillStyle = glass[i % 4];
          g.globalAlpha = 0.45;
          g.fill();
          g.globalAlpha = 1;
          rect(g, x - 1, 100, 2, 92, P.night, 0.9);
          disc(g, x, 130, 6, P.fire, 0.15);
        }
        rect(g, 0, 200, TW, 56, P.night, 0.9);
      },
    },
    {
      speed: 38, draw: (g) => {
        for (let i = 0; i < 4; i++) {
          const x = i * 128 + 20;
          rect(g, x, 0, 16, TH, P.void, 0.7);
          rect(g, x - 3, 0, 22, 8, P.void, 0.7);
          rect(g, x - 3, TH - 8, 22, 8, P.void, 0.7);
        }
      },
    },
  ],
};

function wreckLayer(g: G, seed: number, n: number, minS: number, maxS: number, alpha: number): void {
  const r = mk(seed);
  for (let i = 0; i < n; i++) {
    const x = (i * TW) / n + r() * 30;
    const y = 20 + r() * 200;
    const s = minS + r() * (maxS - minS);
    const a = r() * TAU;
    wrap(g, () => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.globalAlpha = alpha;
      g.fillStyle = P.night;
      g.beginPath();
      g.moveTo(-s, -s * 0.2);
      g.lineTo(-s * 0.3, -s * 0.45);
      g.lineTo(s, -s * 0.1);
      g.lineTo(s * 0.8, s * 0.3);
      g.lineTo(-s * 0.2, s * 0.4);
      g.closePath();
      g.fill();
      g.fillStyle = P.smoke;
      g.fillRect(-s * 0.9, -s * 0.2, s * 1.8, 1);
      for (let k = -2; k <= 2; k++) g.fillRect(k * s * 0.3, -s * 0.3, 1, s * 0.6);
      g.fillStyle = P.rustDark;
      g.fillRect(s * 0.2, 0, s * 0.3, 2);
      g.restore();
    });
  }
}

function rockLayer(g: G, seed: number, n: number, minS: number, maxS: number, alpha: number): void {
  const r = mk(seed);
  for (let i = 0; i < n; i++) {
    const x = (i * TW) / n + r() * 30;
    const y = 10 + r() * 236;
    const s = minS + r() * (maxS - minS);
    wrap(g, () => {
      disc(g, x, y, s, P.night, alpha);
      disc(g, x - s * 0.2, y - s * 0.2, s * 0.8, P.dusk, alpha * 0.8);
      disc(g, x + s * 0.3, y + s * 0.2, s * 0.25, P.night, alpha);
      if (s > 10) disc(g, x - s * 0.4, y - s * 0.4, s * 0.15, P.smoke, alpha);
    });
  }
}

// ---- Extra depth for every background: a far layer (nebula + distant silhouettes) and a fast dust layer.
// Kept dark and low-alpha; dust is short streaks in non-bullet colours, so nothing reads as a bullet.

type Sil = 'ships' | 'hulks' | 'rocks' | 'spires';
interface Extra { neb: string[]; sil: Sil; silC: string; dust: string; seed: number }

const EXTRAS: Record<string, Extra> = {
  forge: { neb: [P.rustDark, P.bronzeDark], sil: 'ships', silC: P.smoke, dust: P.bronzeLight, seed: 101 },
  refinery: { neb: [P.rustDark, P.dusk], sil: 'ships', silC: P.smoke, dust: P.bronzeLight, seed: 111 },
  wreckfield: { neb: [P.greenDark, P.dusk], sil: 'hulks', silC: P.smoke, dust: P.boneDark, seed: 121 },
  wreck_core: { neb: [P.greenDark, P.night], sil: 'hulks', silC: P.green, dust: P.greenLight, seed: 131 },
  asteroids: { neb: [P.dusk, P.smoke], sil: 'rocks', silC: P.void, dust: P.boneDark, seed: 141 },
  fortress: { neb: [P.rustDark, P.dusk], sil: 'rocks', silC: P.void, dust: P.bronze, seed: 151 },
  cathedral_hull: { neb: [P.dusk, P.bronzeDark], sil: 'spires', silC: P.void, dust: P.bone, seed: 161 },
  cathedral_nave: { neb: [P.rustDark, P.dusk], sil: 'spires', silC: P.void, dust: P.bone, seed: 171 },
};

const farLayer = (g: G, e: Extra): void => {
  const r = mk(e.seed);
  // Nebula bands: soft blobs strung along a slow sine, wrapped so the tile stays seamless.
  for (let i = 0; i < 9; i++) {
    const x = (i / 9) * TW + r() * 40;
    const y = TH * (0.3 + 0.25 * Math.sin((TAU * 2 * i) / 9) + r() * 0.2);
    const rad = 50 + r() * 60;
    const a = 0.22 + r() * 0.12;
    wrap(g, () => blob(g, x, y, rad, e.neb[i % e.neb.length], a));
  }
  // Distant silhouettes in the upper two thirds, where the screen used to be empty.
  const n = e.sil === 'rocks' ? 10 : 6;
  for (let i = 0; i < n; i++) {
    const x = r() * TW;
    const y = 20 + r() * TH * 0.55;
    const s = 0.6 + r() * 0.8;
    const a = 0.25 + r() * 0.2;
    const rot = (r() - 0.5) * 0.8;
    wrap(g, () => {
      g.globalAlpha = a;
      g.fillStyle = e.silC;
      if (e.sil === 'ships') {
        // Cathedral ship: long hull, prow, two spires, engine glow.
        g.fillRect(x - 22 * s, y - 2 * s, 40 * s, 4 * s);
        g.beginPath();
        g.moveTo(x + 18 * s, y - 2 * s);
        g.lineTo(x + 26 * s, y);
        g.lineTo(x + 18 * s, y + 2 * s);
        g.fill();
        g.fillRect(x - 10 * s, y - 7 * s, 2 * s, 5 * s);
        g.fillRect(x - 2 * s, y - 9 * s, 2 * s, 7 * s);
        g.globalAlpha = a * 0.8;
        g.fillStyle = P.bronze;
        g.fillRect(x - 23 * s, y - 1, 1, 2);
      } else if (e.sil === 'hulks') {
        // Broken hull: a tilted slab with a torn gap.
        g.translate(x, y);
        g.rotate(rot);
        g.fillRect(-26 * s, -3 * s, 20 * s, 6 * s);
        g.fillRect(-3 * s, -3 * s, 24 * s, 5 * s);
        g.fillRect(4 * s, -8 * s, 2 * s, 5 * s);
      } else if (e.sil === 'rocks') {
        // Irregular dark rock (never a round disc: round + violet reads as a bullet).
        g.beginPath();
        for (let k = 0; k < 7; k++) {
          const rr = (4 + 7 * s) * (0.7 + 0.3 * Math.sin(k * 2.3 + x));
          g.lineTo(x + Math.cos((TAU * k) / 7) * rr * 1.3, y + Math.sin((TAU * k) / 7) * rr);
        }
        g.fill();
      } else {
        // Gothic spire with a cross-beam.
        g.beginPath();
        g.moveTo(x - 4 * s, TH);
        g.lineTo(x - 3 * s, y + 10 * s);
        g.lineTo(x, y - 6 * s);
        g.lineTo(x + 3 * s, y + 10 * s);
        g.lineTo(x + 4 * s, TH);
        g.fill();
        g.fillRect(x - 6 * s, y + 14 * s, 12 * s, 1.5 * s);
      }
      g.globalAlpha = 1;
    });
  }
};

const dustLayer = (g: G, e: Extra): void => {
  const r = mk(e.seed + 7);
  for (let i = 0; i < 60; i++) rect(g, (r() * TW) | 0, (r() * TH) | 0, 2 + ((r() * 4) | 0), 1, e.dust, 0.12 + r() * 0.18);
};

for (const id in EXTRAS) {
  const e = EXTRAS[id];
  BACKGROUNDS[id].splice(1, 0, { speed: 6, draw: (g) => farLayer(g, e) });
  BACKGROUNDS[id].push({ speed: 95, draw: (g) => dustLayer(g, e) });
}

interface Layer {
  sprite: TilingSprite;
  speed: number;
  x: number;
}
interface BgSet {
  root: Container;
  layers: Layer[];
}

export class Parallax {
  readonly container = new Container();
  private readonly sets = new Map<string, BgSet>();
  private cur: BgSet | null = null;
  private prev: BgSet | null = null;
  private curId = '';
  private fade = 1;

  private build(id: string): BgSet {
    const defs = BACKGROUNDS[id] ?? BACKGROUNDS.forge;
    const root = new Container();
    const layers: Layer[] = [];
    for (const d of defs) {
      const c = document.createElement('canvas');
      c.width = TW;
      c.height = TH;
      d.draw(c.getContext('2d')!);
      const tex = Texture.from(c);
      tex.source.style.addressMode = 'repeat';
      const sprite = new TilingSprite({ texture: tex, width: W + 40, height: H + 40 });
      sprite.position.set(-20, -20);
      root.addChild(sprite);
      layers.push({ sprite, speed: d.speed, x: 0 });
    }
    this.container.addChild(root);
    root.visible = false;
    const s = { root, layers };
    this.sets.set(id, s);
    return s;
  }

  update(id: string, dt: number): void {
    if (id !== this.curId || !this.cur) {
      if (this.prev && this.prev !== this.cur) this.prev.root.visible = false;
      this.prev = this.cur;
      this.curId = id;
      this.cur = this.sets.get(id) ?? this.build(id);
      this.cur.root.visible = true;
      this.container.addChild(this.cur.root); // newest on top, fades in over the old one
      this.fade = this.prev ? 0 : 1;
    }
    if (this.fade < 1) {
      this.fade = Math.min(1, this.fade + dt / 1.4);
      this.cur.root.alpha = this.fade;
      if (this.fade >= 1 && this.prev) {
        this.prev.root.visible = false;
        this.prev = null;
      }
    } else this.cur.root.alpha = 1;
    this.scroll(this.cur, dt);
    if (this.prev) this.scroll(this.prev, dt);
  }

  private scroll(s: BgSet, dt: number): void {
    for (let i = 0; i < s.layers.length; i++) {
      const l = s.layers[i];
      l.x = (l.x + l.speed * dt) % TW;
      l.sprite.tilePosition.x = -l.x;
    }
  }
}
