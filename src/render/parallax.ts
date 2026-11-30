import { Container, Texture, TilingSprite } from 'pixi.js';
import { H, W } from '../sim/tuning';
import { PAL as P } from './palette';
import { glow, gradient, rect, rnd as mk, rock, ruinShip, spire, tower, vault, type G } from './pixels';

// Procedural parallax backgrounds: tileable 512×256 layers per background id, dark, low-contrast and built from
// hard pixels (dithered light instead of smooth gradients) so that bullets stay readable. No round dots, no
// red/pink/violet specks, no bright yellow/orange points. Layers are built lazily on first use.
// Draw random numbers outside wrap() (or seed inside it), otherwise the three copies differ and the tile gets a seam.

const TW = 512;
const TH = 256;
const TAU = Math.PI * 2;

interface LayerDef {
  speed: number;
  draw: (g: G) => void;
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
    wrap(g, () => rock(g, x, y, s * stretch, s, P.night, P.dusk, P.void, a, sub));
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
    rect(g, cx - hw, cy + y, hw * 2 + 1, 1, P.night);
  }
  ring(r, 6, P.dusk, 1);
  ring(r + 3, 1, P.smoke, 0.8);
  ring(r * 0.66, 3, P.dusk, 1);
  ring(r * 0.32, 4, P.smoke, 0.7);
  for (let k = 0; k < 8; k++) {
    const an = (k / 8) * TAU + 0.2;
    rect(g, cx + Math.cos(an) * r - 3, cy + Math.sin(an) * r - 3, 7, 7, P.smoke, 0.85);
    rect(g, cx + Math.cos(an) * r - 1, cy + Math.sin(an) * r - 1, 2, 2, P.bronzeDark, 0.9);
    for (let d = r * 0.34; d < r * 0.64; d += 2) rect(g, cx + Math.cos(an) * d - 1, cy + Math.sin(an) * d - 1, 2, 2, P.dusk);
  }
  rect(g, cx - 2, cy - 2, 5, 5, P.rustDark);
};

