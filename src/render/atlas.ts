import { Rectangle, Texture } from 'pixi.js';
import { BULLET_KIND_COUNT, BULLET_SIZES } from '../sim/bullets';
import { BULLET_COLORS, PAL } from './palette';

// Placeholder ship, 16×8. Letters map to palette colors.
const SHIP = [
  '....dd..........',
  '...dBBdd........',
  '..dBRRBBddd.....',
  'ddBBRRBBBBBBLw..',
  'ddBBRRBBBBBBLw..',
  '..dBRRBBddd.....',
  '...dBBdd........',
  '....dd..........',
];
const SHIP_COLORS: Record<string, string> = {
  d: PAL.bronzeDark, B: PAL.bronze, L: PAL.bronzeLight, R: PAL.rust, w: PAL.boneLight,
};

const HITBOX = ['.ccc.', 'cwwwc', 'cwwwc', 'cwwwc', '.ccc.'];
const HITBOX_COLORS: Record<string, string> = { c: PAL.hitbox, w: PAL.white };

export interface Atlas {
  bullets: Texture[]; // indexed by bullet kind
  ship: Texture;
  hitbox: Texture;
}

/** Draws every sprite into one canvas so everything shares a single texture source. */
export function buildAtlas(): Atlas {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const frames: Rectangle[] = [];
  let cx = 0;

  const place = (w: number, h: number, draw: (ox: number, oy: number) => void): Rectangle => {
    draw(cx, 0);
    const r = new Rectangle(cx, 0, w, h);
    cx += w + 1;
    return r;
  };
  const px = (x: number, y: number, color: string): void => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  };
  const map = (rows: string[], colors: Record<string, string>) => (ox: number, oy: number) => {
    rows.forEach((row, y) => [...row].forEach((ch, x) => colors[ch] && px(ox + x, oy + y, colors[ch])));
  };

  for (let k = 0; k < BULLET_KIND_COUNT; k++) {
    const r = BULLET_SIZES[(k / 3) | 0];
    const [rim, body, core] = BULLET_COLORS[k % 3];
    const d = r * 2 + 1;
    frames.push(place(d, d, (ox, oy) => {
      for (let y = 0; y < d; y++) {
        for (let x = 0; x < d; x++) {
          const dist = Math.hypot(x - r, y - r);
          if (dist > r + 0.5) continue;
          px(ox + x, oy + y, dist > r - 0.6 ? rim : dist < r * 0.5 ? core : body);
        }
      }
    }));
  }
  const shipFrame = place(16, 8, map(SHIP, SHIP_COLORS));
  const hitboxFrame = place(5, 5, map(HITBOX, HITBOX_COLORS));

  const source = Texture.from(canvas).source;
  const tex = (frame: Rectangle) => new Texture({ source, frame });
  return { bullets: frames.map(tex), ship: tex(shipFrame), hitbox: tex(hitboxFrame) };
}
