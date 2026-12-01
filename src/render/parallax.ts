import { Container, Sprite, Texture, TilingSprite } from 'pixi.js';
import { H, W } from '../sim/tuning';
import { num, PAL as P } from './palette';
import { banner, chain, crane, glow, gradient, line, pipe, rect, rnd as mk, rock, ruinShip, spire, statue, tower, truss, vault, type G } from './pixels';

// Procedural parallax backgrounds: tileable 512×256 layers per background id, dark, low-contrast and built from
// hard pixels (dithered light instead of smooth gradients) so that bullets stay readable. No round dots, no
// red/pink/violet specks, no bright yellow/orange points. Layers are built lazily on first use.
// Draw random numbers outside wrap() (or seed inside it), otherwise the three copies differ and the tile gets a seam.

// Per-stage tone families: warm soot for the forge world, cold steel for the asteroid fortress (stage 4 keeps the violet).
const WARM = { night: '#1e100d', dusk: '#34170f', smoke: '#4d2615' };
const STEEL = { night: '#0f1a22', dusk: '#1a2a35', smoke: '#2b4150', rock: '#4a6070' };
const TW = 512;
const TH = 256;
const TAU = Math.PI * 2;

/** Tiny animated detail riding on a layer; `kind` picks the motion, `x`/`y` are tile coordinates. */
interface Live { x: number; y: number; kind: 'flame' | 'smoke' | 'spark'; c: string }

interface LayerDef {
  speed: number;
  draw: (g: G, live: Live[]) => void;
}

/** Runs `fn` three times shifted by -TW/0/+TW so features crossing the tile edge wrap seamlessly. */
const wrap = (g: G, fn: () => void): void => {
  for (let dx = -TW; dx <= TW; dx += TW) {
    g.save();
    g.translate(dx, 0);
    fn();
    g.restore();
  }
};
const light = (g: G, x: number, y: number, r: number, c: string, a: number): void => wrap(g, () => glow(g, x, y, r, c, a));
/** Opaque base: dithered vertical gradient plus a few faint stars. */
const base = (g: G, top: string, bottom: string, stars: number, seed: number): void => {
  const r = mk(seed);
  gradient(g, TW, TH, top, bottom);
  for (let i = 0; i < stars; i++) rect(g, (r() * TW) | 0, (r() * TH) | 0, 1, 1, i % 7 === 0 ? P.bone : P.boneDark, 0.12 + r() * 0.25);
};
/** Periodic height function (integer cycles per tile) → seamless skyline. */
const ridge = (seed: number, y0: number, a: number): ((x: number) => number) => {
  const r = mk(seed);
  const ph = [r() * TAU, r() * TAU, r() * TAU];
  return (x) => Math.round(y0 + a * Math.sin((TAU * 2 * x) / TW + ph[0]) + a * 0.55 * Math.sin((TAU * 5 * x) / TW + ph[1]) + a * 0.25 * Math.sin((TAU * 11 * x) / TW + ph[2]));
};
/** Pixel-stepped ground below a ridge, with a 1 px rim. */
const ground = (g: G, h: (x: number) => number, c: string, rim: string, rimA: number): void => {
  for (let x = 0; x < TW; x += 2) {
    rect(g, x, h(x), 2, TH - h(x), c);
    rect(g, x, h(x), 2, 1, rim, rimA);
  }
};

/** Row of gothic buildings standing on `foot(x)`: factory-cathedrals or distant spires. */
const skyline = (g: G, seed: number, n: number, foot: (x: number) => number, minH: number, maxH: number, body: string, edge: string, win: string, a: number): void => {
  const r = mk(seed);
  for (let i = 0; i < n; i++) {
    const x = Math.round((i * TW) / n + r() * 14);
    const w = 6 + ((r() * 10) | 0);
    const h = Math.round(minH + r() * r() * (maxH - minH));
    const y = foot((x + TW) % TW) + 3;
    const wing = 6 + ((r() * 16) | 0);
    const s = (r() * 1000) | 0;
    wrap(g, () => {
      rect(g, x + w, y - h * 0.35, wing, h * 0.35 + 8, body, a);
      rect(g, x + w, y - h * 0.35, wing, 1, edge, a * 0.6);
      tower(g, x, y, w, h, body, edge, win, a, s);
    });
  }
};

/** Broken cathedral ships of the fallen fleet. */
const hulks = (g: G, seed: number, n: number, minS: number, maxS: number, body: string, edge: string, a: number): void => {
  const r = mk(seed);
  for (let i = 0; i < n; i++) {
    const x = (i * TW) / n + r() * 40;
    const y = 40 + r() * 175;
    const s = minS + r() * (maxS - minS);
    const tilt = (r() - 0.5) * 0.8;
    const sub = (r() * 1000) | 0;
    wrap(g, () => ruinShip(g, x, y, s, tilt, body, edge, a, sub));
  }
};

/** Small torn plates and girders. */
const debris = (g: G, seed: number, n: number, body: string, edge: string, a: number): void => {
  const r = mk(seed);
  for (let i = 0; i < n; i++) {
    const x = (r() * TW) | 0;
    const y = (r() * TH) | 0;
    const w = 4 + ((r() * 18) | 0);
    const slope = ((r() * 3) | 0) - 1;
    const thick = 2 + ((r() * 3) | 0);
    wrap(g, () => {
      for (let k = 0; k < w; k++) {
        const yy = y + Math.floor((k * slope) / 3);
        rect(g, x + k, yy, 1, thick + (k % 5 === 0 ? 2 : 0), body, a);
        rect(g, x + k, yy, 1, 1, edge, a * 0.5);
      }
    });
  }
};

const rocks = (g: G, seed: number, n: number, minS: number, maxS: number, a: number): void => {
  const r = mk(seed);
  for (let i = 0; i < n; i++) {
    const x = (i * TW) / n + r() * 30;
    const y = 10 + r() * 236;
    const s = minS + r() * (maxS - minS);
    const stretch = 1.1 + r() * 0.5;
    const sub = (r() * 1000) | 0;
    wrap(g, () => {
      // Neutral stone over an opaque black core: stands out in greyscale without competing with the bronze enemies.
      rock(g, x, y, s * stretch, s, P.boneDark, P.boneDark, P.void, a, sub, P.void);
      if (s < 12) return;
      const c = mk(sub + 1);
      for (let k = 0; k < 3; k++) {
        const cx = x + (c() - 0.5) * s, cy = y + (c() - 0.5) * s;
        line(g, cx, cy, cx + (c() - 0.5) * s * 0.8, cy + c() * s * 0.5, P.void, 0.8);
      }
    });
  }
};

/** Jagged rock hanging from the top edge (dir 1) or rising from the bottom (dir -1); `h` is its periodic depth. */
const cavern = (g: G, seed: number, h: (x: number) => number, dir: 1 | -1, body: string, rim: string, rimA: number): void => {
  const r = mk(seed);
  for (let x = 0; x < TW; x += 4) {
    const d = h(x) + ((r() * 7) | 0);
    const edge = dir > 0 ? d : TH - d;
    rect(g, x, dir > 0 ? 0 : edge, 4, d, body);
    rect(g, x, dir > 0 ? edge - 1 : edge, 4, 1, rim, rimA);
  }
};

/** Armoured round gate set into the rock: the silhouette of the fortress core's turret rings. */
const gunGate = (g: G, cx: number, cy: number, r: number): void => {
  const ring = (rad: number, thick: number, c: string, a: number): void => {
    const n = Math.ceil(rad * TAU);
    for (let k = 0; k < n; k++) {
      const an = (k / n) * TAU;
      rect(g, cx + Math.cos(an) * rad - thick / 2, cy + Math.sin(an) * rad - thick / 2, thick, thick, c, a);
    }
  };
  for (let y = -r; y <= r; y++) {
    const hw = Math.round(Math.sqrt(r * r - y * y));
    rect(g, cx - hw, cy + y, hw * 2 + 1, 1, STEEL.night);
  }
  ring(r, 6, STEEL.dusk, 1);
  ring(r + 3, 1, STEEL.smoke, 0.8);
  ring(r * 0.66, 3, STEEL.dusk, 1);
  ring(r * 0.32, 4, STEEL.smoke, 0.7);
  for (let k = 0; k < 8; k++) {
    const an = (k / 8) * TAU + 0.2;
    rect(g, cx + Math.cos(an) * r - 3, cy + Math.sin(an) * r - 3, 7, 7, STEEL.smoke, 0.85);
    rect(g, cx + Math.cos(an) * r - 1, cy + Math.sin(an) * r - 1, 2, 2, P.bronzeDark, 0.9);
    for (let d = r * 0.34; d < r * 0.64; d += 2) rect(g, cx + Math.cos(an) * d - 1, cy + Math.sin(an) * d - 1, 2, 2, STEEL.dusk);
  }
  rect(g, cx - 2, cy - 2, 5, 5, P.rustDark);
};

