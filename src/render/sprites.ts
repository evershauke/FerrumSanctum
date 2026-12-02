import { PAL as P } from './palette';

/**
 * Tiny pixel-art toolbox. Coordinates are relative to the sprite's center pixel; most primitives mirror
 * themselves around the horizontal axis (`sym`), because ships are left/right oriented and symmetric.
 */
export class Pix {
  /** Spots the renderer animates, four numbers each: x, y, kind (LAMP), radius. */
  readonly lamps: number[] = [];

  lamp(x: number, y: number, kind: number, r = 1): void {
    this.lamps.push(x, y, kind, r);
  }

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
    if (rows === ST.engine) this.lamp(dx + 3, dy, LAMP.thrust);
    else if (rows === ST.eye) this.lamp(dx, dy, LAMP.fire, 4);
    else if (rows === ST.rose) this.lamp(dx, dy, LAMP.green, 7);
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

  /** Flying buttress: filled wedge on the hull edge (x, y) rising `n` px towards -y, sloped towards the bow; mirrored. */
  buttress(x: number, y: number, n: number, c: string): void {
    for (let d = 0; d < n; d++) this.box(x + d, y - d, x + n, y - d, c);
    this.box(x + n, y - n, x + n, y - n, c);
  }

  /** Vertical ribs every `step` px (hull framing), mirrored. */
  ribs(x0: number, x1: number, y0: number, y1: number, step: number, c: string): void {
    for (let x = x0; x <= x1; x += step) this.box(x, y0, x, y1, c);
  }

  /** Checkerboard of `c` over the box: two-tone transition without new colors. */
  dither(x0: number, y0: number, x1: number, y1: number, c: string, sym = true): void {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (((x + y) & 1) === 0) this.dot(x, y, c, sym);
  }

  /** Tower rising from (x, y) towards -y: 5 px base, 3 px shaft, needle tip with a lit pixel; mirrored. */
  spire(x: number, y: number, h: number, c: string, tip: string = P.boneLight): void {
    for (let d = 0; d < h; d++) {
      const hw = d < 2 ? 2 : d < h - 2 ? 1 : 0;
      this.box(x - hw, y - d, x + hw, y - d, c);
    }
    this.box(x - 1, y - 2, x - 1, y - h + 3, P.boneLight);
    this.dot(x, y - h, tip);
  }

  cut(x0: number, y0: number, x1: number, y1: number): void {
    this.ctx.clearRect(this.ox + x0, this.oy + y0, x1 - x0 + 1, y1 - y0 + 1);
  }
}

export const LAMP = { thrust: 0, fire: 1, green: 2 } as const;

