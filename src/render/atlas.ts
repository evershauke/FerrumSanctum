import { Rectangle, Texture } from 'pixi.js';
import { BULLET_KIND_COUNT, BULLET_SIZES } from '../sim/bullets';
import { BULLET_COLORS, PAL } from './palette';
import { drawFlame, drawShip, ENEMY_ART, finish, LEG, PORTRAIT_ART, FLAME_H, FLAME_W, Pix, SHIP_RX, SHIP_RY, whiteCopy } from './sprites';

const HITBOX = ['.ccc.', 'cwwwc', 'cwwwc', 'cwwwc', '.ccc.'];
const HITBOX_COLORS: Record<string, string> = { c: PAL.hitbox, w: PAL.white };

// 5×7 pixel digits for score popups.
const DIGITS = [
  [14, 17, 19, 21, 25, 17, 14], [4, 12, 4, 4, 4, 4, 14], [14, 17, 1, 2, 4, 8, 31], [30, 1, 1, 14, 1, 1, 30],
  [2, 6, 10, 18, 31, 2, 2], [31, 16, 30, 1, 1, 17, 14], [6, 8, 16, 30, 17, 17, 14], [31, 1, 2, 4, 8, 8, 8],
  [14, 17, 17, 14, 17, 17, 14], [14, 17, 17, 15, 1, 2, 12],
];

export interface EnemySprite {
  tex: Texture;
  white: Texture;
  /** Radius the art was drawn for (the renderer scales to the def radius). */
  R: number;
  /** Animated spots, see `Pix.lamps`. */
  lamps: readonly number[];
}

export interface Atlas {
  bullets: Texture[]; // indexed by bullet kind
  hitbox: Texture;
  /** [level][bank: 0 up, 1 level, 2 down] */
  ship: Texture[][];
  flame: Texture[];
  drone: Texture[];
  shots: Texture[]; // normal, focus, drone, heavy, seek
  items: Texture[];
  digits: Texture[];
  glow: Texture; // soft 32×32 radial
  ring: Texture; // crisp 64×64 ring
  px: Texture; // 2×2 white
  star: Texture; // 9×9 white impact burst
  enemy(id: string): EnemySprite;
  /** 24×24 dialogue portrait; unknown ids fall back to the choir. */
  portrait(id: string): Texture;
}