/** Scattered 1×2 window slits, so halls and decks read as inhabited. */
const windows = (g: G, seed: number, x: number, y: number, cols: number, rows: number, c: string, a: number): void => {
  const r = mk(seed);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (r() < 0.5) rect(g, x + i * 4, y + j * 5, 1, 2, c, a);
};

/** Cut-open hull section of a dead capital ship: decks, bulkheads, torn spars and hanging cables. */
const section = (g: G, x: number, y: number, w: number, decks: number, seed: number): void => {
  const r = mk(seed);
  rect(g, x, y, w, decks * 13, P.void, 0.8);
  for (let d = 0; d <= decks; d++) {
    const yy = y + d * 13;
    const l = (r() * 22) | 0, rr = (r() * 30) | 0;
    rect(g, x - l, yy, w + l + rr, 3, P.greenDark);
    rect(g, x - l, yy, w + l + rr, 1, P.green, 0.8);
    // Torn deck ends bend away.
    line(g, x + w + rr, yy, x + w + rr + 6 + r() * 9, yy + (r() - 0.4) * 12, P.greenDark, 1, 2);
    line(g, x - l, yy, x - l - 4 - r() * 8, yy + (r() - 0.5) * 10, P.greenDark, 1, 2);
    if (d === decks) break;
    for (let bx = x + 8; bx < x + w - 4; bx += 14) {
      if (r() < 0.25) continue;
      rect(g, bx, yy + 3, 2, 10, P.greenDark);
      if (r() < 0.5) vault(g, bx + 7, yy + 13, 7, 8, P.greenDark, 0.7);
    }
    if (r() < 0.7) windows(g, seed + d, x + 4 + r() * (w - 30), yy + 6, 6, 1, P.boneDark, 0.35);
    if (r() < 0.6) {
      const cx = x + r() * w, len = 8 + r() * 20;
      line(g, cx, yy + 3, cx + 5, yy + 3 + len, P.green, 0.55);
      line(g, cx + 5, yy + 3 + len, cx + 3, yy + 9 + len, P.green, 0.55);
    }
  }
};

/** Mining rig bolted onto a rock: derrick, platform, hut and winch chain. */
const rig = (g: G, x: number, y: number): void => {
  truss(g, x - 20, y, 44, 6, P.smoke, P.boneDark, 0.9);
  for (const dx of [-16, 2, 18]) line(g, x + dx, y + 5, x + dx - 4, y + 16, P.smoke, 0.9, 2);
  for (let k = 0; k < 28; k++) {
    const hw = Math.round(7 * (1 - k / 34));
    rect(g, x - 8 - hw, y - k, 1, 1, P.smoke);
    rect(g, x - 8 + hw, y - k, 1, 1, P.smoke);
    if (k % 7 === 0) line(g, x - 8 - hw, y - k, x - 8 + hw, y - k - 6, P.smoke, 0.8);
  }
  rect(g, x + 4, y - 11, 15, 11, P.dusk);
  rect(g, x + 4, y - 11, 15, 1, P.boneDark, 0.6);
  for (let k = 7; k < 18; k += 4) rect(g, x + k, y - 7, 1, 3, P.bronzeDark, 0.9);
  chain(g, x + 22, y + 6, 22, P.smoke, 0.8);
};

/** Square-toothed cog: ring, six spokes and hub. */
const cog = (g: G, cx: number, cy: number, r: number, c: string, edge: string, a: number): void => {
  const n = Math.ceil(r * TAU);
  for (let k = 0; k < n; k++) {
    const an = (k / n) * TAU;
    const out = Math.floor((k / n) * 16) & 1 ? r + 5 : r;
    line(g, cx + Math.cos(an) * (r - 5), cy + Math.sin(an) * (r - 5), cx + Math.cos(an) * out, cy + Math.sin(an) * out, c, a, 2);
    if (k % 2 === 0) rect(g, cx + Math.cos(an) * (r - 6), cy + Math.sin(an) * (r - 6), 1, 1, edge, a * 0.6);
  }
  for (let k = 0; k < 6; k++) {
    const an = (k / 6) * TAU + 0.3;
    line(g, cx, cy, cx + Math.cos(an) * (r - 4), cy + Math.sin(an) * (r - 4), c, a, 3);
  }
  rect(g, cx - 4, cy - 4, 10, 10, c, a);
  rect(g, cx - 1, cy - 1, 3, 3, P.void, a);
};