const BACKGROUNDS: Record<string, LayerDef[]> = {
  // Stage 1: orbit over the burning forge world. Factory-cathedrals stand on the planet's horizon.
  forge: [
    { speed: 3, draw: (g) => { base(g, P.void, '#240d14', 70, 1); light(g, 380, 190, 130, P.rustDark, 0.5); } },
    {
      speed: 12, draw: (g) => {
        const h = ridge(2, 180, 8);
        light(g, 100, 172, 100, P.rust, 0.25);
        light(g, 390, 178, 120, P.rustDark, 0.6);
        // Smoke columns rising from the surface, drifting with height.
        const r = mk(5);
        for (let i = 0; i < 6; i++) {
          const x = Math.round((i * TW) / 6 + r() * 50);
          const n = 8 + ((r() * 6) | 0);
          wrap(g, () => {
            for (let k = 0; k < n; k++) rect(g, x + k * k * 0.5, h((x + TW) % TW) - 8 - k * 9, 7 + k * 2, 9, P.dusk, 0.34 * (1 - k / n));
          });
        }
        skyline(g, 6, 15, h, 12, 52, P.night, P.rustDark, P.bronzeDark, 1);
        ground(g, h, P.night, P.rust, 0.55);
        // Surface: terraces of the factory world and glowing lava fissures.
        for (let y = 193, step = 6; y < TH; y += step, step += 2) rect(g, 0, y, TW, 1, P.dusk, 0.7);
        for (let i = 0; i < 60; i++) rect(g, (r() * TW) | 0, (193 + r() * 60) | 0, 6 + ((r() * 18) | 0), 2 + ((r() * 4) | 0), P.dusk, 0.6);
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
          });
        }
      },
    },
  ],
  refinery: [
    { speed: 3, draw: (g) => { base(g, P.void, '#1a1020', 50, 11); light(g, 256, 240, 190, P.rustDark, 0.45); } },
    {
      speed: 14, draw: (g) => {
        const r = mk(12);
        const h = ridge(13, 214, 4);
        skyline(g, 15, 13, () => 214, 30, 90, P.dusk, P.smoke, P.bronzeDark, 0.55);
        for (let i = 0; i < 8; i++) {
          const x = Math.round((i * TW) / 8 + r() * 20);
          const w = 9 + ((r() * 9) | 0);
          const top = 116 + ((r() * 60) | 0);
          light(g, x + (w >> 1), top - 6, 20, P.rust, 0.45);
          wrap(g, () => {
            rect(g, x, top, w, TH - top, P.night);
            rect(g, x + 2, top, 2, TH - top, P.dusk);
            for (let y = top; y < TH; y += 22) rect(g, x - 2, y, w + 4, 2, P.smoke, 0.7);
            rect(g, x + 1, top - 2, w - 2, 2, P.rustDark);
          });
          if (i % 2) {
            const tx = x + 28;
            wrap(g, () => {
              // Storage tank with a stepped dome.
              for (let k = 0; k < 7; k++) rect(g, tx + k * 2, 188 - k, 34 - k * 4, 2, P.night);
              rect(g, tx, 189, 34, TH - 189, P.night);
              rect(g, tx, 189, 34, 1, P.smoke, 0.7);
              for (let k = 5; k < 34; k += 7) rect(g, tx + k, 190, 1, TH - 190, P.dusk, 0.9);
            });
          }
        }
        ground(g, h, P.night, P.dusk, 1);
        // Pipe runs on trestles.
        for (const y of [197, 206]) {
          rect(g, 0, y, TW, 4, P.dusk);
          rect(g, 0, y, TW, 1, P.smoke, 0.7);
          for (let x = 8; x < TW; x += 32) rect(g, x, y - 1, 3, 6, P.smoke, 0.6);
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
    { speed: 3, draw: (g) => { base(g, P.void, P.night, 90, 21); light(g, 150, 100, 120, P.greenDark, 0.5); light(g, 400, 180, 110, P.rustDark, 0.35); } },
    { speed: 12, draw: (g) => { hulks(g, 22, 4, 1.4, 2.1, P.night, P.smoke, 0.92); debris(g, 24, 26, P.dusk, P.smoke, 0.6); } },
    { speed: 36, draw: (g) => debris(g, 23, 15, P.night, P.smoke, 0.7) },
  ],
  wreck_core: [
    { speed: 3, draw: (g) => { base(g, P.void, '#101a14', 60, 31); light(g, 256, 118, 150, P.greenDark, 0.75); } },
    {
      speed: 14, draw: (g) => {
        // Inside a dead flagship: broken rib vaults and decks.
        hulks(g, 32, 3, 1.1, 1.6, P.night, P.green, 0.7);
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
    { speed: 3, draw: (g) => { base(g, P.void, '#1a1224', 110, 41); light(g, 300, 80, 140, P.dusk, 0.55); } },
    { speed: 12, draw: (g) => rocks(g, 42, 8, 10, 26, 0.8) },
    { speed: 36, draw: (g) => rocks(g, 43, 11, 3, 8, 0.7) },
  ],
  // Inside the hollowed asteroid: cold violet stone, round gates and iron bracing — no spires, unlike stage 1.
  fortress: [
    { speed: 3, draw: (g) => { base(g, P.void, '#1b1826', 0, 51); light(g, 256, 108, 190, P.smoke, 0.6); } },
    {
      speed: 14, draw: (g) => {
        for (let i = 0; i < 3; i++) {
          const x = Math.round((i * TW) / 3 + 60);
          wrap(g, () => gunGate(g, x, i === 1 ? 128 : 104, i === 1 ? 58 : 42));
        }
        cavern(g, 52, ridge(53, 30, 9), 1, P.night, P.smoke, 0.75);
        cavern(g, 54, ridge(55, 34, 10), -1, P.night, P.smoke, 0.75);
        // Iron decks bolted onto the rock.
        for (const y of [48, 188]) {
          rect(g, 0, y, TW, 6, P.dusk);
          rect(g, 0, y, TW, 1, P.smoke, 0.8);
          for (let x = 6; x < TW; x += 16) rect(g, x, y + 2, 2, 2, P.bronzeDark, 0.8);
          for (let x = 0; x < TW; x += 32) for (let k = 0; k < 16; k++) rect(g, x + k, y + (y < 128 ? -k : 6 + k), 2, 1, P.dusk);
        }
      },
    },
    {
      speed: 38, draw: (g) => {
        cavern(g, 56, ridge(57, 10, 5), 1, P.void, P.dusk, 0.8);
        cavern(g, 58, ridge(59, 12, 6), -1, P.void, P.dusk, 0.8);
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
      speed: 14, draw: (g) => {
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
        for (const y of [212, 224]) {
          rect(g, 0, y, TW, 4, P.night);
          rect(g, 0, y, TW, 1, P.smoke, 0.6);
        }
        for (let i = 0; i < 14; i++) rect(g, (r() * TW) | 0, (r() * TH) | 0, 2, 5 + ((r() * 12) | 0), P.rustDark, 0.3);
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
      speed: 12, draw: (g) => {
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
            if (i % 2) {
              rect(g, cx - 5, 84, 11, 40, P.rustDark, 0.75);
              for (let k = 0; k < 5; k++) rect(g, cx - 5 + k, 124 + k, 11 - k * 2, 1, P.rustDark, 0.75);
              rect(g, cx, 90, 1, 22, P.bronzeDark, 0.9);
              rect(g, cx - 3, 96, 7, 1, P.bronzeDark, 0.9);
            }
          });
        }
        rect(g, 0, 202, TW, TH - 202, P.night);
        rect(g, 0, 202, TW, 1, P.smoke, 0.8);
        // Floor tiles in perspective: rows grow towards the viewer.
        for (let y = 206, step = 4; y < TH; y += step, step += 3) rect(g, 0, y, TW, 1, P.dusk, 0.8);
        for (let x = 0; x <= TW + 32; x += 32) for (let y = 203; y < TH; y++) rect(g, x - ((y - 203) >> 1), y, 1, 1, P.dusk, 0.6);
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
interface Extra { neb: string[]; sil: Sil; silC: string; dust: string; seed: number }

const EXTRAS: Record<string, Extra> = {
  forge: { neb: [P.rustDark, P.bronzeDark], sil: 'ships', silC: P.dusk, dust: P.bronze, seed: 101 },
  refinery: { neb: [P.rustDark, P.dusk], sil: 'ships', silC: P.dusk, dust: P.bronze, seed: 111 },
  wreckfield: { neb: [P.greenDark, P.dusk], sil: 'hulks', silC: P.dusk, dust: P.boneDark, seed: 121 },
  wreck_core: { neb: [P.greenDark, P.night], sil: 'none', silC: P.greenDark, dust: P.greenLight, seed: 131 },
  asteroids: { neb: [P.dusk, P.smoke], sil: 'keep', silC: P.dusk, dust: P.boneDark, seed: 141 },
  fortress: { neb: [P.rustDark, P.dusk], sil: 'keep', silC: P.dusk, dust: P.bronzeDark, seed: 151 },
  cathedral_hull: { neb: [P.dusk, P.bronzeDark], sil: 'spires', silC: P.night, dust: P.boneDark, seed: 161 },
  cathedral_nave: { neb: [P.rustDark, P.dusk], sil: 'spires', silC: P.night, dust: P.boneDark, seed: 171 },
};

const farLayer = (g: G, e: Extra): void => {
  const r = mk(e.seed);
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
      wrap(g, () => ruinShip(g, x, y, s, tilt, e.silC, P.smoke, 0.75, sub, e.sil === 'ships'));
    }
  } else if (e.sil === 'keep') {
    // Fortresses on far rocks.
    for (let i = 0; i < 2; i++) {
      const x = 110 + i * 250 + ((r() * 40) | 0);
      const y = 130 + ((r() * 40) | 0);
      const sub = (r() * 1000) | 0;
      wrap(g, () => {
        const t = mk(sub);
        for (let k = -3; k <= 3; k++) tower(g, x + k * 12 - 4, y + 6, 7 + ((t() * 5) | 0), 14 + ((t() * 14) | 0) + (3 - Math.abs(k)) * 8, e.silC, P.smoke, P.bronzeDark, 0.85, sub + k);
        rock(g, x, y + 16, 60, 18, e.silC, P.smoke, P.night, 0.85, sub);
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