/** Second, translucent dark ring around the ship's outline: cuts it out of its own shots, muzzle light and bright set pieces. */
function halo(g: CanvasRenderingContext2D, w: number, h: number): void {
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = new Uint8Array(w * h);
  for (let i = 0; i < solid.length; i++) solid[i] = d[i * 4 + 3] === 255 ? 1 : 0;
  for (let i = 0; i < solid.length; i++) {
    const x = i % w;
    if (solid[i] || !((x > 0 && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || solid[i - w] || solid[i + w])) continue;
    d.set([11, 8, 16, 170], i * 4); // PAL.void
  }
  g.putImageData(img, 0, 0);
}

/** Draws every sprite into one canvas so everything shares a single texture source. */
export function buildAtlas(): Atlas {
  const SIZE = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const rects: Rectangle[] = [];
  let cx = 0;
  let cy = 0;
  let rowH = 0;

  /** Shelf packing with a 1 px gutter. The draw callback gets a clipped Pix; its center is (cxo, cyo). */
  const place = (w: number, h: number, draw: (S: Pix, x: number, y: number) => void, cxo = w >> 1, cyo = h >> 1): Rectangle => {
    if (cx + w > SIZE) {
      cx = 0;
      cy += rowH + 1;
      rowH = 0;
    }
    if (cy + h > SIZE) throw new Error('atlas full');
    const r = new Rectangle(cx, cy, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, w, h);
    ctx.clip();
    draw(new Pix(ctx, r.x + cxo, r.y + cyo), r.x, r.y);
    ctx.restore();
    cx += w + 1;
    rowH = Math.max(rowH, h);
    rects.push(r);
    return r;
  };
  const pxl = (x: number, y: number, color: string): void => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  };
  const map = (rows: string[], colors: Record<string, string>) => (_: Pix, ox: number, oy: number) => {
    rows.forEach((row, y) => [...row].forEach((ch, x) => colors[ch] && pxl(ox + x, oy + y, colors[ch])));
  };

  // Bullets: shape follows color role so patterns stay readable in grayscale and color-blindness (0 diamond, 1 circle, 2 square-rune).
  const bullets: Rectangle[] = [];
  for (let k = 0; k < BULLET_KIND_COUNT; k++) {
    const col = k % 3;
    // A diamond covers half the area of a disc, and red turns olive with red-green blindness: the smallest
    // diamond gets a wide pale core inside a red ring and a dark edge (hitbox unchanged).
    const base = BULLET_SIZES[(k / 3) | 0];
    const small = col === 0 && base < 3;
    // The smallest pink circle was only a '+', easy to mistake for a spark.
    const r = small ? base + 2 : (col === 0 && base < 5) || (col === 1 && base < 3) ? base + 1 : base;
    const [rim, body, core] = BULLET_COLORS[col];
    const d = r * 2 + 1;
    const cut = col === 0 ? r + 0.25 : col === 2 ? r + 0.45 : r + 0.5;
    const rimAt = col === 0 ? r - 0.75 : r - 0.6;
    const coreAt = small ? 2.25 : r * (col === 0 ? 0.45 : 0.5);
    bullets.push(place(d, d, (_, ox, oy) => {
      for (let y = 0; y < d; y++) {
        for (let x = 0; x < d; x++) {
          const dx = Math.abs(x - r);
          const dy = Math.abs(y - r);
          const dist = col === 0 ? dx + dy : col === 2 ? Math.max(dx, dy) + Math.min(dx, dy) * 0.2 : Math.hypot(dx, dy);
          if (dist > cut) continue;
          pxl(ox + x, oy + y, dist > rimAt ? rim : dist < coreAt ? core : body);
        }
      }
    }));
  }
  const hitbox = place(5, 5, map(HITBOX, HITBOX_COLORS));

  // Player ship: 3 classes × 4 levels (index cls * 4 + lv) × 3 bank frames. Banked frames shear the tail against a 3 px offset.
  const shipRects: Rectangle[][] = [];
  const scratch = document.createElement('canvas');
  const sg = scratch.getContext('2d', { willReadFrequently: true })!;
  for (let k = 0; k < 12; k++) {
    const cls = k >> 2;
    const lv = k & 3;
    const rx = SHIP_RX[lv];
    const ry = SHIP_RY[lv] + (cls === 2 ? 1 : 0);
    const w = rx * 2 + 5;
    const h = ry * 2 + 3 + 8;
    scratch.width = w;
    scratch.height = h;
    sg.clearRect(0, 0, w, h);
    drawShip(new Pix(sg, rx + 2, ry + 5), lv, cls);
    finish(sg, 0, 0, w, h, true);
    halo(sg, w, h);
    const row: Rectangle[] = [];
    for (let bank = -1; bank <= 1; bank++) {
      row.push(place(w, h, (_, ox, oy) => {
        for (let x = 0; x < w; x++) {
          const dy = Math.round((-bank * 3 * (w - 1 - x)) / (w - 1));
          ctx.drawImage(scratch, x, 0, 1, h, ox + x, oy + dy, 1, h);
        }
      }));
    }
    shipRects.push(row);
  }

  const flame = [0, 1, 2].map((f) => place(FLAME_W, FLAME_H, (S) => drawFlame(S, f), FLAME_W - 1, FLAME_H >> 1));
  const drone = [0, 1].map((f) => place(9, 9, (S, ox, oy) => {
    S.ell(0, 0, 3, 3, PAL.bronzeDark);
    S.ell(0, 0, 2, 2, PAL.bronze);
    S.dot(0, 0, f ? PAL.white : PAL.greenLight, false);
    S.dot(f ? 4 : -4, 0, PAL.boneLight, false);
    S.dot(0, f ? 4 : -4, PAL.boneLight, false);
    finish(ctx, ox, oy, 9, 9, true);
  }, 4, 4));

  // Own shots: long streaks with a white-hot head (fade from the tail).
  const shots = [
    place(17, 5, (S) => {
      S.box(-8, -1, 2, 1, PAL.ember);
      S.ell(4, 0, 4, 2, PAL.fire);
      S.box(-6, 0, 6, 0, PAL.fireLight);
      S.box(2, 0, 7, 0, PAL.white);
      S.box(4, -1, 7, 1, PAL.boneLight);
    }),
    place(21, 5, (S) => {
      S.box(-10, -1, 0, 1, PAL.bronze);
      S.ell(3, 0, 7, 2, PAL.boneLight);
      S.box(-9, 0, 10, 0, PAL.white);
      S.box(4, -1, 9, 1, PAL.white);
    }),
    place(11, 3, (S) => {
      S.box(-5, 0, 0, 0, PAL.green);
      S.ell(2, 0, 3, 1, PAL.greenLight);
      S.box(1, 0, 5, 0, PAL.white);
    }),
    place(21, 9, (S) => {
      S.box(-10, -1, -2, 1, PAL.ember);
      S.ell(4, 0, 6, 4, PAL.fire);
      S.ell(5, 0, 4, 2, PAL.fireLight);
      S.box(4, -1, 9, 1, PAL.white);
    }),
    // Seeker spark: ember tail, round fire head with a white core (a bright comet, not grey debris).
    place(11, 7, (S) => {
      S.box(-5, 0, -1, 0, PAL.ember);
      S.ell(2, 0, 3, 3, PAL.fire);
      S.ell(2, 0, 2, 1, PAL.fireLight);
      S.box(2, 0, 4, 0, PAL.white);
    }),
  ];

  // Score items: hollow gold rings, two pulse frames. Every bullet has a solid core, so even with red-green
  // blindness (where red diamonds turn pale yellow) an item never reads as one.
  const RING = ['..aaa..', '.wwbba.', 'awb.bba', 'ab...ba', 'abb.bba', '.abbba.', '..aaa..'];
  const items = [0, 1].map((f) => place(7, 7, map(RING, f
    ? { a: PAL.fire, b: PAL.fireLight, w: PAL.white }
    : { a: PAL.bronzeLight, b: PAL.fire, w: PAL.boneLight })));
  // Repair item (items[2]): green cross with a white core, so it never reads as a score ring or a bullet.
  // items[3] (pushed after it): a flying score item, a thin gold streak with its head to the right.
  const repair = place(7, 7, (_, ox, oy) => {
    for (let y = -3; y <= 3; y++) {
      for (let x = -3; x <= 3; x++) {
        const ax = Math.abs(x), ay = Math.abs(y);
        if (ax > 1 && ay > 1) continue;
        pxl(ox + 3 + x, oy + 3 + y, ax === 3 || ay === 3 || (ax > 1 && ay === 1) || (ay > 1 && ax === 1) ? PAL.greenDark : ax + ay === 0 ? PAL.white : PAL.greenLight);
      }
    }
  });
  const STREAK = ['.bbbbaaw.'];
  items.push(repair, place(9, 1, map(STREAK, { b: PAL.bronze, a: PAL.fire, w: PAL.boneLight })));

  const digits = DIGITS.map((rows) => place(7, 9, (_, ox, oy) => {
    rows.forEach((bits, y) => {
      for (let x = 0; x < 5; x++) if (bits & (16 >> x)) pxl(ox + 1 + x, oy + 1 + y, PAL.white);
    });
    finish(ctx, ox, oy, 7, 9, false);
  }));

  // Effect textures
  const glow = place(32, 32, (_, ox, oy) => {
    const g = ctx.createRadialGradient(ox + 16, oy + 16, 0, ox + 16, oy + 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.5)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(ox, oy, 32, 32);
  });
  const ring = place(64, 64, (_, ox, oy) => {
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const d = Math.hypot(x - 31.5, y - 31.5);
        if (d > 29.5 && d < 31.5) pxl(ox + x, oy + y, PAL.white);
        else if (d > 28 && d <= 29.5) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(ox + x, oy + y, 1, 1); }
      }
    }
  });
  const star = place(9, 9, map(['....w....', '....w....', '..w.w.w..', '...www...', 'wwwwwwwww', '...www...', '..w.w.w..', '....w....', '....w....'], { w: PAL.white }));
  const px = place(2, 2, () => {
    ctx.fillStyle = PAL.white;
    ctx.fillRect(cx, cy, 2, 2);
  });

  // Enemies: art + white silhouette copy (hit flash / telegraph glow).
  const enemyRects = new Map<string, { a: Rectangle; w: Rectangle; R: number; lamps: number[] }>();
  for (const art of ENEMY_ART) {
    const s = art.R * 2 + 3;
    let img!: ImageData;
    let lamps!: number[];
    const a = place(s, s, (S, ox, oy) => {
      lamps = S.lamps;
      art.draw(S);
      img = finish(ctx, ox, oy, s, s, true);
    }, art.R + 1, art.R + 1);
    const w = place(s, s, (_, ox, oy) => whiteCopy(ctx, img, ox, oy));
    enemyRects.set(art.id, { a, w, R: art.R, lamps });
  }

  const portraits = new Map<string, Rectangle | Texture>(PORTRAIT_ART.map((p) => [p.id, place(24, 24, map(p.rows, LEG))]));

  const source = Texture.from(canvas).source;
  const tex = (frame: Rectangle): Texture => new Texture({ source, frame });
  const enemies = new Map<string, EnemySprite>();
  for (const [id, e] of enemyRects) enemies.set(id, { tex: tex(e.a), white: tex(e.w), R: e.R, lamps: e.lamps });
  const generic = enemies.get('generic')!;

  return {
    bullets: bullets.map(tex),
    hitbox: tex(hitbox),
    ship: shipRects.map((row) => row.map(tex)),
    flame: flame.map(tex),
    drone: drone.map(tex),
    shots: shots.map(tex),
    items: items.map(tex),
    digits: digits.map(tex),
    glow: tex(glow),
    ring: tex(ring),
    px: tex(px),
    star: tex(star),
    enemy: (id) => enemies.get(id) ?? generic,
    portrait: (id) => {
      const key = portraits.has(id) ? id : 'choir';
      let t = portraits.get(key)!;
      if (t instanceof Rectangle) portraits.set(key, (t = tex(t)));
      return t as Texture;
    },
  };
}