const BACKGROUNDS: Record<string, LayerDef[]> = {
  // Stage 1: orbit over the burning forge world. Factory-cathedrals stand on the planet's horizon.
  forge: [
    { speed: 3, draw: (g) => { base(g, P.void, '#3a150c', 70, 1); light(g, 380, 190, 130, P.rustDark, 0.5); } },
    {
      speed: 12, draw: (g, live) => {
        const h = ridge(2, 180, 8);
        light(g, 100, 172, 100, P.rust, 0.25);
        light(g, 390, 178, 120, P.rustDark, 0.6);
        // Smoke columns rising from the surface, drifting with height.
        const r = mk(5);
        for (let i = 0; i < 6; i++) {
          const x = Math.round((i * TW) / 6 + r() * 50);
          const n = 8 + ((r() * 6) | 0);
          wrap(g, () => {
            for (let k = 0; k < n; k++) rect(g, x + k * k * 0.5, h((x + TW) % TW) - 8 - k * 9, 7 + k * 2, 9, WARM.dusk, 0.34 * (1 - k / n));
          });
        }
        skyline(g, 6, 15, h, 12, 52, WARM.night, P.rustDark, P.bronzeDark, 1);
        // Cranes, conveyor bridges and sawtooth factory halls between the towers.
        for (let i = 0; i < 4; i++) {
          const x = 52 + i * 128;
          const y = h(x) + 4;
          const hx = x + 52;
          const hy = h(hx % TW);
          const up = (i % 2) * 7;
          wrap(g, () => {
            crane(g, x, y, 40 + (i % 3) * 9, i % 2 ? 34 : -30, 10 + (i % 3) * 6, WARM.night, P.rustDark, 1);
            rect(g, hx, hy - 14, 38, 18, WARM.night);
            for (let k = 0; k < 38; k += 8) spire(g, hx + k + 3, hy - 14, 8, 5, WARM.night);
            rect(g, hx, hy - 14, 38, 1, P.rustDark, 0.8);
            windows(g, 80 + i, hx + 3, hy - 10, 9, 2, P.bronze, 0.5);
            truss(g, hx - 34, hy - 24 - up, 40, 5, WARM.night, P.rustDark, 1);
            for (const px of [hx - 30, hx - 12]) rect(g, px, hy - 20 - up, 2, 22 + up, WARM.night);
          });
          live.push({ x: (hx + 7) % TW, y: hy - 20, kind: 'smoke', c: WARM.smoke }, { x: (hx + 31) % TW, y: hy - 20, kind: 'smoke', c: WARM.smoke });
        }
        ground(g, h, WARM.night, P.rust, 0.55);
        // Surface: terraces of the factory world and glowing lava fissures.
        for (let y = 193, step = 6; y < TH; y += step, step += 2) rect(g, 0, y, TW, 1, WARM.dusk, 0.7);
        for (let i = 0; i < 60; i++) rect(g, (r() * TW) | 0, (193 + r() * 60) | 0, 6 + ((r() * 18) | 0), 2 + ((r() * 4) | 0), WARM.dusk, 0.6);
        // Hive blocks and their window grids on the planet's surface.
        for (let i = 0; i < 26; i++) {
          const x = (r() * TW) | 0;
          const y = (200 + r() * 34) | 0;
          const n = 3 + ((r() * 6) | 0);
          wrap(g, () => {
            rect(g, x - 2, y - 3, n * 4 + 3, 10, WARM.night);
            rect(g, x - 2, y - 3, n * 4 + 3, 1, WARM.smoke, 0.8);
            windows(g, 300 + i, x, y - 1, n, 2, P.bronzeDark, 0.75);
          });
        }
        for (let i = 0; i < 16; i++) {
          let x = (r() * TW) | 0;
          let y = (197 + r() * 48) | 0;
          const seg: number[] = [];
          for (let k = 0; k < 6; k++) {
            const len = 4 + ((r() * 7) | 0);
            seg.push(x, y, len);
            x += len;
            y += ((r() * 5) | 0) - 2;
          }
          wrap(g, () => {
            for (let k = 0; k < seg.length; k += 3) {
              rect(g, seg[k], seg[k + 1] - 1, seg[k + 2], 3, P.rustDark, 0.45);
              rect(g, seg[k], seg[k + 1], seg[k + 2], 1, P.rust, 0.6);
            }
          });
        }
      },
    },
    {
      // Orbital shipyard: a half-plated hull hanging in its scaffold.
      speed: 22, draw: (g, live) => {
        const x = 40, y = 52;
        wrap(g, () => {
          truss(g, x, y - 22, 176, 8, WARM.dusk, WARM.smoke, 0.9);
          truss(g, x + 24, y + 28, 128, 6, WARM.dusk, WARM.smoke, 0.9);
          for (const dx of [28, 76, 148]) {
            rect(g, x + dx, y - 16, 2, 46, WARM.dusk, 0.9);
            line(g, x + dx, y - 14, x + dx + 22, y + 28, WARM.dusk, 0.7);
          }
          for (let k = 0; k < 128; k++) {
            const half = Math.round(Math.min(11, 2 + k * 0.18));
            if (k < 74) {
              rect(g, x + 26 + k, y + 8 - half, 1, half * 2, WARM.night);
              rect(g, x + 26 + k, y + 8 - half, 1, 1, P.rustDark, 0.9);
            } else if (k % 7 === 0) {
              rect(g, x + 26 + k, y + 8 - half, 2, half * 2, WARM.night); // bare frames, not yet plated
              rect(g, x + 26 + k, y + 8 - half, 1, half * 2, WARM.smoke, 0.8);
            }
          }
          pipe(g, x + 100, y + 8, 56, 2, WARM.night, WARM.smoke, 1, 14);
          windows(g, 81, x + 48, y + 6, 12, 1, P.bronzeDark, 0.9);
          crane(g, x + 176, y - 14, 20, -26, 18, WARM.dusk, WARM.smoke, 0.9);
          for (const dx of [8, 166]) chain(g, x + dx, y - 14, 26, WARM.dusk, 0.9);
          // A second, smaller gantry further along the tile.
          truss(g, 342, 78, 66, 6, WARM.dusk, WARM.smoke, 0.75);
          for (const dx of [346, 372, 402]) chain(g, dx, 84, 12 + (dx % 3) * 6, WARM.dusk, 0.75);
          rect(g, 362, 96, 24, 9, WARM.night, 0.9);
          rect(g, 362, 96, 24, 1, WARM.smoke, 0.8);
        });
        live.push({ x: x + 100, y: y + 1, kind: 'spark', c: P.bronzeLight }, { x: x + 124, y: y + 16, kind: 'spark', c: P.bronze });
      },
    },
    {
      speed: 38, draw: (g) => {
        const r = mk(4);
        for (let i = 0; i < 4; i++) {
          const x = Math.round((i * TW) / 4 + r() * 40);
          const w = 6 + ((r() * 6) | 0);
          const h = 34 + ((r() * 34) | 0);
          wrap(g, () => {
            rect(g, x, TH - h, w, h, P.void, 0.78);
            for (let y = TH - h; y < TH; y += 12) rect(g, x - 2, y, w + 4, 3, P.void, 0.78);
            spire(g, x + w / 2, TH - h, 4, 16, P.void, 0.78);
            for (let k = 0; k < 26; k++) rect(g, x + w + 2 + k, TH - h + 14 + k, 2, 1, P.void, 0.78);
            for (let y = TH - h + 5; y < TH; y += 12) rect(g, x + 2, y, 1, 1, P.rustDark, 0.7);
            // Sagging power line towards the neighbouring mast.
            for (let k = 0; k <= 70; k++) rect(g, x - k, TH - h + 5 + Math.sin((k / 70) * Math.PI) * 12, 1, 1, P.void, 0.7);
          });
        }
      },
    },
  ],
  refinery: [
    { speed: 3, draw: (g) => { base(g, P.void, '#2a120d', 50, 11); light(g, 256, 240, 190, P.rustDark, 0.45); } },
    {
      speed: 14, draw: (g, live) => {
        const r = mk(12);
        const h = ridge(13, 214, 4);
        skyline(g, 15, 13, () => 214, 30, 90, WARM.dusk, WARM.smoke, P.bronzeDark, 0.55);
        // Waisted cooling towers and a half-buried drive cog behind the stacks.
        for (const [cx, ht] of [[58, 78], [318, 96]]) {
          wrap(g, () => {
            for (let k = 0; k < ht; k++) {
              const hw = Math.round(14 + 29 * Math.pow(k / ht - 0.68, 2));
              rect(g, cx - hw, 214 - k, hw * 2, 1, WARM.night, 0.9);
              rect(g, cx - hw, 214 - k, 1, 1, WARM.smoke, 0.8);
              if (k % 14 === 0) rect(g, cx - hw, 214 - k, hw * 2, 1, WARM.dusk);
            }
          });
          live.push({ x: cx - 6, y: 212 - ht, kind: 'smoke', c: WARM.smoke }, { x: cx + 5, y: 212 - ht, kind: 'smoke', c: WARM.smoke });
        }
        wrap(g, () => cog(g, 196, 190, 38, WARM.dusk, WARM.smoke, 0.95));
        for (let i = 0; i < 8; i++) {
          const x = Math.round((i * TW) / 8 + r() * 20);
          const w = 9 + ((r() * 9) | 0);
          const top = 116 + ((r() * 60) | 0);
          light(g, x + (w >> 1), top - 6, 20, P.rust, 0.45);
          live.push({ x: (x + (w >> 1) - 1) % TW, y: top - 4, kind: 'flame', c: P.rust });
          if (i % 3 === 0) live.push({ x: (x + (w >> 1)) % TW, y: top - 8, kind: 'smoke', c: WARM.smoke });
          wrap(g, () => {
            rect(g, x, top, w, TH - top, WARM.night);
            rect(g, x + 2, top, 2, TH - top, WARM.dusk);
            for (let y = top; y < TH; y += 22) rect(g, x - 2, y, w + 4, 2, WARM.smoke, 0.7);
            for (let y = top + 4; y < 192; y += 3) rect(g, x + w - 3, y, 2, 1, WARM.smoke, 0.7); // ladder
            rect(g, x + 1, top - 2, w - 2, 2, P.rustDark);
          });
          if (i % 2) {
            const tx = x + 28;
            wrap(g, () => {
              // Storage tank with a stepped dome.
              for (let k = 0; k < 7; k++) rect(g, tx + k * 2, 188 - k, 34 - k * 4, 2, WARM.night);
              rect(g, tx, 189, 34, TH - 189, WARM.night);
              rect(g, tx, 189, 34, 1, WARM.smoke, 0.7);
              for (let k = 5; k < 34; k += 7) rect(g, tx + k, 190, 1, TH - 190, WARM.dusk, 0.9);
              for (let k = 2; k < 34; k += 4) rect(g, tx + k, 192, 1, 1, WARM.smoke);
              rect(g, tx + 16, 172, 2, 10, WARM.dusk);
              rect(g, tx + 16, 172, 16, 2, WARM.dusk);
            });
          }
        }
        ground(g, h, WARM.night, WARM.dusk, 1);
        // Pump houses under railed catwalks.
        for (const x of [96, 360]) {
          wrap(g, () => {
            truss(g, x, 160, 72, 5, WARM.dusk, WARM.smoke, 1);
            rect(g, x, 153, 72, 1, WARM.smoke, 0.8);
            for (let k = 0; k <= 72; k += 6) rect(g, x + k, 153, 1, 7, WARM.smoke, 0.6);
            for (const px of [x + 4, x + 66]) rect(g, px, 165, 2, 32, WARM.dusk);
            rect(g, x + 8, 176, 56, 20, WARM.night);
            rect(g, x + 8, 176, 56, 1, WARM.smoke, 0.8);
            windows(g, x, x + 12, 180, 12, 3, P.bronze, 0.4);
          });
        }
        // Pipe runs on trestles.
        for (const y of [197, 206]) {
          rect(g, 0, y, TW, 4, WARM.dusk);
          rect(g, 0, y, TW, 1, WARM.smoke, 0.7);
          for (let x = 8; x < TW; x += 32) rect(g, x, y - 1, 3, 6, WARM.smoke, 0.6);
        }
      },
    },
    {
      // Middle distance: gantry cranes with slung ladles and a riser pipe.
      speed: 24, draw: (g, live) => {
        for (let i = 0; i < 2; i++) {
          const x = 70 + i * 262;
          const y = 96 + i * 20;
          wrap(g, () => {
            crane(g, x, TH, 176 - i * 34, i ? -64 : 78, 34 + i * 20, WARM.night, WARM.smoke, 0.92);
            pipe(g, x + 96, 222, 70, 5, WARM.night, WARM.smoke, 0.92, 18);
            rect(g, x + 108, y, 5, 222 - y, WARM.night, 0.92);
            rect(g, x + 108, y, 1, 222 - y, WARM.smoke, 0.6);
            pipe(g, x + 108, y, 34, 5, WARM.night, WARM.smoke, 0.92, 12);
            rect(g, x + 104, 150, 13, 3, WARM.smoke, 0.7); // valve wheel
            rect(g, x + 110, 145, 1, 13, WARM.smoke, 0.7);
          });
          live.push({ x: x + 142, y: y + 2, kind: 'smoke', c: WARM.smoke }, { x: x + (i ? -51 : 62), y: TH - 134 + i * 54, kind: 'spark', c: P.bronze });
        }
      },
    },
    {
      speed: 40, draw: (g) => {
        const r = mk(14);
        rect(g, 0, 16, TW, 3, P.void, 0.75);
        rect(g, 0, 28, TW, 2, P.void, 0.6);
        for (let x = 0; x < TW; x += 16) for (let k = 0; k < 9; k++) rect(g, x + k, 19 + k, 2, 1, P.void, 0.65);
        for (let i = 0; i < 6; i++) {
          const x = Math.round((i * TW) / 6 + r() * 20);
          const len = 18 + ((r() * 36) | 0);
          wrap(g, () => {
            for (let y = 30; y < 30 + len; y += 4) rect(g, x + ((y >> 2) & 1), y, 2, 3, P.void, 0.75);
            rect(g, x - 3, 31 + len, 8, 3, P.void, 0.75);
            rect(g, x + 40, TH - 30, 4, 30, P.void, 0.75);
          });
        }
      },
    },
  ],
  // Stage 2: the graveyard of the fallen fleet.
  wreckfield: [
    { speed: 3, draw: (g) => { base(g, P.void, '#0f1b19', 90, 21); light(g, 150, 100, 150, P.greenDark, 0.6); light(g, 400, 180, 120, P.greenDark, 0.4); } },
    { speed: 12, draw: (g) => { hulks(g, 22, 4, 1.4, 2.1, P.greenDark, P.green, 0.65); debris(g, 24, 26, P.greenDark, P.green, 0.6); } },
    {
      // A capital ship cut open lengthwise, a drifting saint and loose anchor chains.
      speed: 22, draw: (g, live) => {
        wrap(g, () => {
          section(g, 52, 150, 104, 5, 91);
          section(g, 318, 34, 62, 3, 92);
          truss(g, 160, 176, 58, 7, P.greenDark, P.green, 0.9);
          for (const x of [70, 104, 138]) {
            spire(g, x, 150, 7, 20 + (x % 3) * 9, P.greenDark);
            rect(g, x - 5, 143, 11, 2, P.green, 0.6);
          }
          statue(g, 270, 176, 62, P.greenDark, P.green, 1);
          line(g, 258, 177, 266, 183, P.greenDark, 1, 3);
          line(g, 274, 176, 283, 190, P.greenDark, 1, 3); // snapped plinth
          for (let k = 0; k < 130; k += 7) {
            const y = 66 + Math.sin((k / 130) * Math.PI) * 34 + k * 0.25;
            rect(g, 386 + k, y, 5, 1, P.green, 0.6);
            rect(g, 391 + k, y - 1, 2, 3, P.green, 0.6);
          }
        });
        live.push({ x: 158, y: 163, kind: 'spark', c: P.greenLight }, { x: 180, y: 182, kind: 'spark', c: P.boneDark }, { x: 316, y: 62, kind: 'spark', c: P.greenLight }, { x: 120, y: 148, kind: 'smoke', c: P.green });
      },
    },
    {
      speed: 36, draw: (g) => {
        debris(g, 23, 15, P.void, P.green, 0.7);
        // Torn spars reaching in from the edges.
        const r = mk(25);
        for (let i = 0; i < 5; i++) {
          const x = (i * TW) / 5 + r() * 40;
          const top = i % 2 === 0;
          const y0 = top ? 0 : TH;
          const y1 = top ? 40 + r() * 22 : TH - 40 - r() * 22;
          const lean = 18 + r() * 24;
          wrap(g, () => {
            line(g, x, y0, x + lean, y1, P.void, 0.85, 4);
            line(g, x + 16, y0, x + lean, y1, P.void, 0.85, 2);
            for (let k = 1; k < 4; k++) line(g, x + (lean * k) / 4, y0 + ((y1 - y0) * k) / 4, x + 16 + ((lean - 16) * (k + 1)) / 4, y0 + ((y1 - y0) * (k + 1)) / 4, P.void, 0.85);
            line(g, x + lean, y1, x + lean + 7, y1 + (top ? 3 : -9), P.void, 0.85, 2);
            line(g, x, y0, x + lean, y1, P.green, 0.3);
          });
        }
      },
    },
  ],
  wreck_core: [
    { speed: 3, draw: (g) => { base(g, P.void, '#101a14', 60, 31); light(g, 256, 118, 150, P.greenDark, 0.75); } },
    {
      speed: 14, draw: (g, live) => {
        // Inside a dead flagship: broken rib vaults and decks.
        hulks(g, 32, 3, 1.1, 1.6, P.night, P.green, 0.7);
        // Between the ribs, in turns: shrine niches over riveted bulkheads, broken lancets over organ conduits.
        for (let i = 0; i < 4; i++) {
          const x = i * 128;
          wrap(g, () => {
            if (i % 2) {
              const t = mk(110 + i);
              for (let k = 0; k < 7; k++) {
                const ph = 40 + Math.round(30 * Math.sin((k / 6) * Math.PI)) - (t() < 0.3 ? 26 : 0);
                rect(g, x - 20 + k * 6, 232 - ph, 4, ph, P.greenDark, 0.8);
                rect(g, x - 20 + k * 6, 232 - ph, 4, 1, P.green, 0.8);
              }
              rect(g, x - 24, 196, 48, 3, P.night);
              for (const dx of [-12, 12]) {
                vault(g, x + dx, 106, 18, 66, P.greenDark, 0.9);
                vault(g, x + dx, 104, 12, 60, P.void, 0.85);
                rect(g, x + dx, 50, 1, 54, P.greenDark);
                for (let y = 64; y < 104; y += 10) rect(g, x + dx - 6, y, 13, 1, P.greenDark);
              }
              line(g, x + 7, 66, x + 17, 82, P.green, 0.6);
            } else {
              vault(g, x, 160, 34, 90, P.greenDark, 0.9);
              vault(g, x, 158, 26, 82, P.void, 0.85);
              statue(g, x, 158, 56, P.greenDark, P.green, 0.8);
              for (const dy of [168, 190]) {
                rect(g, x - 26, dy, 52, 18, P.greenDark, 0.7);
                rect(g, x - 26, dy, 52, 1, P.green, 0.5);
                for (let k = -22; k <= 22; k += 7) { rect(g, x + k, dy + 3, 1, 1, P.green, 0.7); rect(g, x + k, dy + 14, 1, 1, P.green, 0.7); }
              }
            }
          });
          live.push({ x: x + 100, y: 40 + ((i * 53) % 150), kind: 'spark', c: P.greenLight });
        }
        for (let i = 0; i < 4; i++) {
          const x = i * 128 + 64;
          wrap(g, () => {
            for (let y = 24; y < 234; y += 3) {
              if (i === 2 && y > 80 && y < 150) continue;
              const off = Math.round(30 * Math.pow(Math.abs(y - 129) / 105, 2));
              for (const side of [-1, 1]) {
                rect(g, x + side * (46 - off) - 3, y, 6, 3, P.night, 0.95);
                rect(g, x + side * (46 - off) - 3, y, 1, 3, P.green, 0.35);
              }
            }
          });
        }
        for (const y of [18, 232]) {
          rect(g, 0, y, TW, 7, P.night);
          rect(g, 0, y, TW, 1, P.green, 0.4);
          for (let x = 0; x < TW; x += 24) rect(g, x, y + 2, 10, 3, P.void);
        }
        debris(g, 33, 18, P.dusk, P.green, 0.45);
      },
    },
    {
      // Middle distance: ruptured coolant mains and a fallen keel girder.
      speed: 24, draw: (g, live) => {
        wrap(g, () => {
          pipe(g, 20, 58, 150, 6, P.night, P.green, 0.85, 26);
          pipe(g, 196, 58, 40, 6, P.night, P.green, 0.85, 26);
          line(g, 170, 60, 182, 74, P.night, 0.9, 4);
          for (const x of [36, 96, 214]) chain(g, x, 24, 34, P.night, 0.9);
          pipe(g, 270, 196, 180, 4, P.night, P.green, 0.8, 20);
          pipe(g, 288, 204, 150, 3, P.night, P.green, 0.8, 34);
          for (let x = 296; x < 430; x += 44) rect(g, x, 190, 4, 42, P.night, 0.9);
          line(g, 232, 232, 330, 150, P.night, 0.95, 3);
          line(g, 248, 232, 346, 150, P.night, 0.95, 3);
          line(g, 232, 232, 330, 150, P.green, 0.4);
          for (let k = 0; k < 6; k++) line(g, 232 + k * 16, 232 - k * 14, 264 + k * 16, 218 - k * 14, P.night, 0.95, 2);
        });
        live.push({ x: 172, y: 70, kind: 'smoke', c: P.green }, { x: 194, y: 63, kind: 'spark', c: P.greenLight }, { x: 340, y: 152, kind: 'spark', c: P.boneDark });
      },
    },
    {
      speed: 40, draw: (g) => {
        debris(g, 34, 12, P.void, P.greenDark, 0.8);
        const r = mk(35);
        for (let i = 0; i < 6; i++) {
          const x = (i * TW) / 6 + r() * 30;
          const len = 24 + r() * 50;
          wrap(g, () => { for (let k = 0; k < len; k += 2) rect(g, x + 5 * Math.sin(k / 11), k, 2, 2, P.void, 0.75); });
        }
      },
    },
  ],
  // Stage 3: asteroid field in front of the fortress, then its walls.
  asteroids: [
    { speed: 3, draw: (g) => { base(g, P.void, '#0e1a22', 110, 41); light(g, 300, 80, 150, STEEL.dusk, 0.28); light(g, 90, 200, 110, P.bronzeDark, 0.18); } },
    { speed: 12, draw: (g) => rocks(g, 42, 8, 10, 26, 0.19) },
    {
      // The mining works that feed the fortress: rigs on big rocks, an ore conveyor and a dead hauler.
      speed: 22, draw: (g, live) => {
        wrap(g, () => {
          line(g, 112, 176, 330, 82, STEEL.smoke, 0.8);
          line(g, 112, 182, 330, 88, STEEL.smoke, 0.8);
          for (let k = 8; k < 210; k += 26) {
            rect(g, 112 + k, 178 - k * 0.43, 7, 5, STEEL.smoke, 0.95);
            rect(g, 112 + k, 178 - k * 0.43, 7, 1, STEEL.rock, 0.6);
          }
          for (let k = 0; k < 4; k++) {
            const x = 188 + k * 19, y = 44 + k;
            rect(g, x, y, 16, 12, STEEL.dusk, 0.95);
            rect(g, x, y, 16, 1, STEEL.rock, 0.5);
            rect(g, x + 5, y + 3, 1, 8, P.void);
            rect(g, x + 11, y + 3, 1, 8, P.void);
            rect(g, x + 16, y + 6, 3, 2, STEEL.dusk, 0.95);
          }
          spire(g, 270, 48, 8, 14, STEEL.dusk, 0.95);
          for (let k = 0; k < 72; k += 7) {
            rect(g, 392 + k, 196 - k * 0.5, 5, 1, STEEL.smoke, 0.8);
            rect(g, 397 + k, 195 - k * 0.5, 2, 3, STEEL.smoke, 0.8);
          }
          rock(g, 478, 154, 13, 10, STEEL.rock, STEEL.rock, P.void, 0.28, 7, P.void);
        });
        for (const [x, y, s] of [[104, 190, 34], [340, 92, 28]]) {
          const top = y - Math.round(s * 0.7);
          wrap(g, () => {
            rock(g, x, y, s * 1.4, s * 0.7, STEEL.rock, STEEL.rock, P.void, 0.2, x, P.void);
            rig(g, x + 4, top);
          });
          live.push({ x: x - 5, y: top - 29, kind: 'flame', c: P.greenLight }, { x: x + 26, y: top + 30, kind: 'spark', c: P.bronze });
        }
      },
    },
    { speed: 36, draw: (g) => rocks(g, 43, 11, 3, 8, 0.28) },
  ],
  // Inside the hollowed asteroid: cold violet stone, round gates and iron bracing — no spires, unlike stage 1.
  fortress: [
    { speed: 3, draw: (g) => { base(g, P.void, '#13222c', 0, 51); light(g, 256, 108, 190, STEEL.smoke, 0.6); } },
    {
      speed: 14, draw: (g, live) => {
        // Bastion wall behind the gates: crenellations, ashlar and arrow slits.
        for (let x = 0; x < TW; x += 64) {
          const top = 92 + ((x / 64) % 3) * 14;
          rect(g, x, top, 64, 188 - top, STEEL.night, 0.7);
          for (let k = 0; k < 64; k += 12) rect(g, x + k, top - 5, 7, 5, STEEL.night, 0.7);
          rect(g, x, top, 64, 1, STEEL.smoke, 0.8);
          for (let y = top + 8, row = 0; y < 184; y += 11, row++) {
            rect(g, x, y, 64, 1, P.void, 0.5);
            for (let bx = (row & 1) * 8; bx < 64; bx += 16) rect(g, x + bx, y - 7, 1, 7, P.void, 0.5);
          }
          for (let k = 10; k < 60; k += 16) {
            rect(g, x + k, top + 18, 2, 7, P.void);
            rect(g, x + k, top + 25, 2, 1, STEEL.smoke);
          }
        }
        for (let i = 0; i < 3; i++) {
          const x = Math.round((i * TW) / 3 + 60);
          wrap(g, () => gunGate(g, x, i === 1 ? 128 : 104, i === 1 ? 58 : 42));
        }
        cavern(g, 52, ridge(53, 30, 9), 1, STEEL.night, STEEL.smoke, 0.75);
        cavern(g, 54, ridge(55, 34, 10), -1, STEEL.night, STEEL.smoke, 0.75);
        // Guardians in niches and cogs of the ring drive between the gates.
        for (const x of [146, 316]) {
          wrap(g, () => {
            vault(g, x, 188, 34, 82, STEEL.smoke, 0.75);
            vault(g, x, 188, 28, 77, P.void, 0.9);
            statue(g, x, 188, 66, STEEL.dusk, STEEL.smoke, 1);
            for (const dx of [-26, 26]) banner(g, x + dx, 112, 9, 34, STEEL.dusk, STEEL.smoke, 0.95);
            for (const dx of [-19, 19]) rect(g, x + dx - 2, 170, 5, 2, P.bronzeDark);
          });
          for (const dx of [-19, 19]) live.push({ x: x + dx - 1, y: 167, kind: 'flame', c: P.bronze });
        }
        wrap(g, () => {
          cog(g, 452, 160, 22, STEEL.dusk, STEEL.smoke, 1);
          cog(g, 488, 176, 13, STEEL.dusk, STEEL.smoke, 1);
        });
        // Iron decks bolted onto the rock.
        for (const y of [48, 188]) {
          rect(g, 0, y, TW, 6, STEEL.dusk);
          rect(g, 0, y, TW, 1, STEEL.smoke, 0.8);
          for (let x = 6; x < TW; x += 16) rect(g, x, y + 2, 2, 2, P.bronzeDark, 0.8);
          for (let x = 0; x < TW; x += 32) for (let k = 0; k < 16; k++) rect(g, x + k, y + (y < 128 ? -k : 6 + k), 2, 1, STEEL.dusk);
        }
        for (const x of [20, 236, 404]) live.push({ x, y: 187, kind: 'smoke', c: STEEL.smoke });
      },
    },
    {
      // Middle distance: wall guns on brackets, counterweights on chains and slack ammunition belts.
      speed: 24, draw: (g) => {
        for (let i = 0; i < 3; i++) {
          const x = Math.round((i * TW) / 3) + 24;
          const up = i % 2 === 0;
          const y = up ? 52 : 196;
          wrap(g, () => {
            rect(g, x, up ? 20 : y, 6, up ? y - 20 : TH - y, STEEL.night, 0.95);
            rect(g, x - 8, y - 7, 24, 15, STEEL.night);
            rect(g, x - 8, y - 7, 24, 1, STEEL.smoke);
            for (let k = -5; k < 15; k += 6) rect(g, x + k, y - 4, 1, 1, P.bronzeDark);
            for (const dy of [-4, 2]) {
              rect(g, x - 34, y + dy, 26, 3, STEEL.night);
              rect(g, x - 34, y + dy, 26, 1, STEEL.smoke);
              rect(g, x - 37, y + dy - 1, 4, 5, STEEL.night);
            }
            const cx = x + 66;
            const len = 36 + i * 13;
            chain(g, cx, 22, len, STEEL.smoke, 0.75);
            rect(g, cx - 6, 22 + len, 13, 11, STEEL.night);
            rect(g, cx - 6, 22 + len, 13, 1, STEEL.smoke);
            for (let k = 0; k <= 80; k += 3) {
              const by = 214 + Math.sin((k / 80) * Math.PI) * 10;
              rect(g, x + 84 + k, by, 2, 4, STEEL.night, 0.95);
              rect(g, x + 84 + k, by, 2, 1, STEEL.smoke, 0.9);
            }
          });
        }
      },
    },
    {
      speed: 38, draw: (g) => {
        cavern(g, 56, ridge(57, 10, 5), 1, P.void, STEEL.dusk, 0.8);
        cavern(g, 58, ridge(59, 12, 6), -1, P.void, STEEL.dusk, 0.8);
        for (let i = 0; i < 4; i++) {
          const x = i * 128 + 30;
          rect(g, x, 0, 12, 40, P.void, 0.75);
          rect(g, x - 5, 36, 22, 7, P.void, 0.75);
          rect(g, x + 64, TH - 40, 12, 40, P.void, 0.75);
          rect(g, x + 59, TH - 43, 22, 7, P.void, 0.75);
        }
      },
    },
  ],
  // Stage 4: along the hull of the cathedral ship, then through its nave.
  cathedral_hull: [
    { speed: 3, draw: (g) => { base(g, '#0d0a16', '#1c1226', 60, 61); } },
    {
      speed: 14, draw: (g, live) => {
        const r = mk(62);
        rect(g, 0, 0, TW, TH, P.dusk, 0.6);
        for (let y = 0; y < TH; y += 18) {
          rect(g, 0, y, TW, 1, P.night);
          for (let x = (y / 18) & 1 ? 16 : 0; x < TW; x += 32) rect(g, x, y, 1, 18, P.night, 0.8);
        }
        for (let i = 0; i < 4; i++) {
          const x = i * 128;
          // Buttress pier with pinnacle.
          rect(g, x + 4, 30, 18, TH - 30, P.night);
          rect(g, x + 4, 30, 1, TH - 30, P.smoke, 0.6);
          spire(g, x + 13, 30, 18, 26, P.night);
          for (let y = 52; y < TH; y += 44) {
            rect(g, x + 1, y, 24, 4, P.night);
            rect(g, x + 1, y, 24, 1, P.smoke, 0.7);
          }
          // Triple lancet windows over an arcade.
          for (let k = 0; k < 3; k++) {
            const wx = x + 50 + k * 24;
            const h = k === 1 ? 88 : 68;
            vault(g, wx, 168, 19, h + 6, P.smoke, 0.65);
            vault(g, wx, 166, 15, h, P.night);
            vault(g, wx, 163, 11, h - 8, (i + k) % 2 ? P.greenDark : P.bronzeDark, 0.36);
            rect(g, wx, 163 - h + 16, 1, h - 16, P.night);
            for (let y = 119; y < 160; y += 11) rect(g, wx - 5, y, 11, 1, P.night);
          }
          rect(g, x + 36, 172, 76, 5, P.night);
          rect(g, x + 36, 172, 76, 1, P.smoke, 0.8);
          for (let ax = x + 42; ax < x + 110; ax += 10) vault(g, ax, 202, 7, 20, P.night);
        }
        // Rivet lines, a saint and a gargoyle on every pier, a blind gallery and vent hatches.
        for (let y = 3; y < TH; y += 36) for (let x = 5; x < TW; x += 8) rect(g, x, y, 1, 1, P.smoke, 0.8);
        for (let i = 0; i < 4; i++) {
          const x = i * 128;
          statue(g, x + 13, 140, 40, P.dusk, P.smoke, 1);
          rect(g, x + 4, 140, 18, 3, P.smoke, 0.8);
          line(g, x + 22, 54, x + 34, 58, P.night, 1, 3);
          rect(g, x + 33, 56, 5, 3, P.night);
          rect(g, x + 34, 59, 1, 3, P.night);
          rect(g, x + 22, 53, 12, 1, P.smoke, 0.8);
          for (let ax = x + 44; ax < x + 116; ax += 12) {
            vault(g, ax, 62, 9, 24, P.smoke, 0.55);
            vault(g, ax, 62, 7, 22, P.night);
          }
          rect(g, x + 36, 62, 84, 3, P.night);
          rect(g, x + 36, 62, 84, 1, P.smoke, 0.8);
          for (let k = 0; k < 5; k++) rect(g, x + 56 + k * 10, 190, 6, 12, P.void, 0.7);
          live.push({ x: x + 74 + (i % 2) * 24, y: 150 - (i % 3) * 12, kind: 'flame', c: P.bronzeDark });
        }
        // Torn plating with the frames showing behind.
        for (const [bx, by] of [[150, 74], [404, 180]]) {
          for (let k = 0; k < 26; k++) rect(g, bx + k * 2, by + ((r() * 6) | 0), 2, 8 + ((r() * 14) | 0), P.void, 0.95);
          for (let k = 5; k < 52; k += 11) rect(g, bx + k, by + 2, 2, 20, P.rustDark, 0.6);
          line(g, bx, by + 12, bx + 52, by + 9, P.rustDark, 0.8);
          live.push({ x: bx + 38, y: by + 10, kind: 'spark', c: P.bronze }, { x: bx + 14, y: by + 6, kind: 'smoke', c: P.smoke });
        }
        for (const y of [212, 224]) pipe(g, 0, y, TW, 4, P.night, P.smoke, 1);
        for (let i = 0; i < 14; i++) rect(g, (r() * TW) | 0, (r() * TH) | 0, 2, 5 + ((r() * 12) | 0), P.rustDark, 0.3);
      },
    },
    {
      // Middle distance: flying buttresses standing off the hull, with hanging war banners.
      speed: 24, draw: (g) => {
        for (let i = 0; i < 2; i++) {
          const x = i * 256 + 96;
          wrap(g, () => {
            rect(g, x, 66, 12, TH - 66, P.void, 0.82);
            rect(g, x, 66, 1, TH - 66, P.smoke, 0.8);
            spire(g, x + 6, 66, 12, 34, P.void, 0.82);
            rect(g, x - 3, 66, 18, 3, P.smoke, 0.8);
            for (let k = 1; k <= 64; k++) {
              const t = k / 64;
              rect(g, x - k, 90 + t * 16, 1, 5, P.void, 0.82); // straight coping
              rect(g, x - k, 90 + t * 16, 1, 1, P.smoke, 0.7);
              rect(g, x - k, 104 + t * t * 74, 1, 4, P.void, 0.82); // arch below
              rect(g, x - k, 104 + t * t * 74, 1, 1, P.smoke, 0.45);
              if (k % 11 === 5) rect(g, x - k, 95 + t * 16, 2, Math.max(0, 9 + t * t * 74 - t * 16), P.void, 0.82);
            }
            rect(g, x - 72, 104, 8, TH - 104, P.void, 0.82);
            rect(g, x - 72, 104, 1, TH - 104, P.smoke, 0.7);
            spire(g, x - 68, 104, 8, 18, P.void, 0.82);
            line(g, x + 12, 108 + i * 24, x + 40, 108 + i * 24, P.void, 0.9, 2);
            banner(g, x + 30, 112 + i * 24, 13, 44, i ? P.greenDark : P.rustDark, P.bronzeDark, 0.8);
          });
        }
      },
    },
    {
      speed: 40, draw: (g) => {
        for (let i = 0; i < 4; i++) {
          const x = i * 128 + 40;
          spire(g, x, TH, 18, 62, P.void, 0.75);
          rect(g, x - 9, TH - 22, 19, 3, P.void, 0.75);
          for (let y = 0; y < 30 + (i % 2) * 18; y += 4) rect(g, x + 60 + ((y >> 2) & 1), y, 2, 3, P.void, 0.75);
        }
      },
    },
  ],
  cathedral_nave: [
    { speed: 3, draw: (g) => { base(g, '#0b0612', '#1a0f20', 0, 71); light(g, 256, 110, 200, P.rustDark, 0.5); } },
    {
      speed: 12, draw: (g, live) => {
        const glass = [P.greenDark, P.rustDark, P.bronzeDark];
        // Six bays per tile (512 / 6 is not whole, so positions are rounded; wrap() closes the seam).
        for (let i = 0; i < 6; i++) {
          const x = Math.round(43 + (i * TW) / 6);
          // Great arch with a lancet window and tracery.
          vault(g, x, 202, 66, 160, P.dusk, 0.9);
          vault(g, x, 202, 58, 152, P.night);
          vault(g, x, 188, 36, 112, P.smoke, 0.55);
          vault(g, x, 186, 32, 107, glass[i % 3], 0.46);
          rect(g, x, 96, 1, 90, P.night);
          for (const dx of [-8, 8]) rect(g, x + dx, 118, 1, 68, P.night);
          for (let y = 128; y < 186; y += 13) rect(g, x - 16, y, 33, 1, P.night);
          // Column between the arches, with capital and (every other bay) a banner.
          wrap(g, () => {
            const cx = x + 42;
            rect(g, cx - 4, 70, 9, 132, P.dusk);
            rect(g, cx - 4, 70, 1, 132, P.smoke, 0.7);
            rect(g, cx - 7, 70, 15, 4, P.smoke, 0.7);
            spire(g, cx, 70, 9, 34, P.dusk, 0.9);
            if (i % 2) banner(g, cx, 84, 11, 40, P.rustDark, P.bronzeDark, 0.75);
            else {
              statue(g, cx, 156, 46, P.night, P.smoke, 1);
              rect(g, cx - 7, 156, 15, 3, P.smoke, 0.7);
            }
          });
        }
        // Triforium gallery with small saints under the vault.
        rect(g, 0, 21, TW, 21, P.night, 0.9);
        for (let x = 8; x < TW; x += 16) {
          vault(g, x, 42, 11, 19, P.smoke, 0.6);
          vault(g, x, 42, 9, 17, P.void, 0.8);
          if ((x >> 4) % 4 === 1) statue(g, x, 42, 15, P.smoke, P.boneDark, 0.4);
        }
        for (const y of [20, 42]) {
          rect(g, 0, y, TW, 2, P.dusk);
          rect(g, 0, y, TW, 1, P.smoke, 0.8);
        }
        rect(g, 0, 202, TW, TH - 202, P.night);
        rect(g, 0, 202, TW, 1, P.smoke, 0.8);
        // Floor tiles in perspective: rows grow towards the viewer.
        for (let y = 206, step = 4; y < TH; y += step, step += 3) rect(g, 0, y, TW, 1, P.dusk, 0.8);
        for (let x = 0; x <= TW + 32; x += 32) for (let y = 203; y < TH; y++) rect(g, x - ((y - 203) >> 1), y, 1, 1, P.dusk, 0.6);
        // Tombs and votive candle racks along the wall, in turns.
        for (let i = 0; i < 6; i++) {
          const x = Math.round(43 + (i * TW) / 6);
          if (i % 2) {
            rect(g, x - 18, 193, 37, 12, P.dusk);
            rect(g, x - 20, 191, 41, 2, P.smoke);
            rect(g, x - 10, 187, 22, 4, P.dusk);
            rect(g, x - 14, 186, 5, 5, P.dusk);
            for (let k = -14; k < 16; k += 7) vault(g, x + k, 203, 4, 7, P.void, 0.8);
          } else {
            rect(g, x - 13, 200, 27, 2, P.smoke);
            for (const dx of [-11, 11]) rect(g, x + dx, 201, 2, 7, P.smoke);
            for (let k = -10; k <= 10; k += 5) {
              const ch = 3 + ((k + 10) % 3);
              rect(g, x + k, 200 - ch, 2, ch, P.boneDark, 0.55);
              if (k % 10 === 0) live.push({ x: x + k, y: 198 - ch, kind: 'flame', c: P.bronze });
            }
          }
        }
      },
    },
    {
      // Middle distance: censers and chandeliers hanging on long chains.
      speed: 24, draw: (g, live) => {
        for (let i = 0; i < 4; i++) {
          const x = i * 128 + 88;
          const len = i % 2 ? 40 : 62;
          wrap(g, () => {
            chain(g, x, 0, len, P.void, 0.9);
            if (i % 2) {
              for (const dx of [-19, 19]) line(g, x, len - 12, x + dx, len + 8, P.void, 0.9);
              truss(g, x - 21, len + 8, 43, 5, P.void, P.bronzeDark, 0.9);
              for (let k = -20; k <= 20; k += 8) rect(g, x + k, len + 3, 2, 5, P.boneDark, 0.45);
              rect(g, x - 1, len + 13, 3, 9, P.void, 0.9);
            } else {
              spire(g, x, len + 6, 13, 7, P.void, 0.92);
              rect(g, x - 7, len + 6, 15, 8, P.void, 0.92);
              rect(g, x - 7, len + 6, 15, 1, P.bronzeDark, 0.9);
              for (let k = -4; k <= 4; k += 4) rect(g, x + k, len + 9, 1, 3, P.bronzeDark, 0.9);
              rect(g, x - 3, len + 14, 7, 3, P.void, 0.92);
            }
          });
          if (i % 2) for (const dx of [-12, 12]) live.push({ x: x + dx, y: len + 1, kind: 'flame', c: P.bronze });
          else live.push({ x, y: len - 1, kind: 'smoke', c: P.smoke });
        }
      },
    },
    {
      speed: 38, draw: (g) => {
        for (let i = 0; i < 4; i++) {
          const x = i * 128 + 36;
          rect(g, x, 0, 16, TH, P.void, 0.72);
          for (const y of [0, TH - 9]) rect(g, x - 4, y, 24, 9, P.void, 0.72);
          // Springing of the vault.
          for (let k = 0; k < 28; k++) {
            const depth = Math.round((28 - k) * (28 - k) * 0.03);
            rect(g, x - 5 - k, 9, 1, depth, P.void, 0.72);
            rect(g, x + 20 + k, 9, 1, depth, P.void, 0.72);
          }
        }
      },
    },
  ],
};

