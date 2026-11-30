import { PAL as P } from './palette';

// Hard-pixel drawing helpers for the backgrounds and set pieces: everything is made of integer rects, light is
// ordered dithering in a few steps instead of smooth gradients.

export type G = CanvasRenderingContext2D;

export const rnd = (seed: number): (() => number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const rect = (g: G, x: number, y: number, w: number, h: number, c: string, a = 1): void => {
  g.globalAlpha = a;
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  g.globalAlpha = 1;
};

/** 4×4 Bayer thresholds in [0, 1). */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const rgb = (c: string): number[] => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** Opaque dithered vertical gradient filling w×h. */
export function gradient(g: G, w: number, h: number, top: string, bottom: string): void {
  const STEPS = 8;
  const a = rgb(top), b = rgb(bottom);
  const img = g.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i += 4) {
      const k = Math.floor((y / h) * STEPS + BAYER[(y & 3) * 4 + (x & 3)]) / STEPS;
      for (let c = 0; c < 3; c++) img.data[i + c] = a[c] + (b[c] - a[c]) * k;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
}

const glows = new Map<string, HTMLCanvasElement>();
/** Radial light in dithered steps, centred at (cx, cy); `a` is the alpha at the centre. */
export function glow(g: G, cx: number, cy: number, r: number, c: string, a: number): void {
  const R = Math.round(r);
  const key = `${R}${c}`;
  let cv = glows.get(key);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = cv.height = R * 2;
    const cg = cv.getContext('2d')!;
    const img = cg.createImageData(R * 2, R * 2);
    const [red, green, blue] = rgb(c);
    const STEPS = 5;
    for (let y = 0, i = 0; y < R * 2; y++) {
      for (let x = 0; x < R * 2; x++, i += 4) {
        const v = Math.max(0, 1 - Math.hypot(x - R, y - R) / R);
        img.data[i] = red;
        img.data[i + 1] = green;
        img.data[i + 2] = blue;
        img.data[i + 3] = (Math.floor(v * STEPS + BAYER[(y & 3) * 4 + (x & 3)]) / STEPS) * 255;
      }
    }
    cg.putImageData(img, 0, 0);
    glows.set(key, cv);
  }
  g.globalAlpha = a;
  g.drawImage(cv, Math.round(cx) - R, Math.round(cy) - R);
  g.globalAlpha = 1;
}

/** Stepped needle spire: base width `w` at y = `foot`, `h` rows up. */
export function spire(g: G, cx: number, foot: number, w: number, h: number, c: string, a = 1): void {
  for (let i = 0; i < h; i++) {
    const hw = Math.round((w / 2) * (1 - i / h));
    rect(g, Math.round(cx) - hw, Math.round(foot) - i - 1, hw * 2 + 1, 1, c, a);
  }
}

/** Pointed gothic arch (filled), standing on `foot`: straight jambs, then two curves meeting in a point. */
export function vault(g: G, cx: number, foot: number, w: number, h: number, c: string, a = 1): void {
  const curve = Math.min(h, Math.round(w * 0.85));
  const hw = w >> 1;
  rect(g, cx - hw, foot - h + curve, hw * 2 + 1, h - curve, c, a);
  for (let i = 0; i < curve; i++) {
    const t = (i + 1) / curve;
    const k = Math.round(hw * (1 - t * t));
    rect(g, cx - k, foot - h + curve - i - 1, k * 2 + 1, 1, c, a);
  }
}

/** Gothic tower: shaft, cornice, needle with finial cross and a few dim window slits. */
export function tower(g: G, x: number, foot: number, w: number, h: number, body: string, edge: string, win: string, a: number, seed: number): void {
  const r = rnd(seed);
  const left = Math.round(x);
  const top = Math.round(foot - h);
  const cx = left + (w >> 1);
  const tip = Math.round(w * (0.9 + r()));
  rect(g, left, top, w, h, body, a);
  rect(g, left, top, 1, h, edge, a * 0.45);
  rect(g, left - 1, top, w + 2, 1, edge, a * 0.7);
  spire(g, cx, top, w, tip, body, a);
  rect(g, cx, top - tip - 4, 1, 4, body, a);
  rect(g, cx - 1, top - tip - 3, 3, 1, body, a);
  for (let y = top + 4; y < foot - 6; y += 9) {
    if (r() < 0.35) rect(g, cx - 1 + (r() < 0.5 ? 0 : 2), y, 1, 3, win, a * 0.75);
  }
}

