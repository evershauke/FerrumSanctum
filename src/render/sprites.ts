import { PAL as P } from './palette';

/**
 * Tiny pixel-art toolbox. Coordinates are relative to the sprite's center pixel; most primitives mirror
 * themselves around the horizontal axis (`sym`), because ships are left/right oriented and symmetric.
 */
export class Pix {
  constructor(readonly ctx: CanvasRenderingContext2D, readonly ox: number, readonly oy: number) {}

  private fill(x: number, y: number, w: number, h: number, c: string, sym: boolean): void {
    const g = this.ctx;
    g.fillStyle = c;
    g.fillRect(this.ox + x, this.oy + y, w, h);
    if (sym) g.fillRect(this.ox + x, this.oy - y - h + 1, w, h);
  }

  dot(x: number, y: number, c: string, sym = true): void {
    this.fill(x, y, 1, 1, c, sym && y !== 0);
  }

  box(x0: number, y0: number, x1: number, y1: number, c: string, sym = true): void {
    this.fill(x0, y0, x1 - x0 + 1, y1 - y0 + 1, c, sym);
  }

  /** Trapezoid along x with half-widths w0 (at x0) .. w1 (at x1), always symmetric. */
  hull(x0: number, x1: number, w0: number, w1: number, c: string): void {
    const g = this.ctx;
    g.fillStyle = c;
    for (let x = x0; x <= x1; x++) {
      const hw = Math.round(w0 + ((w1 - w0) * (x - x0)) / Math.max(1, x1 - x0));
      g.fillRect(this.ox + x, this.oy - hw, 1, hw * 2 + 1);
    }
  }

  ell(cx: number, cy: number, rx: number, ry: number, c: string, sym = true): void {
    const g = this.ctx;
    g.fillStyle = c;
    for (let y = -ry; y <= ry; y++) {
      for (let x = -rx; x <= rx; x++) {
        if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) > 1) continue;
        g.fillRect(this.ox + cx + x, this.oy + cy + y, 1, 1);
        if (sym && cy !== 0) g.fillRect(this.ox + cx + x, this.oy - cy + y, 1, 1);
      }
    }
  }

  /** Gothic pointed arch: base at x, tip `len` pixels towards -x, `w` wide at the base. */
  arch(x: number, len: number, w: number, c: string): void {
    const g = this.ctx;
    g.fillStyle = c;
    for (let d = 0; d <= len; d++) {
      const hw = Math.round((w / 2) * Math.pow(1 - d / (len + 1), 0.55));
      g.fillRect(this.ox + x - d, this.oy - hw, 1, hw * 2 + 1);
    }
  }

  /** Skull ornament, 5×5 times `s`. */
  skull(cx: number, cy: number, c: string, s = 1): void {
    const rows = ['.###.', '#####', '#.#.#', '.###.', '.#.#.'];
    const g = this.ctx;
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        if (rows[y][x] === '.') continue;
        g.fillStyle = y === 2 && x !== 2 ? P.void : c;
        g.fillRect(this.ox + cx + (x - 2) * s, this.oy + cy + (y - 2) * s, s, s);
      }
    }
  }

  /**
   * Hand-pixeled map, one char per pixel (see LEG). With `mirror`, rows are the top half down to and
   * including the center row and get reflected below it. Centered at (dx, dy).
   */
  map(rows: string[], mirror = true, dx = 0, dy = 0): void {
    const g = this.ctx;
    const w = Math.max(...rows.map((r) => r.length));
    const x0 = this.ox + dx - (w >> 1);
    const y0 = this.oy + dy - (mirror ? rows.length - 1 : rows.length >> 1);
    const cy = this.oy + dy;
    rows.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        const c = LEG[row[j]];
        if (!c) continue;
        g.fillStyle = c;
        g.fillRect(x0 + j, y0 + i, 1, 1);
        if (mirror && y0 + i !== cy) g.fillRect(x0 + j, 2 * cy - (y0 + i), 1, 1);
      }
    });
  }

  cut(x0: number, y0: number, x1: number, y1: number): void {
    this.ctx.clearRect(this.ox + x0, this.oy + y0, x1 - x0 + 1, y1 - y0 + 1);
  }
}