// ---- Extra depth for every background: a far layer (nebula + distant silhouettes) and a fast dust layer.
// Kept dark and low-alpha; dust is short streaks in non-bullet colours, so nothing reads as a bullet.

type Sil = 'ships' | 'hulks' | 'keep' | 'spires' | 'none';
interface Extra { neb: string[]; sil: Sil; silC: string; edge?: string; dust: string; seed: number }

const EXTRAS: Record<string, Extra> = {
  forge: { neb: [P.rustDark, P.bronzeDark], sil: 'ships', silC: P.dusk, dust: P.bronze, seed: 101 },
  refinery: { neb: [P.rustDark, P.dusk], sil: 'ships', silC: P.dusk, dust: P.bronze, seed: 111 },
  wreckfield: { neb: [P.greenDark, P.greenDark], sil: 'hulks', silC: P.greenDark, edge: P.green, dust: P.boneDark, seed: 121 },
  wreck_core: { neb: [P.greenDark, P.night], sil: 'none', silC: P.greenDark, dust: P.greenLight, seed: 131 },
  asteroids: { neb: [P.rustDark, P.bronzeDark], sil: 'keep', silC: P.night, edge: P.dusk, dust: P.boneDark, seed: 141 },
  fortress: { neb: [P.rustDark, P.dusk], sil: 'keep', silC: P.dusk, dust: P.bronzeDark, seed: 151 },
  cathedral_hull: { neb: [P.dusk, P.bronzeDark], sil: 'spires', silC: P.night, dust: P.boneDark, seed: 161 },
  cathedral_nave: { neb: [P.rustDark, P.dusk], sil: 'spires', silC: P.night, dust: P.boneDark, seed: 171 },
};