/** Cathedral ship seen from the side, prow to the left; broken ones are torn apart amidships and tilted. */
export function ruinShip(g: G, x: number, y: number, s: number, tilt: number, body: string, edge: string, a: number, seed: number, intact = false): void {
  const r = rnd(seed);
  const len = Math.round(40 * s);
  const half = Math.max(2, Math.round(7 * s));
  const gap = intact ? 0 : Math.round((r() * 0.5 - 0.1) * len);
  const step = Math.max(6, Math.round(13 * s));
  const ox = Math.round(x), oy = Math.round(y);
  for (let dx = -len; dx <= len; dx++) {
    const shift = Math.round(dx * tilt * 0.35 + (!intact && dx > gap ? 4 * s : 0));
    const prow = Math.min(1, (dx + len) / (len * 0.45));
    const top = oy + shift - Math.max(1, Math.round(half * prow));
    const bot = oy + shift + Math.max(1, Math.round(half * 0.8 * prow));
    if (!intact && Math.abs(dx - gap) < 4 * s) {
      // Only bare keel and ribs remain across the breach.
      rect(g, ox + dx, oy + shift, 1, 2, body, a);
      if (dx % 4 === 0) rect(g, ox + dx, top + 1, 1, bot - top - 2, body, a);
      continue;
    }
    const jag = !intact && Math.abs(dx - gap) < 8 * s ? (r() * 5) | 0 : 0;
    rect(g, ox + dx, top + jag, 1, bot - top - jag, body, a);
    rect(g, ox + dx, top + jag, 1, 1, edge, a * 0.65);
    if (dx % 5 === 0 && prow >= 1) rect(g, ox + dx, oy + shift - 1, 1, 3, P.void, a);
    // Towers and spires along the spine.
    if (dx > -len * 0.5 && dx < len * 0.8 && (dx + len) % step === 0 && (intact || r() < 0.65)) {
      const h = Math.round((5 + r() * 12) * s);
      rect(g, ox + dx - 1, top - h + 1, 3, h, body, a);
      spire(g, ox + dx, top - h + 1, 4, Math.round(h * (intact || r() < 0.5 ? 0.9 : 0.25)), body, a);
    }
  }
  // Engine blocks at the stern.
  const shift = Math.round(len * tilt * 0.35 + (intact ? 0 : 4 * s));
  for (const dy of [-half, 1]) rect(g, ox + len, oy + shift + dy, Math.round(5 * s), half - 1, body, a);
}

/** Irregular, faceted rock (never a clean disc: round blobs read as bullets), lit from the upper left. */
export function rock(g: G, cx: number, cy: number, rx: number, ry: number, body: string, lit: string, shade: string, a: number, seed: number, under?: string): void {
  const r = rnd(seed);
  const p1 = r() * 7, p2 = r() * 7, p3 = r() * 7;
  const X = Math.ceil(rx * 1.35), Y = Math.ceil(ry * 1.35);
  const x0 = Math.round(cx), y0 = Math.round(cy);
  const onTile = x0 + g.getTransform().e;
  if (onTile + X < 0 || onTile - X > g.canvas.width) return; // off-tile wrap copy: skip the per-pixel work
  // Outline test once per pixel into a mask (atan2 is the expensive part of building a rock layer).
  const W = X * 2 + 1;
  const mask = new Uint8Array(W * (Y * 2 + 1));
  for (let y = -Y, i = 0; y <= Y; y++) {
    for (let x = -X; x <= X; x++, i++) {
      const dx = x / rx, dy = y / ry;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1.34) continue;
      const t = Math.atan2(dy, dx);
      if (d <= 1 + 0.17 * Math.sin(3 * t + p1) + 0.11 * Math.sin(5 * t + p2) + 0.06 * Math.sin(9 * t + p3)) mask[i] = 1;
    }
  }
  const inside = (x: number, y: number): boolean => x >= -X && x <= X && y >= -Y && y <= Y && mask[(y + Y) * W + x + X] === 1;
  for (let y = -Y; y <= Y; y++) {
    let run = -X, cur = '';
    for (let x = -X; x <= X + 1; x++) {
      let c = '';
      if (x <= X && inside(x, y)) {
        const facet = Math.sin(x * 0.21 + p1) + Math.sin(y * 0.29 + p2) + Math.sin((x + y) * 0.13 + p3);
        c = !inside(x - 2, y - 3) ? lit : !inside(x + 3, y + 4) || facet > 1.5 ? shade : facet < -1.7 ? lit : body;
      }
      if (c === cur) continue;
      if (cur) {
        if (under) rect(g, x0 + run, y0 + y, x - run, 1, under); // opaque core, so a low `a` tints without see-through
        rect(g, x0 + run, y0 + y, x - run, 1, cur, under && cur === lit ? Math.min(1, a * 2) : a);
      }
      cur = c;
      run = x;
    }
  }
}

/** 1 px stepped line; `t` thickens it downwards/rightwards (cables, struts, braces). */
export function line(g: G, x0: number, y0: number, x1: number, y1: number, c: string, a = 1, t = 1): void {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) rect(g, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, t, t, c, a);
}

/** Horizontal lattice girder: two chords, posts and alternating diagonals, riveted along the top. */
export function truss(g: G, x: number, y: number, w: number, h: number, c: string, edge: string, a = 1): void {
  rect(g, x, y, w, 2, c, a);
  rect(g, x, y + h - 2, w, 2, c, a);
  rect(g, x, y, w, 1, edge, a * 0.7);
  for (let k = 0, i = 0; k < w; k += h, i++) {
    rect(g, x + k, y, 2, h, c, a);
    rect(g, x + k, y + 1, 1, 1, edge, a);
    const end = Math.min(h, w - k);
    line(g, x + k, i & 1 ? y : y + h - 1, x + k + end, i & 1 ? y + h - 1 : y, c, a);
  }
}