/** Pixel-map legend: lower case = dark shade, upper case = mid, special letters for highlights. */
const LEG: Record<string, string> = {
  r: P.rustDark, R: P.rust, L: P.rustLight,
  b: P.bronzeDark, B: P.bronze, Z: P.bronzeLight,
  k: P.boneDark, K: P.bone, W: P.boneLight,
  g: P.greenDark, G: P.green, H: P.greenLight,
  n: P.night, d: P.dusk, s: P.smoke, v: P.void,
  f: P.fire, F: P.fireLight, e: P.ember, w: P.white,
};

// --- Post-processing ----------------------------------------------------------------------------------

const hash = (x: number, y: number): number => ((x * 73856093) ^ (y * 19349663)) >>> 0;
const OUT = [11, 8, 16]; // PAL.void

/** Dark outline, light top edge, dark bottom edge and a bit of grime. Returns the final image data. */
export function finish(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, shade: boolean): ImageData {
  const img = ctx.getImageData(x, y, w, h);
  const d = img.data;
  const a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  const plate = shade && w >= 27; // big hulls get panel seams and rivets
  const at = (xx: number, yy: number): number => (xx < 0 || yy < 0 || xx >= w || yy >= h ? 0 : a[yy * w + xx]);
  for (let yy = 0; yy < h; yy++) {
    for (let xx = 0; xx < w; xx++) {
      const i = (yy * w + xx) * 4;
      if (a[yy * w + xx] === 0) {
        if (at(xx - 1, yy) || at(xx + 1, yy) || at(xx, yy - 1) || at(xx, yy + 1)) {
          d[i] = OUT[0]; d[i + 1] = OUT[1]; d[i + 2] = OUT[2]; d[i + 3] = 255;
        }
        continue;
      }
      if (!shade) continue;
      let k = 1;
      let add = 0;
      const lum = d[i] + d[i + 1] + d[i + 2];
      if (!at(xx, yy - 1)) add = 34;
      else if (!at(xx, yy + 1)) k = 0.68;
      else if (plate && lum > 90 && lum < 420 && xx % 7 === 3 && yy % 5 === 2) add = 40; // rivet
      else if (plate && lum > 90 && lum < 420 && xx % 7 === 0 && hash(xx, yy) % 4) k = 0.78; // panel seam
      else if (hash(xx, yy) % 100 < 9) k = 0.8;
      for (let c = 0; c < 3; c++) d[i + c] = Math.min(255, d[i + c] * k + add);
    }
  }
  ctx.putImageData(img, x, y);
  return img;
}

/** White silhouette of an already finished region, written to (dx, dy). */
export function whiteCopy(ctx: CanvasRenderingContext2D, img: ImageData, dx: number, dy: number): void {
  const out = ctx.createImageData(img.width, img.height);
  for (let i = 0; i < img.data.length; i += 4) {
    out.data[i] = out.data[i + 1] = out.data[i + 2] = 255;
    out.data[i + 3] = img.data[i + 3];
  }
  ctx.putImageData(out, dx, dy);
}

// --- Enemies (face left, square sprites of radius R) ---------------------------------------------------

export interface EnemyArt {
  id: string;
  R: number;
  draw: (S: Pix) => void;
}

