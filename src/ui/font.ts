import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { PAL } from '../render/palette';

/** Palette as numbers (Pixi tints). */
export const COL = Object.fromEntries(
  Object.entries(PAL).map(([k, v]) => [k, parseInt(v.slice(1), 16)]),
) as Record<keyof typeof PAL, number>;

export const ADV = 6;
export const GLYPH_H = 8;

// Icons live in the font at control codes.
export const ICON = { ship: '\x01', bomb: '\x02', shield: '\x03', right: '\x04', left: '\x05', dot: '\x06', ring: '\x07' } as const;

// 5x7 glyphs, one hex byte per row (bit 4 = leftmost). Letters are upper case only (grimdark arcade look).
// 8 rows = glyph with dots above (umlauts), placed one row higher.
const RAW: Record<string, string> = {
  ' ': '00 00 00 00 00 00 00',
  A: '0E 11 11 1F 11 11 11', B: '1E 11 11 1E 11 11 1E', C: '0E 11 10 10 10 11 0E', D: '1E 11 11 11 11 11 1E',
  E: '1F 10 10 1E 10 10 1F', F: '1F 10 10 1E 10 10 10', G: '0E 11 10 17 11 11 0F', H: '11 11 11 1F 11 11 11',
  I: '0E 04 04 04 04 04 0E', J: '07 02 02 02 02 12 0C', K: '11 12 14 18 14 12 11', L: '10 10 10 10 10 10 1F',
  M: '11 1B 15 15 11 11 11', N: '11 19 15 13 11 11 11', O: '0E 11 11 11 11 11 0E', P: '1E 11 11 1E 10 10 10',
  Q: '0E 11 11 11 15 12 0D', R: '1E 11 11 1E 14 12 11', S: '0F 10 10 0E 01 01 1E', T: '1F 04 04 04 04 04 04',
  U: '11 11 11 11 11 11 0E', V: '11 11 11 11 11 0A 04', W: '11 11 11 15 15 15 0A', X: '11 11 0A 04 0A 11 11',
  Y: '11 11 0A 04 04 04 04', Z: '1F 01 02 04 08 10 1F',
  'Ä': '0A 00 0E 11 11 1F 11 11', 'Ö': '0A 00 0E 11 11 11 11 0E', 'Ü': '0A 00 11 11 11 11 11 0E',
  'ß': '0C 12 12 1C 12 12 1C',
  '0': '0E 11 13 15 19 11 0E', '1': '04 0C 04 04 04 04 0E', '2': '0E 11 01 02 04 08 1F', '3': '1F 02 04 02 01 11 0E',
  '4': '02 06 0A 12 1F 02 02', '5': '1F 10 1E 01 01 11 0E', '6': '06 08 10 1E 11 11 0E', '7': '1F 01 02 04 08 08 08',
  '8': '0E 11 11 0E 11 11 0E', '9': '0E 11 11 0F 01 02 0C',
  '.': '00 00 00 00 00 0C 0C', ',': '00 00 00 00 0C 04 08', ':': '00 0C 0C 00 0C 0C 00', ';': '00 0C 0C 00 0C 04 08',
  '!': '04 04 04 04 04 00 04', '?': '0E 11 01 02 04 00 04', '-': '00 00 00 1F 00 00 00', '+': '00 04 04 1F 04 04 00',
  '/': '01 01 02 04 08 10 10', '(': '02 04 08 08 08 04 02', ')': '08 04 02 02 02 04 08',
  '%': '18 19 02 04 08 13 03', '=': '00 00 1F 00 1F 00 00', '<': '02 04 08 10 08 04 02', '>': '08 04 02 01 02 04 08',
  '*': '00 15 0E 1F 0E 15 00', '_': '00 00 00 00 00 00 1F', "'": '04 04 08 00 00 00 00', '"': '0A 0A 0A 00 00 00 00',
  '×': '00 11 0A 04 0A 11 00', '·': '00 00 00 04 00 00 00', '–': '00 00 00 1F 00 00 00',
  '„': '00 00 00 00 0A 0A 14', '“': '05 0A 0A 00 00 00 00', '”': '0A 0A 14 00 00 00 00',
  '…': '00 00 00 00 00 00 15', '©': '0E 11 17 15 17 11 0E',
  [ICON.ship]: '10 18 1E 1F 1E 18 10', [ICON.bomb]: '02 04 0E 1F 1F 1F 0E', [ICON.shield]: '1F 1F 1F 1F 0E 0E 04',
  [ICON.right]: '08 0C 0E 0F 0E 0C 08', [ICON.left]: '02 06 0E 1E 0E 06 02',
  [ICON.dot]: '00 0E 1F 1F 1F 0E 00', [ICON.ring]: '00 0E 11 11 11 0E 00',
};

const TEX = new Map<number, Texture>();
let ready = false;

