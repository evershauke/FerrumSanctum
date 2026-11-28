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

  /** Small hand-pixeled detail (not mirrored) centered at (dx, dy); `flip` turns it upside down. */
  stamp(rows: readonly string[], dx: number, dy: number, flip = false): void {
    const g = this.ctx;
    const w = Math.max(...rows.map((r) => r.length));
    const h = rows.length;
    const x0 = this.ox + dx - (w >> 1);
    const y0 = this.oy + dy - (h >> 1);
    for (let i = 0; i < h; i++) {
      const row = rows[flip ? h - 1 - i : i];
      for (let j = 0; j < row.length; j++) {
        const c = LEG[row[j]];
        if (!c) continue;
        g.fillStyle = c;
        g.fillRect(x0 + j, y0 + i, 1, 1);
      }
    }
  }

  /** Stamp at (dx, -dy) and its upside-down twin at (dx, dy). */
  stamp2(rows: readonly string[], dx: number, dy: number): void {
    this.stamp(rows, dx, -dy);
    this.stamp(rows, dx, dy, true);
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

/** Hand-pixeled details stamped onto the bigger hulls (things on the top half point up). */
const ST = {
  skull: ['.kWWWk.', 'kWWWWWk', 'WnnWnnW', 'WnnWnnW', 'kWWnWWk', '.kWWWk.', '.WkWkW.'],
  skullS: ['.WWW.', 'WnWnW', 'WWWWW', '.WkW.'],
  window: ['..k..', '.kGk.', 'kGHGk', 'kGHGk', 'kgGgk', 'kGHGk', 'kgGgk', 'kkkkk'],
  windowR: ['..k..', '.kLk.', 'kLeLk', 'kLeLk', 'krRrk', 'kLeLk', 'krRrk', 'kkkkk'],
  rose: ['..kkkkk..', '.kRgHgRk.', 'kRgGHGgRk', 'kgGrHrGgk', 'kHHHFHHHk', 'kgGrHrGgk', 'kRgGHGgRk', '.kRgHgRk.', '..kkkkk..'],
  turret: ['....bbbb.', '..bbBZZBb', 'WWkkBZFBb', '..bbBBBBb', '....bbbb.'],
  cannon: ['.......bbbb..', 'kkkkkkbBZZBb.', 'WWWWWkBZZFBbr', 'kkkkkkbBBBBb.', '.......bbbb..'],
  engine: ['ssd..', 'sdRe.', 'sdrFf', 'sdRe.', 'ssd..'],
  spire: ['..k..', '..K..', '.kWk.', '.kKk.', 'kKKKk', 'kKnKk', 'kKKKk'],
  grille: ['snsnsns', 'snsnsns', 'snsnsns'],
  eye: ['.rrr.', 'rRLRr', 'rLFLr', 'rRLRr', '.rrr.'],
  crate: ['bbbbbb', 'bBkBkb', 'bkBkBb', 'bBkBkb', 'bbbbbb'],
  plate: ['kKKKKKk', 'KWWWWWK', 'KWkWkWK', 'KWWWWWK', 'kKKKKKk'],
} as const;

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
      S.hull(-13, -6, 1, 7, P.bronze);
      S.box(-6, -10, 11, 10, P.bronzeDark);
      S.box(-5, -8, 10, 8, P.bronze);
      S.box(-5, -8, 10, -8, P.bronzeLight);
      S.stamp2(ST.spire, -2, -12);
      S.stamp2(ST.spire, 6, -12);
      S.stamp(ST.rose, 3, 0);
      S.stamp2(ST.window, -2, -4);
      S.stamp(ST.skull, -9, 0);
      S.stamp2(ST.engine, 12, -5);
    },
  },
  {
    id: 'freighter', R: 22, draw: (S) => {
      S.hull(-22, -12, 2, 9, P.rust);
      S.box(-12, -12, 17, 12, P.rustDark);
      S.box(-12, -12, 17, -11, P.rustLight);
      for (let i = 0; i < 4; i++) S.stamp2(ST.crate, -8 + i * 7, -6);
      S.box(-11, -1, 16, 1, P.smoke);
      S.box(9, -8, 17, 8, P.bronzeDark);
      S.stamp(ST.windowR, 13, 0);
      S.stamp2(ST.turret, -3, -14);
      S.stamp2(ST.turret, 10, -13);
      S.stamp(ST.skull, -15, 0);
      S.stamp2(ST.engine, 20, -4);
      S.stamp2(ST.engine, 20, -9);
    },
  },
  {
    id: 'platform', R: 28, draw: (S) => {
      S.ell(0, 0, 25, 25, P.rustDark);
      S.ell(0, 0, 22, 22, P.bronzeDark);
      S.ell(0, 0, 18, 18, P.bronze);
      S.ell(0, 0, 15, 15, P.bronzeDark);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        S.stamp(ST.eye, Math.round(Math.cos(a) * 20), Math.round(Math.sin(a) * 20));
      }
      S.stamp2(ST.cannon, -21, -15);
      S.stamp2(ST.cannon, -19, -6);
      S.stamp2(ST.spire, 0, -25);
      S.stamp2(ST.engine, 25, -4);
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
      S.box(-14, -12, -8, 12, P.bone);
      S.box(-14, -12, -13, 12, P.boneLight);
      for (let y = -8; y <= 8; y += 8) S.stamp(ST.plate, -11, y);
      S.box(-8, -9, 10, 9, P.boneDark);
      S.box(-8, -9, 10, -9, P.bone);
      S.stamp(ST.windowR, 2, 0);
      S.stamp2(ST.skullS, -3, -5);
      S.stamp2(ST.grille, 6, -6);
      S.stamp2(ST.engine, 12, -5);
    },
  },
  {
    id: 'frigate', R: 24, draw: (S) => {
      S.hull(-24, -6, 0, 10, P.boneDark);
      S.hull(-22, -8, 0, 6, P.bone);
      S.box(-6, -12, 21, 12, P.rustDark);
      S.box(-6, -12, 21, -11, P.rustLight);
      S.box(-4, -9, 19, 9, P.rust);
      for (let i = 0; i < 3; i++) S.stamp2(ST.windowR, 2 + i * 6, -4);
      S.stamp2(ST.turret, 4, -13);
      S.stamp2(ST.turret, 14, -13);
      S.stamp2(ST.cannon, -10, -8);
      S.stamp(ST.skull, -13, 0);
      S.box(-5, -1, 20, 1, P.smoke);
      S.stamp2(ST.engine, 22, -4);
      S.stamp2(ST.engine, 22, -9);
    },
  },
  {
    id: 'battlecruiser', R: 32, draw: (S) => {
      S.hull(-32, -8, 0, 12, P.boneDark);
      S.hull(-30, -10, 0, 8, P.bone);
      S.box(-8, -14, 29, 14, P.rustDark);
      S.box(-8, -14, 29, -13, P.smoke);
      S.box(-6, -11, 27, 11, P.dusk);
      for (let i = 0; i < 5; i++) S.stamp2(ST.window, -2 + i * 6, -5);
      S.stamp(ST.rose, 24, 0);
      S.stamp2(ST.spire, 2, -17);
      S.stamp2(ST.spire, 14, -17);
      S.stamp2(ST.turret, 8, -16);
      S.stamp2(ST.cannon, -14, -9);
      S.ell(-19, 0, 6, 5, P.rustDark);
      S.skull(-19, 0, P.boneLight, 2);
      S.cut(18, -15, 22, -11);
      S.cut(-4, 11, 1, 15);
      S.stamp2(ST.engine, 30, -5);
      S.stamp2(ST.engine, 30, -10);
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
      S.box(-12, -13, 12, 13, P.smoke);
      S.box(-12, -13, 12, -12, P.dusk);
      S.box(-14, -6, -10, 6, P.dusk);
      S.stamp2(ST.grille, 6, -9);
      S.ell(-2, 0, 8, 8, P.dusk);
      S.skull(-2, 0, P.bone, 2);
      S.dot(-4, -1, P.fire, false);
      S.dot(-4, 1, P.fire, false);
      S.stamp2(ST.cannon, -8, -10);
      S.stamp2(ST.eye, 9, -2);
    },
  },
  {
    id: 'siege', R: 26, draw: (S) => {
      S.box(-24, 15, 22, 24, P.smoke);
      S.box(-25, 17, -23, 22, P.smoke);
      for (let x = -22; x < 21; x += 4) {
        S.box(x, 19, x + 1, 20, P.dusk);
        S.dot(x + 2, 17, P.boneDark);
      }
      S.box(-22, -15, 20, 15, P.rustDark);
      S.box(-22, -15, 20, -14, P.rustLight);
      S.stamp2(ST.crate, -14, -9);
      S.stamp2(ST.grille, 14, -9);
      S.ell(4, 0, 12, 12, P.bronzeDark);
      S.ell(4, 0, 9, 9, P.bronze);
      S.box(-26, -3, -6, 3, P.boneDark);
      S.box(-26, -1, -8, 1, P.boneLight);
      S.box(-26, -4, -23, 4, P.bone);
      S.skull(4, 0, P.boneLight, 2);
      S.stamp2(ST.engine, 22, -6);
    },
  },
  {
    id: 'core', R: 30, draw: (S) => {
      S.ell(0, 0, 29, 29, P.smoke);
      S.ell(0, 0, 26, 26, P.dusk);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        S.box(Math.round(Math.cos(a) * 27.5), Math.round(Math.sin(a) * 27.5), Math.round(Math.cos(a) * 27.5), Math.round(Math.sin(a) * 27.5), P.boneDark, false);
      }
      S.ell(0, 0, 21, 21, P.rustDark);
      S.ell(0, 0, 17, 17, P.smoke);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        S.stamp(ST.eye, Math.round(Math.cos(a) * 23), Math.round(Math.sin(a) * 23));
      }
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        S.stamp(ST.skullS, Math.round(Math.cos(a) * 14), Math.round(Math.sin(a) * 14));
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
      S.hull(-14, 4, 0, 11, P.bone);
      S.hull(-12, 2, 0, 8, P.boneDark);
      S.hull(-10, 0, 0, 5, P.bone);
      S.box(-9, -1, 2, 1, P.rust);
      S.box(-5, -6, -3, 6, P.rust);
      S.dot(-4, 0, P.fireLight);
      S.box(4, -7, 12, 7, P.boneDark);
      S.box(4, -7, 12, -7, P.boneLight);
      S.stamp(ST.windowR, 8, 0);
      S.stamp2(ST.spire, 6, -10);
      S.stamp2(ST.engine, 13, -4);
    },
  },
  {
    id: 'warden', R: 28, draw: (S) => {
      S.hull(-28, -14, 0, 12, P.boneDark);
      S.hull(-26, -16, 0, 8, P.bone);
      S.box(-14, -17, 24, 17, P.dusk);
      S.box(-14, -17, 24, -16, P.boneDark);
      for (let i = 0; i < 4; i++) S.stamp2(i % 2 ? ST.window : ST.windowR, -8 + i * 8, -8);
      S.stamp(ST.rose, 18, 0);
      S.box(-12, -1, 12, 1, P.smoke);
      for (let i = 0; i < 4; i++) S.stamp2(ST.spire, -8 + i * 8, -20);
      S.stamp2(ST.cannon, -16, -12);
      S.ell(-19, 0, 6, 5, P.rustDark);
      S.skull(-19, 0, P.boneLight, 2);
      S.stamp2(ST.engine, 26, -6);
      S.stamp2(ST.engine, 26, -12);
    },
  },
  {
    id: 'archon', R: 36, draw: (S) => {
      S.hull(-36, -14, 0, 16, P.boneDark);
      S.hull(-34, -16, 0, 11, P.bone);
      S.box(-14, -21, 32, 21, P.dusk);
      S.box(-14, -21, 32, -20, P.boneDark);
      S.box(-12, -18, 30, -17, P.smoke);
      for (let i = 0; i < 5; i++) S.stamp2(i % 2 ? ST.windowR : ST.window, -8 + i * 7, -10);
      for (let i = 0; i < 5; i++) S.stamp2(ST.spire, -8 + i * 7, -24);
      S.stamp2(ST.spire, 26, -27);
      S.stamp2(ST.cannon, -18, -16);
      S.stamp2(ST.turret, 24, -14);
      S.ell(10, 0, 8, 8, P.night);
      S.stamp(ST.rose, 10, 0);
      S.ell(24, 0, 5, 5, P.rustDark);
      S.ell(24, 0, 3, 3, P.fire);
      S.dot(24, 0, P.fireLight);
      S.ell(-24, 0, 6, 5, P.rustDark);
      S.skull(-24, 0, P.boneLight, 2);
      S.stamp2(ST.engine, 34, -6);
      S.stamp2(ST.engine, 34, -12);
    },
  },
  // --- Stage-specific additions ---
  {
    id: 'ember', R: 4, draw: (S) => {
      S.map([
        '......b..',
        '..eee.bB.',
        '.eFFFebZb',
        'eFFwFfBBr',
        'eFwwwfBZR',
      ]);
    },
  },
  {
    id: 'smelter', R: 11, draw: (S) => {
      S.map([
        '...........kk.kk.......',
        '..........k..k..k......',
        '.........rrrrrrrrr.....',
        '.......rrRRRRRRRRRrr...',
        '.....rrRLLRRRRRRRRRRr..',
        '....rRLbbbbbbbbbbbRRr..',
        '...rRLbBBZZBBBBBBbRRrss',
        '..rRLbBZBBBBBkBBBbRrsdd',
        '.rRRbBnnnnBBkWkBBbRrsde',
        '.rRbBnfeefnBBkBBBbRrsdf',
        'rRRbBnFFFFnBBBBBBbRrsdF',
        'rRRbBnFwwFnBkWkBBbRrsdF',
      ]);
    },
  },
  {
    id: 'husk', R: 12, draw: (S) => {
      S.map([
        '.........kk..............',
        '........kKKk....r........',
        '.......kKWKk...rR..r.....',
        '......kKWKKkrrrRRrrR.r...',
        '.....kKWKKKkRRRRRRRRrR...',
        '....kKWKKKkRRLLRRRRRRRk.k',
        '...kKWKKKkRRLbbbbbbRRRkKk',
        '..kKWKKKkRRLbBBBBBBbRRRkK',
        '.kKWKKKkRRRbBgHgBgHgbRR.k',
        'kKWKKKKkRRRbBgGgBgGgbRRr.',
        'kWWnnKKkRRRbBBBBBBBBbRRee',
        'kKWKKKKkRRRbBgHgBgGgbRRrF',
        '.kKWKKKkRRRbBgGgBgggbRR.e',
        '..kKWKKKkRRbBBBBBBBbbRRkK',
        '...kKWKKKkRRbbbbbbbbRRRkk',
        '....kKWKKKkRRRRRRRRRRr.k.',
        '.....kKWKKKkRRrRRRRr.....',
        '......kKWKKkrr.rRRr......',
        '.......kKWKk....rr.......',
        '........kKKk.............',
        '.........kk..............',
      ], false);
    },
  },
  {
    id: 'harpy', R: 7, draw: (S) => {
      S.map([
        '.k.............',
        'kK.k...........',
        '.kKKk...rrr....',
        '...kKkrrRRRrr..',
        '....kRRRLLRRRr.',
        '.k..rRLbBBBRRrs',
        'kKkkRLbBZZBbRrd',
        '.kKKRRbBnHnbRre',
      ]);
    },
  },
  {
    id: 'boulder', R: 12, draw: (S) => {
      S.map([
        '........ddddd..........',
        '.....ddddsssdd.........',
        '....dssssssssddd.......',
        '...dssddssssssssdd.....',
        '..dssdnndsssssssssdd...',
        '..dsdnnndsssbBssssssd..',
        '.dssdnndssssbZBsssssd..',
        '.dsssddsssssssbBsssssd.',
        'dssssssssnnssssssssssd.',
        'dsssssssnnnnsssdddsssd.',
        'dssbbsssnnnnssdnnndssd.',
        'dsbZBsssssnnssdnnndsssd',
        'dssbBBssssssssdsndsssd.',
        '.dsssbssssssssssddssssd',
        '.dssssssssdsssssssssssd',
        '..dssssssdndsssssbBsssd',
        '..dsssssssdsssssbZBssd.',
        '...dddsssssssssssssd...',
        '.....ddssssssssssd.....',
        '.......dddsssdddd......',
        '..........ddd..........',
      ], false);
    },
  },
  {
    id: 'mortar', R: 9, draw: (S) => {
      S.map([
        '.......sssss.......',
        '.....ssdddddss.....',
        '....sdrrrrrrrds....',
        '...sdrRRLLRRRrds...',
        '..sdrRLRRRRRRRrds..',
        '.sdrRRRbbbbbRRRrds.',
        'kkkkkkkbBZZBbRRrds.',
        'KWWWWWkbBFFBbRRrds.',
        'knnnnnkbBFwBbRRrds.',
        'knnnnnkbBFwBbLRrds.',
      ]);
    },
  },
  {
    id: 'bell', R: 11, draw: (S) => {
      S.map([
        '.........kkk.........',
        '........kK.Kk........',
        '........kK.Kk........',
        '.......bbbbbbb.......',
        '......bBZZBBBBb......',
        '.....bBZZBBBBBBb.....',
        '.....bBZBBBBBBBb.....',
        '....bBZBBBBBBBBBb....',
        '....bBZBkWWWkBBBb....',
        '....bBBBWnWnWBBBb....',
        '....bBBBkWWWkBBBb....',
        '...bBZBBBkWkBBBBBb...',
        '...bBZBBBBBBBBBBBb...',
        '..bBZBBBBBBBBBBBBBb..',
        '..bBBBBBBBBBBBBBBBb..',
        '.bZZZZZZZZZZZZZZZZZb.',
        'bBBBBBBBBBBBBBBBBBBBb',
        'bbbbbbbbbbbbbbbbbbbbb',
        '.......nnnnnnn.......',
        '.........kWk.........',
        '..........K..........',
      ], false);
    },
  },
  {
    id: 'penitent', R: 6, draw: (S) => {
      S.map([
        '.............',
        '...kkkk...e..',
        '..kWWWWk.ef..',
        '.kWWWWWWkfe.e',
        'kWWWWWWWkFfe.',
        'kWnnWWWWkFFfe',
        'knnnWWWWkFwFf',
        'kWnnWWWWkFFfe',
        '.kWWWnWWkFfe.',
        '..kWWWWWkfe.e',
        '..WkWkWkkef..',
        '...k.k.k..e..',
        '.............',
      ], false);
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

/**
 * Level 0 dart; each level adds side cannons, relic wings and finally the cathedral frigate nave.
 * Class variants: Pilger (0) is one row slimmer with bone trim, Bastion (2) one row thicker in rust.
 */
export function drawShip(S: Pix, lv: number, cls = 1): void {
  const m = SHIP_MAPS[lv];
  if (cls === 0) S.map(m.slice(1).map((r) => r.replace(/Z/g, 'W')));
  else if (cls === 2) S.map([...m.slice(0, -1), m[m.length - 2], m[m.length - 1]].map((r) => r.replace(/Z/g, 'L').replace(/b/g, 'r')));
  else S.map(m);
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