const farLayer = (g: G, e: Extra): void => {
  const r = mk(e.seed);
  const edge = e.edge ?? P.smoke;
  // Nebula bands: dithered light strung along a slow sine.
  for (let i = 0; i < 6; i++) {
    const x = (i / 6) * TW + r() * 40;
    const y = TH * (0.3 + 0.25 * Math.sin((TAU * 2 * i) / 6) + r() * 0.2);
    light(g, x, y, 44 + ((r() * 6) | 0) * 10, e.neb[i % e.neb.length], 0.24 + r() * 0.12);
  }
  if (e.sil === 'ships' || e.sil === 'hulks') {
    // Distant cathedral ships: the home fleet (intact) or the fallen one (broken).
    for (let i = 0; i < 5; i++) {
      const x = (i * TW) / 5 + r() * 60;
      const y = 28 + r() * TH * 0.48;
      const s = 0.5 + r() * 0.6;
      const tilt = e.sil === 'hulks' ? (r() - 0.5) * 0.9 : 0;
      const sub = (r() * 1000) | 0;
      wrap(g, () => ruinShip(g, x, y, s, tilt, e.silC, edge, 0.75, sub, e.sil === 'ships'));
    }
  } else if (e.sil === 'keep') {
    // Fortresses on far rocks.
    for (let i = 0; i < 2; i++) {
      const x = 110 + i * 250 + ((r() * 40) | 0);
      const y = 130 + ((r() * 40) | 0);
      const sub = (r() * 1000) | 0;
      wrap(g, () => {
        const t = mk(sub);
        for (let k = -3; k <= 3; k++) tower(g, x + k * 12 - 4, y + 6, 7 + ((t() * 5) | 0), 14 + ((t() * 14) | 0) + (3 - Math.abs(k)) * 8, e.silC, edge, P.bronzeDark, 0.85, sub + k);
        // Curtain wall with flying struts down to the rock.
        rect(g, x - 44, y - 2, 88, 9, e.silC, 0.85);
        for (let k = -44; k < 44; k += 6) rect(g, x + k, y - 5, 3, 3, e.silC, 0.85);
        for (const side of [-1, 1]) line(g, x + side * 30, y - 20, x + side * 58, y + 12, e.silC, 0.85, 2);
        rock(g, x, y + 16, 60, 18, e.silC, edge, P.night, 0.85, sub);
      });
    }
  } else if (e.sil === 'spires') {
    skyline(g, e.seed + 3, 16, () => TH, 70, 190, e.silC, P.dusk, P.bronzeDark, 0.8);
  }
};