/** Bakes all glyphs into one canvas texture. Call once before creating labels. */
export function initFont(): void {
  if (ready) return;
  ready = true;
  const keys = Object.keys(RAW);
  const stride = ADV + 1;
  const cv = document.createElement('canvas');
  cv.width = keys.length * stride;
  cv.height = GLYPH_H;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#fff';
  keys.forEach((k, i) => {
    const rows = RAW[k].split(' ');
    const y0 = rows.length === 8 ? 0 : 1;
    rows.forEach((r, y) => {
      const bits = parseInt(r, 16);
      for (let x = 0; x < 5; x++) if (bits & (16 >> x)) g.fillRect(i * stride + x, y0 + y, 1, 1);
    });
  });
  const base = Texture.from(cv);
  base.source.scaleMode = 'nearest';
  keys.forEach((k, i) => {
    TEX.set(k.charCodeAt(0), new Texture({ source: base.source, frame: new Rectangle(i * stride, 0, ADV, GLYPH_H) }));
  });
}

/** Lower case -> upper case without allocating ('ß' stays). */
function norm(c: number): number {
  if ((c >= 97 && c <= 122) || c === 0xe4 || c === 0xf6 || c === 0xfc) return c - 32;
  return c;
}

export type Align = 'left' | 'center' | 'right';

/** Pooled-sprite text. Everything is only touched when a property changes. */
export class Label extends Container {
  text = '';
  color = 0xffffff;
  align: Align = 'left';
  /** Text width in unscaled px. */
  tw = 0;
  private readonly sh = new Container();
  private readonly fg = new Container();
  private readonly fgs: Sprite[] = [];
  private readonly shs: Sprite[] = [];
  private shadowColor = COL.void;
  private n = 0;

  constructor(parent?: Container) {
    super();
    this.addChild(this.sh, this.fg);
    this.sh.position.set(1, 1);
    parent?.addChild(this);
  }

  set(text: string, color = this.color, align: Align = this.align): this {
    if (text !== this.text || align !== this.align) {
      this.text = text;
      this.align = align;
      const n = text.length;
      while (this.fgs.length < n) {
        const a = new Sprite();
        const b = new Sprite();
        b.tint = this.shadowColor;
        this.fg.addChild(a);
        this.sh.addChild(b);
        this.fgs.push(a);
        this.shs.push(b);
        a.tint = this.color;
      }
      this.tw = n * ADV - 1;
      const ox = align === 'left' ? 0 : align === 'center' ? -Math.floor(this.tw / 2) : -this.tw;
      for (let i = 0; i < this.fgs.length; i++) {
        const t = i < n ? TEX.get(norm(text.charCodeAt(i))) : undefined;
        const on = t !== undefined && text.charCodeAt(i) !== 32;
        this.fgs[i].visible = this.shs[i].visible = on;
        if (on) {
          this.fgs[i].texture = this.shs[i].texture = t;
          this.fgs[i].x = this.shs[i].x = ox + i * ADV;
        }
      }
      this.n = n;
    }
    if (color !== this.color) {
      this.color = color;
      // All glyph sprites, also the hidden ones: a later, longer text reuses them.
      for (let i = 0; i < this.fgs.length; i++) this.fgs[i].tint = color;
    }
    return this;
  }

  setShadow(c: number): this {
    this.shadowColor = c;
    for (const s of this.shs) s.tint = c;
    return this;
  }

  /** Logo shine: a bright band sweeps over the letters (`pos` in glyph units). */
  shine(base: number, hi: number, pos: number): void {
    for (let i = 0; i < this.n; i++) {
      const k = Math.max(0, 1 - Math.abs(i - pos) / 2.2);
      this.fgs[i].tint = k === 0 ? base : mix(base, hi, k);
    }
    this.color = -1;
  }

  /** Typewriter: only the first `n` characters are visible (no allocation). */
  reveal(n: number): void {
    for (let i = 0; i < this.n; i++) {
      const c = this.text.charCodeAt(i);
      this.fgs[i].visible = this.shs[i].visible = i < n && c !== 32 && TEX.has(norm(c));
    }
  }
}

/** Greedy word wrap to lines of at most `n` characters. */
export function wrap(s: string, n: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of s.split(' ')) {
    if (line && line.length + 1 + w.length > n) {
      out.push(line);
      line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) out.push(line);
  return out;
}

export function mix(a: number, b: number, k: number): number {
  const r = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
  const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k;
  const bl = (a & 255) + ((b & 255) - (a & 255)) * k;
  return ((r | 0) << 16) | ((g | 0) << 8) | (bl | 0);
}

/** Tinted 1x1 sprite used for bars, panels and stripes. */
export function rect(parent: Container | null, color: number, x = 0, y = 0, w = 1, h = 1, alpha = 1): Sprite {
  const s = new Sprite(Texture.WHITE);
  s.tint = color;
  s.position.set(x, y);
  s.width = w;
  s.height = h;
  s.alpha = alpha;
  parent?.addChild(s);
  return s;
}