export const ENEMY_ART: EnemyArt[] = [
  {
    id: 'mite', R: 5, draw: (S) => {
      S.map([
        '.......rr..',
        '......rRRr.',
        '...kk.rRLRr',
        '..kKKkbRRRr',
        '.kKWWKkbBBr',
        'kWWHWKkbBZR',
      ]);
    },
  },
  {
    id: 'gunner', R: 8, draw: (S) => {
      S.map([
        '..........rr.....',
        '.........rRLr....',
        '........rRRRr....',
        '......bbrRRRrb...',
        '.....bBBBbbbbBb..',
        '....bBZZBBBBBBBb.',
        '...bBZBBBkKKkBBBb',
        'kkkbBBBBkWWWWkBBr',
        'WWWkbBBBkWnHWkBbR',
      ]);
    },
  },
  {
    id: 'censer', R: 9, draw: (S) => {
      S.map([
        '........k.k........',
        '.......k...k.......',
        '......bbbbbbb......',
        '....bbBBZZZBBbb....',
        '...bBZZBBBBBBBBb...',
        '..bBZBBrrrrrBBBBb..',
        '.bBBBrnneeennrBBBbr',
        '.bBBrnefFFFfenrBBbR',
        'bBBBrnfFwwwFfnrBBbR',
        'bZBBrnfFwwwFfnrBBbL',
      ]);
    },
  },
  {
    id: 'chorister', R: 7, draw: (S) => {
      S.map([
        '......gggg.....',
        '....ggGGGGgg...',
        '...gGGHHGGGGg..',
        '..gGGggggggGGg.',
        '..gGgnnnnnngGGg',
        '.gGgnWWWKnnngGg',
        '.gGnWnWWWKnngGG',
        'gGGnWWWWWKnngHG',
      ]);
    },
  },
  {
    id: 'reliquary', R: 13, draw: (S) => {
      S.hull(-13, -7, 0, 6, P.bronze);
      S.box(-7, -7, 11, 7, P.bronzeDark);
      S.box(-7, -7, 11, -6, P.bronzeLight);
      S.arch(9, 10, 8, P.night);
      S.arch(8, 7, 4, P.green);
      S.box(11, -5, 13, -2, P.rust);
      S.skull(-9, 0, P.boneLight);
      S.dot(-2, 0, P.fireLight);
      for (let x = -6; x < 11; x += 4) S.dot(x, 6, P.rustDark);
    },
  },
  {
    id: 'freighter', R: 22, draw: (S) => {
      S.hull(-22, -10, 0, 8, P.rust);
      S.box(-10, -10, 20, 10, P.bronzeDark);
      const cols = [P.rustDark, P.greenDark, P.rust, P.smoke];
      for (let i = 0; i < 4; i++) S.box(-8 + i * 7, -9, -3 + i * 7, -4, cols[i]);
      S.box(-6, -2, 18, 2, P.smoke);
      S.box(13, -2, 19, 2, P.boneDark);
      S.dot(16, 0, P.fireLight);
      S.box(-15, 10, -6, 12, P.boneDark);
      S.box(-18, 11, -15, 11, P.boneLight);
      S.box(20, 4, 22, 8, P.rustLight);
      S.arch(-11, 8, 6, P.night);
      S.skull(-17, 0, P.bone);
    },
  },
  {
    id: 'platform', R: 28, draw: (S) => {
      S.ell(0, 0, 27, 27, P.rustDark);
      S.ell(0, 0, 24, 24, P.bronzeDark);
      S.ell(0, 0, 19, 19, P.bronze);
      S.ell(0, 0, 16, 16, P.bronzeDark);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        S.box(Math.round(Math.cos(a) * 21.5) - 1, Math.round(Math.sin(a) * 21.5) - 1, Math.round(Math.cos(a) * 21.5) + 1, Math.round(Math.sin(a) * 21.5) + 1, P.rustLight, false);
      }
      S.box(-28, 17, -13, 19, P.boneDark);
      S.box(-28, 17, -25, 19, P.boneLight);
      S.box(-26, 8, -14, 9, P.boneDark);
      S.box(18, -2, 26, 2, P.rustDark);
      S.ell(0, 0, 11, 11, P.night);
      S.ell(0, 0, 9, 9, P.rustDark);
      S.skull(0, 0, P.boneLight, 2);
    },
  },
  {
    id: 'wraith', R: 7, draw: (S) => {
      S.map([
        '........g...g..',
        '.......gGg.gG.g',
        '......gGGGgGGgG',
        '....kkGGHGGGGGg',
        '..kKKKkgGGGGGg.',
        '.kWWWKKkgGGGGGg',
        'kWnnWKKkggGGg.g',
        'kWWWKKKkgGGGGGg',
      ]);
    },
  },
  {
    id: 'lancer', R: 8, draw: (S) => {
      S.map([
        '..............rr.',
        '.............rRr.',
        '............rRRr.',
        '..........rrRRLr.',
        '.........rRRRRRr.',
        '.......rrRRbbbbRr',
        '......kkrRbBBBBbr',
        '....kKKkRRbBZZBbR',
        'WWWWWWKkRRbBFfBbL',
      ]);
    },
  },
  {
    id: 'bulwark', R: 14, draw: (S) => {
      S.box(-14, -11, -9, 11, P.bone);
      S.box(-9, -9, 10, 9, P.boneDark);
      for (let y = -8; y <= 8; y += 4) S.dot(-12, y, P.boneDark, false);
      S.arch(8, 10, 6, P.night);
      S.dot(1, 0, P.fire);
      S.box(10, -6, 13, -3, P.rustDark);
      S.box(10, 3, 13, 6, P.rustDark);
      S.skull(-1, -6, P.boneLight);
      S.skull(-1, 6, P.boneLight);
    },
  },
  {
    id: 'frigate', R: 24, draw: (S) => {
      S.hull(-24, -4, 0, 10, P.boneDark);
      S.box(-4, -11, 22, 11, P.rustDark);
      S.box(-4, -11, 22, -10, P.rustLight);
      S.ell(4, 7, 5, 3, P.bronze);
      S.box(-10, 7, 0, 7, P.boneLight);
      S.ell(14, 7, 4, 3, P.bronze);
      for (let i = 0; i < 3; i++) S.arch(10 + i * 4, 5, 3, P.night);
      S.box(16, -3, 22, 3, P.bone);
      S.skull(-12, 0, P.boneLight);
      S.box(22, 5, 24, 8, P.rust);
    },
  },
  {
    id: 'battlecruiser', R: 32, draw: (S) => {
      S.hull(-32, -6, 0, 11, P.boneDark);
      S.box(-6, -13, 30, 13, P.rustDark);
      for (let i = 0; i < 5; i++) S.box(-2 + i * 7, -12, -2 + i * 7, 12, P.smoke, false);
      S.ell(14, 9, 6, 3, P.bronzeDark);
      S.box(4, 9, 14, 9, P.boneDark);
      S.ell(22, 9, 4, 3, P.bronzeDark);
      S.box(-6, 11, 30, 13, P.smoke);
      S.arch(-8, 12, 8, P.night);
      S.skull(-18, 0, P.boneLight, 2);
      for (let i = 0; i < 4; i++) S.dot(-2 + i * 8, 3, P.greenLight);
      S.cut(8, -14, 14, -9);
      S.cut(18, 8, 23, 14);
      S.box(30, -9, 32, -4, P.rust);
    },
  },
  {
    id: 'rock', R: 10, draw: (S) => {
      const g = S.ctx;
      for (let y = -10; y <= 10; y++) {
        for (let x = -10; x <= 10; x++) {
          const a = Math.atan2(y, x);
          const edge = 8 + 1.6 * Math.sin(a * 3 + 1) + 1.1 * Math.sin(a * 5 + 2);
          const r = Math.hypot(x, y);
          if (r > edge) continue;
          g.fillStyle = r > edge - 1.6 ? P.smoke : (x + y) % 5 === 0 ? P.dusk : P.smoke;
          g.fillRect(S.ox + x, S.oy + y, 1, 1);
        }
      }
      S.dot(-2, -2, P.dusk);
      S.dot(3, 1, P.dusk);
      S.dot(1, 3, P.rustDark, false);
      S.dot(-4, 2, P.rust, false);
    },
  },
  {
    id: 'turret', R: 8, draw: (S) => {
      S.map([
        '......sssss......',
        '....ssdddddss....',
        '...sdbbbbbbbds...',
        '..sdbBBBBBBBbds..',
        '..sdbBZZBBBBbds..',
        '.sdbBZBBBBBBBbds.',
        'kkkkkkkkBBBBBbds.',
        'WWWWWWkkBLBBBbds.',
      ]);
    },
  },
  {
    id: 'sentinel', R: 14, draw: (S) => {
      S.box(-12, -12, 12, 12, P.smoke);
      S.box(-14, 8, -4, 12, P.dusk);
      S.ell(-2, 0, 9, 9, P.dusk);
      S.skull(-2, 0, P.bone, 2);
      S.dot(-4, -1, P.fire, false);
      S.dot(-4, 1, P.fire, false);
      S.box(8, -10, 12, -4, P.rustDark);
      S.box(8, 4, 12, 10, P.rustDark);
    },
  },
  {
    id: 'siege', R: 26, draw: (S) => {
      S.box(-24, 17, 22, 24, P.smoke);
      for (let x = -23; x < 22; x += 3) S.dot(x, 20, P.dusk);
      S.box(-22, -16, 20, 16, P.rustDark);
      S.box(-22, -16, 20, -15, P.rustLight);
      S.ell(4, 0, 12, 12, P.bronzeDark);
      S.ell(4, 0, 9, 9, P.bronze);
      S.box(-26, -3, -6, 3, P.boneDark);
      S.box(-26, -4, -24, 4, P.boneLight);
      S.skull(4, 0, P.boneLight);
      S.box(18, -6, 21, 6, P.rust);
    },
  },
  {
    id: 'core', R: 30, draw: (S) => {
      S.ell(0, 0, 29, 29, P.smoke);
      S.ell(0, 0, 26, 26, P.dusk);
      S.ell(0, 0, 21, 21, P.rustDark);
      S.ell(0, 0, 17, 17, P.smoke);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        const cx = Math.round(Math.cos(a) * 24);
        const cy = Math.round(Math.sin(a) * 24);
        S.box(cx - 2, cy - 2, cx + 2, cy + 2, P.bronzeLight, false);
        S.box(Math.round(Math.cos(a) * 28) - 1, Math.round(Math.sin(a) * 28) - 1, Math.round(Math.cos(a) * 28) + 1, Math.round(Math.sin(a) * 28) + 1, P.boneDark, false);
      }
      S.ell(0, 0, 10, 10, P.night);
      S.ell(0, 0, 7, 7, P.rust);
      S.ell(0, 0, 4, 4, P.fire);
      S.ell(0, 0, 2, 2, P.fireLight);
    },
  },
  {
    id: 'seraph', R: 8, draw: (S) => {
      S.map([
        '...........WK....',
        '.........WWKk....',
        '........WKKk.....',
        '.......WKKk..k...',
        '......WKKkk.kK...',
        '.....WKKkkkKKk...',
        '....ZZZbbkKKk....',
        '..ZBBBBBBbk......',
        'FZBwBBBBBBbkk....',
      ]);
    },
  },
  {
    id: 'gargoyle', R: 9, draw: (S) => {
      S.map([
        '..........s.....s..',
        '.........sds...sd..',
        '..kk.....sdds.sdds.',
        '...kk...sddddsdddds',
        '....kKkksdddddddddd',
        '...kKKKKKsdddddddds',
        '..kKWWKKKKsddddddd.',
        '.kKWHWKKKKKsddddds.',
        'kKKWWKKkkKKKsddds..',
        'WkKKKKkrrkKKKsds...',
      ]);
    },
  },
  {
    id: 'templar', R: 14, draw: (S) => {
      S.hull(-14, 6, 0, 10, P.bone);
      S.hull(-12, 4, 0, 7, P.boneDark);
      S.box(-9, -1, 3, 1, P.rust);
      S.box(-4, -6, -2, 6, P.rust);
      S.box(6, -5, 12, 5, P.boneDark);
      S.dot(10, 0, P.fireLight);
    },
  },
  {
    id: 'warden', R: 28, draw: (S) => {
      S.hull(-28, -14, 0, 12, P.boneDark);
      S.box(-14, -16, 24, 16, P.dusk);
      const glass = [P.greenDark, P.rustDark, P.green, P.rustDark];
      for (let i = 0; i < 4; i++) {
        S.arch(20 - i * 9, 12, 10, P.night);
        S.arch(19 - i * 9, 9, 6, glass[i]);
      }
      S.box(-10, 16, 20, 19, P.boneDark);
      S.box(14, 19, 16, 25, P.bone);
      S.box(0, 19, 2, 24, P.bone);
      S.skull(-19, 0, P.boneLight, 2);
      S.box(24, -8, 26, -4, P.rust);
    },
  },
  {
    id: 'archon', R: 36, draw: (S) => {
      S.hull(-36, -12, 0, 16, P.boneDark);
      S.box(-12, -20, 32, 20, P.dusk);
      S.box(-12, -20, 32, -19, P.boneDark);
      S.hull(-4, 30, 20, 26, P.smoke);
      S.arch(30, 38, 24, P.night);
      S.arch(28, 32, 16, P.greenDark);
      S.arch(26, 24, 8, P.rustDark);
      S.ell(10, 0, 7, 7, P.rustDark);
      S.ell(10, 0, 4, 4, P.fire);
      S.box(10, 26, 12, 34, P.bone);
      S.box(-2, 26, 0, 32, P.bone);
      S.box(22, 26, 24, 34, P.bone);
      S.skull(-23, 0, P.boneLight, 2);
      S.box(32, -9, 36, -4, P.rustDark);
    },
  },
  {
    id: 'generic', R: 10, draw: (S) => {
      S.ell(0, 0, 10, 8, P.smoke);
      S.hull(-10, 8, 0, 6, P.rustDark);
      S.dot(-3, 0, P.boneLight);
      S.box(2, -2, 6, 2, P.bronzeDark);
    },
  },
];