/** Pixel-map legend: lower case = dark shade, upper case = mid, special letters for highlights. */
export const LEG: Record<string, string> = {
  r: P.rustDark, R: P.rust, L: P.rustLight,
  b: P.bronzeDark, B: P.bronze, Z: P.bronzeLight,
  k: P.boneDark, K: P.bone, W: P.boneLight,
  g: P.greenDark, G: P.green, H: P.greenLight,
  n: P.night, d: P.dusk, s: P.smoke, v: P.void,
  f: P.fire, F: P.fireLight, e: P.ember, w: P.white,
  p: P.violetRim, P: P.violet, q: P.violetCore,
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
  const plate = shade && w >= 27; // big hulls get panel seams, rivets and volume shading
  const at = (xx: number, yy: number): number => (xx < 0 || yy < 0 || xx >= w || yy >= h ? 0 : a[yy * w + xx]);
  // Per column: extent of the solid run, so big hulls read as rounded (light from above, shadow below).
  const top = new Int16Array(w).fill(-1);
  const bot = new Int16Array(w).fill(-1);
  for (let xx = 0; xx < w; xx++) for (let yy = 0; yy < h; yy++) if (a[yy * w + xx]) { if (top[xx] < 0) top[xx] = yy; bot[xx] = yy; }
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
      if (plate && bot[xx] - top[xx] > 8) {
        const t = (yy - top[xx]) / (bot[xx] - top[xx]);
        if (t < 0.18) add += 14;
        else if (t > 0.86) k *= 0.62;
        else if (t > 0.68) k *= (xx + yy) & 1 ? 0.8 : 0.9; // dithered core shadow
      }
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
      S.lamp(6, 0, LAMP.thrust);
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
      S.lamp(9, 0, LAMP.thrust);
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
        '.......bb.bb...',
        '......bZbbZbb..',
        '.....gGbGGbGg..',
        '...ggGGGGGGGGg.',
        '..gGHHGGGGGGGGg',
        '.gGkkkkGGgGgGGg',
        'gGkWWWKkGgGgGGb',
        'gGkWnWnkGGGGGZb',
      ]);
      S.lamp(8, 0, LAMP.thrust);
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
      S.hull(-21, -13, 4, 10, P.rustDark);
      S.ell(-13, 0, 7, 10, P.rustDark);
      S.box(-14, -11, 17, 11, P.rust);
      S.box(-13, -11, 17, -11, P.rustLight);
      S.ribs(-10, 8, -10, -3, 6, P.rustDark);
      const cc = [P.bronze, P.green, P.rust, P.bronzeDark];
      for (let i = 0; i < 4; i++) {
        const x = -10 + i * 5;
        S.box(x, -16, x + 4, -11, P.night);
        S.box(x, -15, x + 3, -12, cc[i]);
        S.box(x, -15, x + 3, -15, P.boneDark);
        S.dot(x + 2, -13, P.night);
      }
      S.box(-12, -1, 8, 1, P.smoke);
      for (let x = -11; x <= 7; x += 3) S.dot(x, 0, P.boneDark, false);
      S.box(9, -10, 17, 10, P.bronzeDark);
      S.box(9, -10, 17, -10, P.bronzeLight);
      S.stamp(ST.windowR, 13, 0);
      S.box(11, -15, 13, -11, P.smoke);
      S.dot(12, -15, P.ember);
      S.stamp2(ST.turret, -13, -9);
      S.stamp(ST.skull, -17, 0);
      S.stamp2(ST.engine, 20, -4);
      S.stamp2(ST.engine, 20, -9);
    },
  },
  {
    id: 'platform', R: 28, draw: (S) => {
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * Math.PI * 2;
        const x = Math.round(Math.cos(a) * 25.5);
        const y = Math.round(Math.sin(a) * 25.5);
        S.box(x - 1, y - 1, x + 1, y + 1, P.rustDark, false);
      }
      S.ell(0, 0, 24, 24, P.rustDark);
      S.ell(0, 0, 22, 22, P.bronzeDark);
      S.ell(0, 0, 20, 20, P.bronze);
      S.ell(0, 0, 15, 15, P.bronzeDark);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        for (let r = 12; r <= 20; r++) S.dot(Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r), P.rustDark, false);
      }
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        S.stamp(ST.eye, Math.round(Math.cos(a) * 19), Math.round(Math.sin(a) * 19));
      }
      S.stamp2(ST.cannon, -21, -15);
      S.stamp2(ST.cannon, -19, -6);
      S.spire(0, -24, 4, P.bone);
      S.stamp2(ST.engine, 25, -4);
      S.ell(0, 0, 12, 12, P.night);
      S.ell(0, 0, 10, 10, P.rustDark);
      S.dither(-10, -10, 10, -8, P.night);
      S.skull(0, 0, P.boneLight, 2);
    },
  },
  {
    id: 'mine', R: 8, draw: (S) => {
      S.map([
        '.......Z.......',
        '..Z....b....Z..',
        '...b..kkk..b...',
        '....kkbbbkk....',
        '....kbBBBbk....',
        '...kbBrrrBbk...',
        '..kbBrLLLrBbk..',
        'Zbkbr' + 'LFwFL' + 'rbkbZ',
      ]);
    },
  },
  {
    id: 'cherub', R: 11, draw: (S) => {
      S.map([
        '..............WWk....',
        '.............WKKk....',
        '............WKKkk....',
        '...........WKKKk.....',
        '..........WKKKk......',
        '.........kKKkk.......',
        '.......ZZkkk.........',
        '.....ZBBBZk..kk......',
        '...ZBBFFBBbkkrrk.....',
        '.ZBBFwFBBBBbbrrrkk...',
        'wFBBFFBBBBbbrrRRLffF.',
      ]);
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
      S.hull(-14, -7, 9, 13, P.boneDark);
      S.hull(-13, -8, 8, 11, P.bone);
      S.box(-13, -11, -12, 11, P.boneLight);
      S.box(-12, -1, -9, 1, P.rust);
      S.box(-11, -6, -10, 6, P.rust);
      S.dot(-11, 0, P.rustLight);
      for (const y of [-9, 9]) S.dot(-10, y, P.boneLight, false);
      S.box(-7, -9, 10, 9, P.boneDark);
      S.box(-7, -9, 10, -9, P.bone);
      S.ribs(-5, 9, -8, -6, 3, P.smoke);
      S.buttress(-3, -10, 3, P.boneDark);
      S.spire(6, -10, 4, P.bone);
      S.stamp(ST.windowR, 2, 0);
      S.stamp2(ST.skullS, -3, -4);
      S.stamp2(ST.engine, 12, -5);
    },
  },
  {
    id: 'frigate', R: 24, draw: (S) => {
      S.arch(-8, 16, 16, P.boneDark);
      S.arch(-9, 13, 10, P.bone);
      S.ribs(-20, -11, -3, -1, 3, P.boneDark);
      S.box(-8, -11, 21, 11, P.rustDark);
      S.box(-6, -9, 19, 9, P.rust);
      S.box(-6, -9, 19, -9, P.rustLight);
      for (let i = 0; i < 3; i++) S.stamp2(ST.windowR, 1 + i * 6, -4);
      S.buttress(-4, -12, 4, P.boneDark);
      S.buttress(9, -12, 4, P.boneDark);
      S.spire(4, -12, 5, P.bone);
      S.spire(16, -12, 8, P.bone);
      S.stamp2(ST.cannon, -12, -8);
      S.stamp(ST.skull, -13, 0);
      S.stamp2(ST.engine, 22, -3);
      S.stamp2(ST.engine, 22, -8);
    },
  },
  {
    // A reawakened wreck: broken in two, the stern sagging, bare ribs over a green reactor, one bridge tower left.
    id: 'battlecruiser', R: 32, draw: (S) => {
      // Bow: a hooked ram with the figurehead.
      for (let x = -32; x <= -5; x++) {
        const hw = Math.min(13, Math.round((x + 32) * 0.62));
        const jag = x > -11 ? ((x * 7) % 5 + 5) % 5 : 0;
        S.box(x, -hw + jag, x, hw - 1, P.boneDark, false);
        if (hw > 3) S.box(x, -hw + jag + 2, x, hw - 3, x < -20 ? P.bone : P.rustDark, false);
      }
      S.box(-31, 3, -22, 4, P.boneDark, false);
      S.box(-31, 5, -29, 9, P.boneDark, false);
      S.box(-32, 9, -30, 10, P.boneLight, false);
      S.ell(-19, 0, 6, 5, P.rustDark);
      S.skull(-19, 0, P.boneLight, 2);
      S.stamp(ST.cannon, -14, -10);
      S.stamp(ST.windowR, -9, 4);
      // The breach: keel, ribs of uneven height and the reactor still burning inside.
      S.box(-6, 1, 8, 3, P.smoke, false);
      S.box(-7, -8, 9, -7, P.boneDark, false);
      S.box(-7, 9, 4, 9, P.smoke, false);
      for (const [x, a, b] of [[-5, -9, 10], [-1, -14, 7], [3, -6, 13], [7, -12, 9]]) {
        S.box(x, a, x, b, P.smoke, false);
        S.dot(x + 1, a, P.boneDark, false);
        S.dot(x - 1, b, P.boneDark, false);
      }
      S.ell(1, 2, 5, 5, P.greenDark, false);
      S.ell(1, 2, 3, 3, P.green, false);
      S.ell(1, 2, 1, 1, P.greenLight, false);
      S.lamp(1, 2, LAMP.green, 9);
      // Stern, dropped three pixels: torn plating, dead and living windows.
      for (let x = 8; x <= 29; x++) {
        const jag = x < 14 ? ((x * 11) % 7 + 7) % 7 : 0;
        S.box(x, -11 + jag, x, 17 - (jag >> 1), P.night, false);
        S.box(x, -9 + jag, x, 15 - (jag >> 1), P.dusk, false);
        S.dot(x, -11 + jag, P.boneDark, false);
      }
      S.box(14, 3, 29, 4, P.bronzeDark, false);
      for (let i = 0; i < 3; i++) {
        S.stamp(ST.window, 17 + i * 5, -4);
        S.stamp(i === 1 ? ST.grille : ST.window, 17 + i * 5, 10);
      }
      S.ribs(13, 27, 6, 8, 5, P.night);
      // Bridge tower with leaning mast, snapped spire stumps, antennae torn loose underneath.
      S.box(15, -22, 25, -12, P.rustDark, false);
      S.box(17, -26, 23, -22, P.dusk, false);
      S.box(15, -22, 25, -22, P.boneDark, false);
      for (let x = 17; x <= 23; x += 3) S.box(x, -19, x, -16, P.greenLight, false);
      for (let d = 0; d < 6; d++) S.dot(20 + (d >> 1), -27 - d, P.bone, false);
      S.box(-3, -19, -2, -15, P.boneDark, false);
      S.box(5, -16, 6, -13, P.boneDark, false);
      S.box(11, -17, 12, -12, P.bone, false);
      for (let d = 0; d < 11; d++) S.dot(13 + (d >> 2), 18 + d, P.smoke, false);
      for (let d = 0; d < 7; d++) S.dot(25 - (d >> 1), 18 + d, P.smoke, false);
      S.box(21, 18, 29, 21, P.rustDark, false);
      for (const [x, y] of [[9, -5], [10, -4], [10, -3], [11, -2], [-8, -5], [-7, -4]]) S.dot(x, y, P.greenLight, false);
      S.stamp2(ST.turret, 25, -8);
      S.stamp(ST.engine, 31, 12);
      S.stamp(ST.engine, 31, -3);
    },
  },
  {
    id: 'rock', R: 10, draw: (S) => {
      const g = S.ctx;
      for (let y = -10; y <= 10; y++) {
        for (let x = -10; x <= 10; x++) {
          const a = Math.atan2(y, x);
          const edge = 8 + 0.7 * Math.sin(a * 3 + 1) + 0.4 * Math.sin(a * 5 + 2);
          const r = Math.hypot(x, y);
          if (r > edge) continue;
          const lit = (-x - y) / (r + 0.01); // 1 = faces the light (top left)
          // Lighter than the other enemies' dark metal so it still reads against the dark sky in greyscale.
          let c: string = P.bronzeDark;
          if (r > edge - 1.8 && lit > 0.45) c = P.bone;
          else if (r > edge - 2.5 && lit < -0.25) c = P.smoke;
          g.fillStyle = c;
          g.fillRect(S.ox + x, S.oy + y, 1, 1);
        }
      }
      S.ell(1, 2, 2, 2, P.smoke, false);
      S.box(0, 1, 1, 1, P.dusk, false);
      S.dot(3, 3, P.bone, false);
      S.ell(-3, -2, 1, 1, P.smoke, false);
      S.dot(-4, -3, P.dusk, false);
      S.dot(4, -3, P.rust, false);
      S.dot(5, -2, P.rustLight, false);
      S.dot(-5, 3, P.rust, false);
    },
  },
  {
    id: 'turret', R: 8, draw: (S) => {
      S.map([
        '.....ksssssk.....',
        '...kssddddddsk...',
        '..ksdbbbbbbbdsk..',
        '.ksdbBZZZBBBbdsk.',
        '.ksbBZBBBBBBBbsk.',
        'ksdbZBBBBBBBBbdsk',
        'kkkkkkkbBBBnBBbsk',
        'WWWWWWZkBBnLnBbsk',
        'kkkkkkkbBBnFnBbdk',
      ]);
    },
  },
  {
    id: 'sentinel', R: 14, draw: (S) => {
      S.box(-11, -12, 12, 12, P.smoke);
      for (let x = -11; x <= 11; x += 4) S.box(x, -14, x + 1, -13, P.smoke);
      S.box(-11, -12, 12, -12, P.boneDark);
      for (const y of [-9, -5]) S.box(-10, y, 11, y, P.dusk);
      for (let x = -8; x <= 10; x += 6) S.box(x, -12, x, -10, P.dusk);
      for (let x = -5; x <= 10; x += 6) S.box(x, -8, x, -6, P.dusk);
      S.box(-13, -8, -11, 8, P.dusk);
      S.box(-13, -8, -13, 8, P.smoke);
      S.stamp2(ST.grille, 8, -8);
      S.ell(-1, 0, 7, 6, P.night);
      S.ell(-1, 0, 6, 5, P.rustDark);
      S.skull(-1, 0, P.bone, 2);
      S.box(-3, 0, -2, 1, P.fire, false);
      S.box(1, 0, 2, 1, P.fire, false);
      S.stamp2(ST.cannon, -8, -10);
      S.stamp2(ST.eye, 9, -2);
    },
  },
  {
    id: 'siege', R: 26, draw: (S) => {
      S.box(-25, 15, 23, 24, P.night);
      S.box(-24, 16, 22, 23, P.smoke);
      for (let x = -23; x <= 21; x += 3) S.box(x, 16, x, 23, P.dusk);
      S.box(-24, 19, 22, 20, P.night);
      for (let x = -20; x <= 18; x += 8) S.ell(x, 19, 2, 2, P.boneDark);
      S.hull(-24, -18, 9, 15, P.rustDark);
      S.box(-18, -15, 20, 15, P.rustDark);
      S.box(-17, -13, 19, 13, P.rust);
      S.box(-17, -13, 19, -13, P.rustLight);
      S.ribs(-14, 18, -12, -9, 4, P.rustDark);
      S.stamp2(ST.crate, -12, -8);
      S.stamp2(ST.grille, 15, -8);
      S.box(17, -14, 19, -11, P.smoke);
      S.dot(18, -14, P.ember);
      S.ell(4, 0, 12, 12, P.night);
      S.ell(4, 0, 11, 11, P.bronzeDark);
      S.ell(4, 0, 9, 9, P.bronze);
      S.box(-26, -3, -8, 3, P.night);
      S.box(-25, -2, -8, 2, P.boneDark);
      S.box(-25, -1, -8, -1, P.boneLight, false);
      S.box(-26, -4, -23, 4, P.bone);
      S.box(-25, -4, -25, 4, P.boneDark);
      S.skull(4, 0, P.boneLight, 2);
      S.stamp2(ST.engine, 22, -6);
    },
  },
  {
    id: 'core', R: 30, draw: (S) => {
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + Math.PI / 12;
        for (let r = 24; r <= 29; r++) {
          const x = Math.round(Math.cos(a) * r);
          const y = Math.round(Math.sin(a) * r);
          const w = r < 27 ? 1 : 0;
          S.box(x - w, y - w, x + w, y + w, P.boneDark, false);
        }
      }
      S.ell(0, 0, 26, 26, P.smoke);
      S.ell(0, 0, 24, 24, P.dusk);
      for (let k = 0; k < 32; k++) {
        const a = (k / 32) * Math.PI * 2;
        S.dot(Math.round(Math.cos(a) * 25), Math.round(Math.sin(a) * 25), k % 2 ? P.rust : P.boneDark, false);
      }
      S.ell(0, 0, 20, 20, P.rustDark);
      S.ell(0, 0, 17, 17, P.smoke);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        S.stamp(ST.eye, Math.round(Math.cos(a) * 21), Math.round(Math.sin(a) * 21));
      }
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        S.stamp(ST.skullS, Math.round(Math.cos(a) * 13), Math.round(Math.sin(a) * 13));
      }
      S.ell(0, 0, 9, 9, P.night);
      S.box(-9, -1, 9, 1, P.bronzeDark);
      S.box(-1, -9, 1, 9, P.bronzeDark, false);
      S.ell(0, 0, 6, 6, P.rust);
      S.ell(0, 0, 4, 4, P.fire);
      S.ell(0, 0, 2, 2, P.fireLight);
      S.lamp(0, 0, LAMP.fire, 11);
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
        '..............k....',
        '............kks....',
        '..........kksds....',
        '........kksddsk....',
        '......kkssddsdsk...',
        '....kkKKsdsddsdsk..',
        '..kkKKKKKksdsddsdk.',
        '.kKWKKKKKKKkssdsdsk',
        'kKeKKKKKKKKKkkk.k..',
        'WKKKKKKKKKKKKKkk...',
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
    // Three pieces: two tall tower shields held on struts, and between them the helmeted keeper with its lance.
    id: 'warden', R: 28, draw: (S) => {
      for (let x = -19; x <= 21; x++) {
        const outer = x < -5 ? 17 + Math.round((x + 19) * 0.78) : x > 15 ? 28 - (x - 15) : 28;
        const inner = x < -13 ? 12 : 10;
        S.box(x, -outer, x, -inner, P.night);
        if (outer - inner > 3) S.box(x, -outer + 2, x, -inner - 2, P.dusk);
        S.box(x, -outer, x, -outer + 1, P.bone);
        S.dot(x, -inner, P.bronzeDark);
      }
      S.box(2, -26, 4, -12, P.bronze);
      S.box(-7, -21, 14, -19, P.bronze);
      S.box(2, -26, 2, -12, P.bronzeLight);
      S.box(-7, -21, 14, -21, P.bronzeLight);
      S.stamp2(ST.skullS, 3, -20);
      for (const x of [-9, 12]) { S.stamp2(ST.windowR, x, -16); S.box(x - 1, -9, x + 1, -7, P.bronzeDark); }
      for (const [x, h] of [[-3, 3], [9, 3]]) S.spire(x, -27, h, P.bone);
      // The keeper: ribbed torso, helmet with a burning visor, lance.
      S.hull(-10, 22, 5, 7, P.night);
      S.hull(-9, 20, 4, 6, P.dusk);
      S.ribs(-4, 16, -5, -2, 4, P.bone);
      S.box(-9, 0, 18, 0, P.bronzeDark);
      S.stamp(ST.rose, 12, 0);
      S.ell(-15, 0, 8, 7, P.boneDark);
      S.ell(-16, 0, 6, 5, P.bone);
      S.box(-21, -2, -13, 1, P.void, false);
      S.box(-20, -1, -18, 0, P.fire, false);
      S.box(-15, -1, -14, 0, P.fire, false);
      S.dot(-19, -1, P.fireLight, false);
      S.box(-11, -9, -9, -7, P.bronze);
      S.box(-28, 4, -6, 4, P.boneLight, false);
      S.box(-28, 5, -6, 5, P.bronzeDark, false);
      S.dot(-28, 3, P.boneLight, false);
      S.box(-27, 3, -26, 6, P.boneLight, false);
      S.stamp2(ST.cannon, -17, -13);
      S.stamp(ST.engine, 26, 0);
      S.stamp2(ST.engine, 24, -16);
    },
  },
  {
    // An enthroned pontiff: mitred death's head in front of a fan of organ pipes that sweeps back like wings.
    id: 'pontifex', R: 36, draw: (S) => {
      for (let i = 0; i < 8; i++) {
        const x = -8 + i * 5;
        const top = -(15 + Math.round(i * 2.9));
        S.box(x - 2, top + 2, x + 1, -4, P.bronzeDark);
        S.box(x - 1, top + 2, x, -4, P.bronze);
        S.box(x - 1, top + 2, x - 1, -4, P.bronzeLight);
        S.box(x - 2, top, x + 1, top + 1, P.boneLight);
        S.box(x - 1, top + 6, x, top + 8, P.void);
      }
      S.box(-10, -15, 30, -14, P.boneDark);
      // Robe with a great cross-shaped stole.
      S.hull(-18, 31, 7, 13, P.night);
      S.hull(-16, 29, 6, 11, P.dusk);
      for (let x = -12; x <= 28; x += 5) S.box(x, -9 - Math.round((x + 12) * 0.08), x, -3, P.violetRim);
      S.box(-16, -2, 30, 2, P.bronzeDark);
      S.box(-16, -1, 30, 0, P.bronze);
      S.box(-2, -22, 2, -3, P.bronze);
      S.box(-2, -22, -2, -3, P.bronzeLight);
      S.box(-5, -23, 5, -22, P.boneLight);
      S.stamp2(ST.windowR, 8, -8);
      S.stamp2(ST.window, 19, -9);
      S.ell(10, 0, 6, 6, P.night);
      S.stamp(ST.rose, 10, 0);
      S.ell(26, 0, 5, 5, P.rustDark);
      S.ell(26, 0, 3, 3, P.fire);
      S.dot(26, 0, P.fireLight);
      S.lamp(26, 0, LAMP.fire, 9);
      // Mitre, pointing at the player, and the face beneath it.
      S.hull(-36, -23, 0, 10, P.boneDark);
      S.hull(-34, -23, 0, 8, P.bone);
      S.box(-33, 0, -23, 0, P.bronzeLight, false);
      S.box(-27, -4, -26, 0, P.bronzeLight);
      S.box(-22, -11, -21, 11, P.bronze);
      S.dot(-22, -11, P.boneLight);
      S.ell(-15, 0, 7, 7, P.rustDark);
      S.skull(-15, 0, P.boneLight, 2);
      for (const [x, h] of [[-16, 6], [-10, 4]]) S.spire(x, -10, h, P.bone);
      S.stamp2(ST.cannon, -17, -17);
      S.stamp2(ST.turret, 22, -18);
      S.stamp2(ST.engine, 34, -6);
      S.stamp2(ST.engine, 34, -11);
    },
  },
  // --- Stage-specific additions ---
  {
    // An open pincer shape in metal: a round fiery glow here read as an orange bullet.
    id: 'ember', R: 4, draw: (S) => {
      S.map([
        '.....KK....',
        '......ZB...',
        '.KWKk..BB..',
        '.....kLRBb.',
        '...kLLRRRr.',
        '..KWnnRBrre',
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
    id: 'borer', R: 10, draw: (S) => {
      // Rock body with a bronze drill bit at the bow (left), exhaust glow at the stern.
      S.map([
        '.............sss...',
        '..........sddddss..',
        '.......sddrrRRRrds.',
        '.....sdrrRRRLRRRrd.',
        '...kZsdrRRRRRRRRrd.',
        '..kBZBsdrRRLRRRrds.',
        '.kBZBBkkdrRRRRRrds.',
        '.kBBBBBkkdddrrrdds.',
        'KZBBBBBBkkkdddddd..',
        'WKZBBBBBBkddddFFf..',
      ]);
    },
  },
  {
    // Blasting charge: riveted rust canister with prongs and a glowing fuse eye.
    id: 'charge', R: 7, draw: (S) => {
      S.map([
        '......k......',
        '..k...W...k..',
        '...WkrrrkW...',
        '...krRLRRrk..',
        '..krRbbbRRrk.',
        'kWkrbBnBbRrkW',
        '..krbnFnbRrk.',
      ]);
      S.lamp(0, 0, LAMP.fire, 2);
    },
  },
  {
    // Ore crusher: rust drum with a bronze chute at both ends (it pours from the end facing the screen).
    id: 'crusher', R: 8, draw: (S) => {
      S.map([
        '.......kFk.......',
        '......kFwFk......',
        '......kbnbk......',
        '.....kbBBBbk.....',
        '...kkrrrrrrrkk...',
        '.kkrRRLRRRLRRrkk.',
        'kWbRRRRRRRRRRRbWk',
        'kWbZZbbbbbbbZZbWk',
      ]);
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
  {
    // Acolyte: hooded candle bearer in a dark robe with a rust stole, the candle held forward.
    id: 'acolyte', R: 7, draw: (S) => {
      S.map([
        '.......kkk....',
        '.....kkWWWk...',
        '....kWKKRRr...',
        '...kWKRRRRRRr.',
        '..kWKnnnRRkWk.',
        '..kWnnwnRRkWkr',
        '.F.kWnnnRRkWkr',
        'FwF.kWKRRRkWkr',
      ]);
      S.lamp(-6, 0, LAMP.fire, 2);
    },
  },
  {
    // Chain twin: an iron manacle block with two forward hooks.
    id: 'shackle', R: 6, draw: (S) => {
      S.map([
        '..KKK........',
        '.KW..........',
        '.K..bbbbbb...',
        '.KkkbZZZBBb..',
        '..kkbBBBBBbkK',
        '....bBnnnBbs.',
        '....bBnHHBbsr',
      ]);
    },
  },
  {
    // Aegis bearer: bone hull with a green projector fork on the stern; its shield is drawn by the renderer.
    id: 'aegis', R: 11, draw: (S) => {
      S.map([
        '.........kk............',
        '.......kkKWbk......gH...',
        '.....kkKWWWbbk....gHG...',
        '...kkKWWbbbbbbkk..gG....',
        '..kKWWbbZZZbbbbkkkgG....',
        '.kKWbbZZBBBZbbbbbbbGH...',
        'kKWbbZBBkKKkBBbbbbbbH...',
        'kWbbZBBkKWWKkBBbbrrbG...',
        'kKbbBBkKWnnWKkBBrrRrbG..',
        'kkbbBkKWnHHnWKkBrRRLrG..',
        '.kkbBkKWnHHnWKkBrRrrb...',
        '..kkbBBkKWWKkBBBrrbb....',
      ]);
      S.lamp(8, 0, LAMP.green, 2);
    },
  },
  {
    // Reliquary shrine, shut: a long bone coffin lid with a bronze cross, seam along the middle.
    id: 'casket', R: 9, draw: (S) => {
      S.map([
        '.....kkkk..........',
        '...kkKWWbkkkkk.....',
        '.kkKWWWWbWWWWWkkkk.',
        'kKWWbbbbZbbbbWWKKsk',
        'kKWWWWWWbWWWWWWWKsk',
        'kKKKKKKKbKKKKKKKKsk',
        'bbbbbbbbbbbbbbbbbbb',
      ]);
    },
  },
  {
    // The same shrine opened: both lid halves lifted off a dark inside with a skull.
    id: 'casket_open', R: 9, draw: (S) => {
      S.map([
        '.....kkkk..........',
        '...kkKWWbkkkkk.....',
        '.kkKWbbbZbbbWWkkkk.',
        'kKKKKKKKbKKKKKKKKk.',
        '...b.W.W.W.W.W.b...',
        '...bnnnnnnnnnnnbs..',
        '..bnnWWWWnnnrrrbss.',
        '..bnWnnWWWnrRRRbsr.',
        '..bnWWWnWWnrRLRbsr.',
      ]);
    },
  },
];

// --- Player ship (faces right) --------------------------------------------------------------------------

export const SHIP_RX = [10, 11, 13, 16];
export const SHIP_RY = [6, 8, 10, 12];

/**
 * [class][level], top half including the centre row. Each class has its own silhouette: Pilger swept bird wings,
 * Zealot a trident with forward cannons, Bastion a blunt ram (one row thicker). Mostly bone (brightest mass on
 * screen in grayscale) around a dark core that frames the hitbox dot.
 */
const SHIP_MAPS = [
  [
    [
      'WWW..................',
      '.kKWW................',
      '..kKKWW..............',
      '....kKKWWW...........',
      '.....bKKKnnnWWW......',
      '..rbKKKKnnnnnWWWW....',
      'rLBKKKKKnnnnnKKWWWWWk',
    ],
    [
      'WWWW...................',
      '.kKWWW.................',
      '..rkKKWW...............',
      '....kKKKWW.............',
      '.kWWWWKKKWW............',
      '...rbbKKKKWWW..........',
      '......bKKKnnnWWW.......',
      '..rbbKKKKnnnnnKKWWWW...',
      'rLBKKKKKKnnnnnKKKWWWWWk',
    ],
    [
      'WWWWW......................',
      '.kKKWWW....................',
      '..rbKKKWW..................',
      '....rkKKKWW................',
      '.kWWWWWKKKKWW.....kWWWk....',
      '...rbbbKKKKKWW...kKKk......',
      '.....kWWWKKKKKWWWKKk.......',
      '......rbbKKKKKKKKWW........',
      '........bKKKnnnKKKWWW......',
      '..rbbKKKKKKnnnnnKKKKWWWW...',
      'rLBKKKKKKKKnnnnnKKKKKWWWWWk',
    ],
    [
      'WWWWWW...........................',
      '.kKKKWWW.........................',
      '..rbKKKKWW.......kW..............',
      '....rkKKKKWW....kWKk.............',
      '.kWWWWWKKKKKWW..kKKk....kWWWWk...',
      '...rbbbKKKKKKKWWkKKk...kKKk......',
      '.....kWWWWKKKKKKKKKWWWWKKk.......',
      '......rbbbKKKKKKKKKKKKKWW........',
      '.....kWWWWWKKKKKKKKKKKKKWWWW.....',
      '........rbbKKbKbKbKbKbKKKKKWWW...',
      '..........bKKKKnnnKKKKKKKKKKKWW..',
      '..rbbKKKKKKKKKnnnnnKKKKKKKKKWWWW.',
      'rLBKKKKKKKKKKKnnnnnKKKKKKKKWWWWWk',
    ],
  ],
  [
    [
      '....kWWWWWWk.........',
      '....kKKk.............',
      '....rKKW.............',
      '....bBKKW............',
      '..r.bBKKKnnnW........',
      '..rbBKKKnnnnnWWWW....',
      'rLBZZKKKnnnnnKKKWWWWk',
    ],
    [
      '...kWWWWWWWk...........',
      '...kKKKk...............',
      '...rKKKW...............',
      '....bKKKW.kWWWWWWk.....',
      '....bBKKKWkKk..........',
      '..r.bBKKKKKWW..........',
      '..rbBBKKKKnnnWW........',
      '.dbBZZKKKnnnnnKWWWW....',
      'rLBZZKKKKnnnnnKKKKWWWWk',
    ],
    [
      '....kWWWWWWWWk.............',
      '....kKKKKk.................',
      '....rKKKKW.................',
      '....rBKKKKWk..kWWWWWWWk....',
      '....bBBKKKKW.kKKk..........',
      '......bBKKKKWKKk...........',
      '..r...bBKKKKKKKWWk.........',
      '..rr.bBBKKKKKKKKKWWk.......',
      '..rbBBZKKKKKnnnKKKKWWk.....',
      '.dbBZZKKKKKnnnnnKKKKKWWWW..',
      'rLBZZZKKKKKnnnnnKKKKKKWWWWk',
    ],
    [
      '.....kW..........................',
      '....kKKWWWWWWWWk.................',
      '....rKKKk.......kW...............',
      '....rBKKKW.....kWKk..............',
      '....rBKKKKWk...kKKk..kWWWWWWWk...',
      '....bBBKKKKKWWWWKKKWWKKk.........',
      '......bBKKKKKKKKKKKKKKKWk........',
      '....kWWWBKKKKKKKKKKKKKKKKWWWWWk..',
      '..r...bBBKbKbKbKbKbKkKKKKKKk.....',
      '..rr.bBZKKKKKKKKKKKKKKKKKKWWk....',
      '..rbBBZZKKKKKKKnnnKKKKKKKKKKKWW..',
      '.dbBZZZZKKKKKKnnnnnKKKKKKKKKKWWWW',
      'rLBZZZKKKKKKKKnnnnnKKKKKKKKKWWWWk',
    ],
  ],
  [
    [
      '...kWWWWk............',
      '...kKKKKWk...........',
      '...rLLKKKWk..........',
      '...rRLLKKKWWWWk......',
      '..rrRLLKKKKKKKWWk....',
      '.drRLLKKKnnnKKKKWWk..',
      'rrRLLKKKnnnnnKKKKKWWk',
      'rLRLZKKKnnnnnKKKKKKWW',
    ],
    [
      '...kWWWWWk.............',
      '...kKKKKKWk............',
      '...rLLKKKKWk...........',
      '...rRLLKKKKWWWWWk......',
      '....RLLKKKKkkkkk.......',
      '...rRLLKKKKWWWWk.......',
      '..rrRLLKKKKKKKKWWWk....',
      '.drRLLKKKKnnnKKKKKWk...',
      'rrRLLZKKKnnnnnKKKKKWWk.',
      'rLRLZZKKKnnnnnKKKKKKKWW',
    ],
    [
      '....kWWWWWWk...............',
      '....kKKKKKKWk..............',
      '....rLLKKKKKWk.............',
      '....rRLLKKKKKWWWWWWWk......',
      '.....RLLKKKKKkkkkkk........',
      '....rRLLKKKKKWWWWk.........',
      '...rrRLLKKKKKKKKKWk........',
      '....rRLLKKKKKKKKKKWWWWWk...',
      '..rrrRLLKKKKKKKKKKKkkkk....',
      '.drRRLLKKKKKnnnKKKKKKWWk...',
      'rrRLLZZKKKKnnnnnKKKKKKKWWk.',
      'rLRLZZZKKKKnnnnnKKKKKKKKKWW',
    ],
    [
      '....kWWk.........................',
      '....kKKWWWWWWk...................',
      '....rLKKKKKKKWk..kW..............',
      '....rLLKKKKKKKWWkWKk.............',
      '....rRLLKKKKKKKKWKKWWWWWWWWWk....',
      '.....RLLKKKKKKKKKKKkkkkkkkk......',
      '....rRLLKKKKKKKKKKKWWWWWk........',
      '...rrRLLKKKKKKKKKKKKKKKKWWk......',
      '....rRLLKKKKKKKKKKKKKKKKKKWWWWWWk',
      '..r.rRLLKbKbKbKbKbKkKkKKKKKkkkk..',
      '..rrrRRLLKKKKKKKKKKKKKKKKKKKWWk..',
      '.drRRLLLKKKKKKKnnnKKKKKKKKKKKKWk.',
      'rrRLLZZZKKKKKKnnnnnKKKKKKKKKKKKWW',
      'rLRLZZZZKKKKKKnnnnnKKKKKKKKKKKKWW',
    ],
  ],
];

/** Level 0 dart; each level adds side cannons, relic wings and finally the cathedral frigate nave. */
export function drawShip(S: Pix, lv: number, cls = 1): void {
  S.map(SHIP_MAPS[cls][lv]);
  // Livery and fittings only recolour hull pixels, so the silhouette stays as the maps draw it.
  S.ctx.globalCompositeOperation = 'source-atop';
  shipDetails(S, lv, cls);
  S.ctx.globalCompositeOperation = 'source-over';
}

/** Class colours (dark, light): Pilger green, Zealot red, Bastion bronze. */
const LIVERY = [[P.green, P.greenLight], [P.rust, P.rustLight], [P.bronzeDark, P.bronze]] as const;

/** Each level adds fittings; the dark core around the hitbox stays untouched. */
function shipDetails(S: Pix, lv: number, cls: number): void {
  const [dark, light] = LIVERY[cls];
  const rx = SHIP_RX[lv];
  const ry = SHIP_RY[lv] + 1;
  // Heraldic band across the wings, a second one from level 1, and a painted prow.
  S.box(-6, -ry, -6, -3, dark);
  S.box(-5, -ry, -5, -3, light);
  if (lv >= 1) S.box(-rx + 2, -ry, -rx + 2, -3, dark);
  S.box(rx - 6, -1, rx - 5, 1, dark, false);
  S.box(rx - 4, 0, rx - 4, 0, light, false);
  // Engine block.
  S.box(-rx + 3, -2, -rx + 3, 2, P.bronzeDark, false);
  if (lv >= 2) {
    // Bronze keel to both sides of the core and a row of lit lancet windows.
    S.box(-rx + 4, 0, -6, 0, P.bronzeLight, false);
    for (let x = -3; x <= 3; x += 3) {
      S.box(x, -5, x, -4, P.night);
      S.dot(x, -4, P.fireLight);
    }
  }
  if (lv === 3) {
    // The cathedral frigate: stained glass down the nave and a rose window astern.
    for (let i = 0; i < 4; i++) {
      const x = 5 + i * 3;
      S.box(x, -3, x, -2, i & 1 ? P.greenLight : P.rustLight);
      S.dot(x, -4, P.bronzeDark);
    }
    S.ell(-10, 0, 2, 2, P.bronzeDark, false);
    S.ell(-10, 0, 1, 1, light, false);
    S.dot(-10, 0, P.fireLight, false);
    for (let x = -13; x <= 1; x += 7) S.box(x, -ry, x + 1, -ry + 4, dark);
  }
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

// --- Dialogue portraits (24×24, framed in void, front view) --------------------------------------------

export interface PortraitArt {
  id: string;
  rows: string[];
}

const FR = 'vvvvvvvvvvvvvvvvvvvvvvvv';
/** Wraps 22 interior rows (22 chars each) in the 1 px void frame. */
const frame = (inner: string[]): string[] => [FR, ...inner.map((r) => `v${r}v`), FR];

export const PORTRAIT_ART: PortraitArt[] = [
  {
    // Mother Ysolde: old hooded confessor, gentle sad face.
    id: 'ysolde', rows: frame([
      'nnnnnnnnnnnnnnnnnnnnnn',
      'nnnnnnnkkKKKKkknnnnnnn',
      'nnnnnkKKWWWWWWKKknnnnn',
      'nnnnkKWWWWWWWWWWKknnnn',
      'nnnkKWWkkkkkkkkWWKknnn',
      'nnkKWWkddddddddkWWKknn',
      'nkKWkdWWWWWWWWWWdkWKkn',
      'nkKWkdWWWWWWWWWWdkWKkn',
      'nkKWkdWWvWWWWvWWdkWKkn',
      'nkKWkdWWkWWWWkWWdkWKkn',
      'nkKWkdWWWWkkWWWWdkWKkn',
      'nkKWkdWWWWWWWWWWdkWKkn',
      'nkKWkdWWWWkkWWWWdkWKkn',
      'nkKWkdWWWkWWkWWWdkWKkn',
      'nkKWkddWWWWWWWWddkWKkn',
      'nkKKkkddWWWWWWddkkKKkn',
      'nkKKKkkkkWWWWkkkkKKKkn',
      'nkKKKKKkkkkkkkkkkKKKKn',
      'nkKKKKKKKKkkKKKKKKKKkn',
      'kKKKKKKKKKkkKKKKKKKKKk',
      'kKKKKKKKKKkkKKKKKKKKKk',
      'kkkkkkkkkkkkkkkkkkkkkk',
    ]),
  },
  {
    // Lord Confessor Hask: gaunt, iron-mask face, thin cruel mouth, bronze high collar.
    id: 'hask', rows: frame([
      'nnnnnnnnnnnnnnnnnnnnnn',
      'nnnnnnnnvvvvvvvvnnnnnn',
      'nnnnnnvssssssssvnnnnnn',
      'nnnnnvsKKKKKKKKsvnnnnn',
      'nnnnnvKKKKKKKKKKvnnnnn',
      'nnnnnvKKKKKKKKKKvnnnnn',
      'nnnnnvkkKKKKKKkkvnnnnn',
      'nnnnnvKvWKKKKWvKvnnnnn',
      'nnnnnvKkKKKKKKkKvnnnnn',
      'nnnnnvKKKKkkKKKKvnnnnn',
      'nnnnnvKkKKkkKKkKvnnnnn',
      'nnnnnvKKkvvvvkKKvnnnnn',
      'nnnnnvKKKkKKkKKKvnnnnn',
      'nnnnnnvKKKKKKKKvnnnnnn',
      'nnnnnvvRRKKKKRRvvnnnnn',
      'nnnnbBBBRbKKKKbRBBBbnn',
      'nnbBZZBRRbbbbbbRRBZZBb',
      'bBZZBBRRRrrrrRRRBBZZBb',
      'bBZBBRRRRrrrrRRRRBBZBb',
      'bBBBRRRRRrrrrRRRRRBBBb',
      'bbbbbbbbbbbbbbbbbbbbbb',
      'bbbbbbbbbbbbbbbbbbbbbb',
    ]),
  },
  {
    // Castellan Oren: scarred veteran, helmet with raised visor, bitter frown.
    id: 'oren', rows: frame([
      'nnnnnnnnnnnnnnnnnnnnnn',
      'nnnnnnnggGGGGGGggnnnnn',
      'nnnnnggGGHHHHHGGggnnnn',
      'nnnnggGGHHHHHHHHGGggnn',
      'nnnngGGGGGGGGGGGGGGgnn',
      'nnngkkkkkkkkkkkkkkkkgn',
      'nngGkKKkkkkkkKKkGgnnnn',
      'nngGkKkkkKKKKkkkGgnnnn',
      'nngGkKKvWKKKKWvKkGgnnn',
      'nngGkKKKKKKKKLKKkGgnnn',
      'nngGkKKKKKkkKKLKkGgnnn',
      'nngGkKKKKKKKKKKLkGgnnn',
      'nngGkKKKkvvvvkKKkGgnnn',
      'nngGkkKKKKKKKKKkkGgnnn',
      'nnngGkkKKKKKKKKkkGgnnn',
      'nnnngGGKKkkkkKKGGgnnnn',
      'ngggGGGkkkkkkkkkkGGGgn',
      'gggGGGGGGkkkkGGGGGGggg',
      'gGGGGGGGGGkkGGGGGGGGGg',
      'gGGHHGGGGGGGGGGGGHHGGg',
      'gggggggggggggggggggggg',
      'gggggggggggggggggggggg',
    ]),
  },
  {
    // The Iron Choir: fused skulls in rusted iron, violet glowing eyes.
    id: 'choir', rows: [
      'vvvvvvvvvvvvvvvvvvvvvvvv',
      'vnnnnnnnnnvvvvnnnnnnnnnv',
      'vnnnnnnnvvWWWWvvnnnnnnnv',
      'vnnnvvvvWWWWWWWWvnnnnnnv',
      'vnnvWWWvWWWWWWWWvnnnnnnv',
      'vnvWWWvWWWWWWWWWWvvvnnnv',
      'vnvKKKvWWWWWWWWWWvWWvnnv',
      'vvkKKvkWWWWWWWWWWkvWWvnv',
      'vvkvPvkWvqWWWvqWWkvKKvnv',
      'vvkvvvkWvvWWWvvWWkvKKkvv',
      'vvkKKvkWWWWWWWWWWkvPKkvv',
      'vnvvKKvvWWWWvWWWvvvvKkvv',
      'vnnvKvKvWWWWvWWWvvKKKkvv',
      'vnnvkkkvWWWWWWWWvvKKvvnv',
      'vsdsvvvvWWvWvWWWvKvKvsdv',
      'vdsdsdsvkkkkkkkkvkkkvdsv',
      'vsdsdsdsvvvvvvvvvvvvdsdv',
      'vdsdsdsdsdsdsdsdsdsdsdsv',
      'vsdsdsdsdsdsdsdsdsdsdsdv',
      'vdsRsdRdsRsdRdsRsdRdsdsv',
      'vsdrdsrsdrdsrsdrdsrsdsdv',
      'vkkkkkkkkkkkkkkkkkkkkkkv',
      'vrrrrrrrrrrrrrrrrrrrrrrv',
      'vvvvvvvvvvvvvvvvvvvvvvvv',
    ],
  },
];