const dustLayer = (g: G, e: Extra): void => {
  const r = mk(e.seed + 7);
  for (let i = 0; i < 50; i++) rect(g, (r() * TW) | 0, (r() * TH) | 0, 3 + ((r() * 4) | 0), 1, e.dust, 0.1 + r() * 0.14);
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
  live: Live[];
  /** One sprite per live detail, created with the layer and only moved afterwards. */
  dots: Sprite[];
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
  private time = 0;

  private build(id: string): BgSet {
    const defs = BACKGROUNDS[id] ?? BACKGROUNDS.forge;
    const root = new Container();
    const layers: Layer[] = [];
    for (const d of defs) {
      const c = document.createElement('canvas');
      c.width = TW;
      c.height = TH;
      const live: Live[] = [];
      d.draw(c.getContext('2d')!, live);
      const tex = Texture.from(c);
      tex.source.style.addressMode = 'repeat';
      const sprite = new TilingSprite({ texture: tex, width: W + 40, height: H + 40 });
      sprite.position.set(-20, -20);
      root.addChild(sprite);
      // Added right after their layer, so nearer layers cover them.
      const dots = live.map((v) => {
        const dot = new Sprite(Texture.WHITE);
        dot.tint = num(v.c);
        return root.addChild(dot);
      });
      layers.push({ sprite, speed: d.speed, x: 0, live, dots });
    }
    this.container.addChild(root);
    root.visible = false;
    const s = { root, layers };
    this.sets.set(id, s);
    return s;
  }

  update(id: string, dt: number): void {
    this.time += dt;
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
      for (let k = 0; k < l.dots.length; k++) this.animate(l.dots[k], l.live[k], l.x, k);
    }
  }

  private animate(dot: Sprite, v: Live, scrolled: number, k: number): void {
    // Same wrap as the tile: the layer starts at -20 and repeats every TW px.
    let x = ((v.x - scrolled + TW) % TW) - 20;
    let y = v.y - 20;
    const phase = k * 0.37 + v.x * 0.013;
    if (v.kind === 'flame') {
      const f = Math.abs(Math.sin(this.time * 7 + phase * 9) * Math.sin(this.time * 4.3 + phase * 5));
      const h = 2 + Math.round(f * 2);
      y -= h - 2;
      dot.setSize(2, h);
      dot.alpha = 0.35 + f * 0.3;
    } else if (v.kind === 'smoke') {
      const u = (this.time * 0.22 + phase) % 1;
      const size = 2 + Math.round(u * 4);
      x += u * 9 - size / 2;
      y -= u * 24;
      dot.setSize(size, size);
      dot.alpha = 0.5 * (1 - u) * Math.min(1, u * 6);
    } else {
      // A short burst falling from a broken line, then a long pause.
      const u = ((this.time * 0.45 + phase) % 1) * 5;
      x += u * (k & 1 ? 5 : -4);
      y += u * u * 13;
      dot.setSize(1, 2);
      dot.alpha = u < 1 ? 0.7 * (1 - u) : 0;
    }
    dot.position.set(x, y);
  }
}