// --- Player ship (faces right) --------------------------------------------------------------------------

export const SHIP_RX = [10, 11, 13, 16];
export const SHIP_RY = [5, 7, 9, 11];

const SHIP_MAPS = [
  [
    '.rr..................',
    '.rRb.................',
    '..bBbb...............',
    '..bBZBBbbb...........',
    '.rbBBBkKKBBBbbb......',
    'rLbBZBkWnHWBBZZZZbbk.',
  ],
  [
    '.rr....................',
    '.rRb...................',
    '..bBb..................',
    '..bBBkkkkkkkkkkkkkW....',
    '..bBBZZZbb.............',
    '..bBZBBBBBbbb..........',
    '.rbBBBkKKKBBBBbbb......',
    'rLbBZBkWKnHWBBZZZZZbbk.',
  ],
  [
    '..rr.......................',
    '..rRbb.....................',
    '...bBBbb...................',
    '...bBZBBbbkkkkkkkkkkkkW....',
    '...bBZZBBbZZb..............',
    '...bBBBBbbBBbkkkkkkkkkkkkW.',
    '...bBBZZZbbb...............',
    '...bBZBBBBBBbbbb...........',
    '..rbBBBkKKKKBBBBBbbb.......',
    '.rLbBZBkWKKnHWBBBZZZZZZbbk.',
  ],
  [
    '....k............................',
    '...rKr..........k................',
    '...rRbb........kKk...............',
    '...bBBbb.......kWk...............',
    '...bBZBBbbbbbbbkKkkkkkkkkkkkW....',
    '...bBZZBBbBBBBBBBBbb.............',
    '...bBBBBbbBZZZBBbbkkkkkkkkkkkkW..',
    '...bBZZZbbbBBBbbb................',
    '...bBBBBBkkkkkkkkkkkkbb..........',
    '...bBZBBkKnKnKnKnKnKKbbbb........',
    '..rbBBBkKKKKKKKKKKKKKBBBBbbb.....',
    '.rLbBZBkWWWWWWWWWnHWBBBZZZZZZZbbk',
  ],
];

/** Level 0 dart; each level adds side cannons, relic wings and finally the cathedral frigate nave. */
export function drawShip(S: Pix, lv: number): void {
  S.map(SHIP_MAPS[lv]);
}

export const FLAME_W = 12;
export const FLAME_H = 7;
/** Engine flame frames, anchored at the right edge (x=0), pointing left. */
export function drawFlame(S: Pix, f: number): void {
  const L = 7 + f * 2;
  S.hull(-L, 0, 0, 2, P.ember);
  S.hull(-L + 2, 0, 0, 1, P.fire);
  S.hull(-L + 4, 0, 0, 0, P.fireLight);
  S.dot(-1, 0, P.white);
}