/** Vertical chain: open links seen face-on and edge-on in turn. */
export function chain(g: G, x: number, y: number, len: number, c: string, a = 1): void {
  for (let k = 0; k < len; k += 7) {
    rect(g, x - 1, y + k, 1, 4, c, a);
    rect(g, x + 1, y + k, 1, 4, c, a);
    rect(g, x, y + k, 1, 1, c, a);
    rect(g, x, y + k + 3, 1, 5, c, a);
  }
}

/** Horizontal pipe run with a lit top edge and bolted flanges every `step` px. */
export function pipe(g: G, x: number, y: number, w: number, t: number, c: string, edge: string, a = 1, step = 32): void {
  rect(g, x, y, w, t, c, a);
  rect(g, x, y, w, 1, edge, a * 0.7);
  for (let k = 6; k < w - 2; k += step) {
    rect(g, x + k, y - 1, 3, t + 2, c, a);
    rect(g, x + k, y - 1, 1, t + 2, edge, a * 0.7);
  }
}

/** Hooded stone guardian on a plinth, both hands on a downward sword; about h/3 wide. */
export function statue(g: G, cx: number, foot: number, h: number, c: string, edge: string, a = 1): void {
  const w = Math.max(5, Math.round(h / 3));
  const ph = Math.max(2, Math.round(h * 0.12));
  rect(g, cx - (w >> 1) - 2, foot - ph, w + 4, ph, c, a);
  rect(g, cx - (w >> 1) - 2, foot - ph, w + 4, 1, edge, a);
  const body = h - ph;
  const hood = Math.round(body * 0.24);
  for (let i = 0; i < body - hood; i++) {
    const hw = Math.round((w / 2) * (1 - (i / body) * 0.5));
    rect(g, cx - hw, foot - ph - i - 1, hw * 2 + 1, 1, c, a);
    rect(g, cx - hw, foot - ph - i - 1, 1, 1, edge, a * 0.8);
  }
  const neck = foot - ph - (body - hood);
  spire(g, cx, neck, Math.round(w * 0.65), hood, c, a);
  rect(g, cx - Math.round(w * 0.55), neck + 2, Math.round(w * 1.1), 2, c, a);
  rect(g, cx - Math.round(w * 0.55), neck + 2, Math.round(w * 1.1), 1, edge, a * 0.8);
  if (h < 24) return;
  rect(g, cx - 1, neck - Math.round(hood * 0.45), 3, 2, P.void, a); // shadowed face
  for (const s of [-1, 1]) line(g, cx + s * (w >> 1), neck + 4, cx + s, neck + 9, edge, a); // arms folded on the hilt
  rect(g, cx, neck + 5, 1, body - hood - 7, edge, a);
  rect(g, cx - 2, neck + 8, 5, 1, edge, a);
}

/** Hanging banner on a rod with a swallow tail and a barred sigil. */
export function banner(g: G, cx: number, y: number, w: number, h: number, c: string, trim: string, a = 1): void {
  const hw = w >> 1;
  rect(g, cx - hw - 2, y - 2, hw * 2 + 5, 2, trim, a);
  rect(g, cx - hw, y, hw * 2 + 1, h, c, a);
  for (let k = 0; k < hw; k++) {
    rect(g, cx - hw, y + h + k, hw - k, 1, c, a);
    rect(g, cx + k + 1, y + h + k, hw - k, 1, c, a);
  }
  rect(g, cx, y + 4, 1, h - 9, trim, a);
  rect(g, cx - hw + 2, y + 8, hw * 2 - 3, 1, trim, a);
  rect(g, cx - 2, y + 13, 5, 1, trim, a);
}

/** Dock crane: lattice mast on `foot`, jib reaching `jib` px (negative = left), hoist cable with a load. */
export function crane(g: G, x: number, foot: number, h: number, jib: number, drop: number, c: string, edge: string, a = 1): void {
  const top = foot - h;
  rect(g, x, top, 1, h, c, a);
  rect(g, x + 5, top, 1, h, c, a);
  for (let y = top, i = 0; y < foot - 5; y += 6, i++) line(g, x, y + (i & 1 ? 6 : 0), x + 5, y + (i & 1 ? 0 : 6), c, a);
  truss(g, jib < 0 ? x + jib : x - 10, top, Math.abs(jib) + 16, 5, c, edge, a);
  line(g, x + 2, top - 9, x + jib, top, c, a);
  rect(g, x + 2, top - 9, 2, 9, c, a);
  const hx = x + Math.round(jib * 0.8);
  rect(g, hx, top + 5, 1, drop, c, a);
  rect(g, hx - 5, top + 5 + drop, 11, 6, c, a);
  rect(g, hx - 5, top + 5 + drop, 11, 1, edge, a * 0.8);
}
