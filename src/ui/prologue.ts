import { Container, Sprite, type Texture } from 'pixi.js';
import type { Atlas } from '../render/atlas';
import { COL, rect } from './font';

/** A picture element: [what, x, y, scale, drift in px/s, rotation, tint]. A negative scale mirrors the art. */
type Art = readonly [what: string, x: number, y: number, scale: number, drift?: number, rot?: number, tint?: number];

interface Frame {
  bg: string;
  /** Darkness over the background (0..1). */
  dim: number;
  art: readonly Art[];
}

// 'ship' = the class's ship (faces right), 'boom' = flickering fire, 'portrait' = the class's radio partner, else an enemy sprite.
const COURT: Frame = { bg: 'cathedral_nave', dim: 0.3, art: [['shackle', 144, 84, 3], ['shackle', 240, 84, -3], ['ship', 192, 84, 1.5]] };
const IRON: Frame = { bg: 'forge', dim: 0.25, art: [['boom', 215, 80, 4, 0, 0, COL.red], ['freighter', 215, 80, 2, -3, 0, 0xff7070]] };
const ORDER: Frame = { bg: 'forge', dim: 0.15, art: [['ship', 130, 90, 3, 7], ['portrait', 290, 72, 3]] };

/** Five still images per ship class (Pilgrim, Zealot, Bastion); texts are `prolog.<class>.<frame>`. */
export const PROLOGUE: readonly (readonly Frame[])[] = [
  [
    { bg: 'wreckfield', dim: 0.15, art: [['boom', 292, 62, 2.5], ['boom', 330, 108, 1.8], ['boom', 262, 124, 1.2], ['ship', 160, 86, -3, -7]] },
    { bg: 'wreckfield', dim: 0.55, art: [['battlecruiser', 192, 84, 1.7, -3, 0.35, 0x6a5a70]] },
    COURT, IRON, ORDER,
  ],
  [
    { bg: 'forge', dim: 0.15, art: [['boom', 128, 132, 2.2], ['boom', 210, 142, 3], ['boom', 286, 126, 1.8], ['ship', 190, 58, 3, 5]] },
    { bg: 'refinery', dim: 0.65, art: [] },
    COURT, IRON, ORDER,
  ],
  [
    { bg: 'fortress', dim: 0.15, art: [['ship', 128, 88, 3]] },
    { bg: 'fortress', dim: 0.82, art: [] },
    COURT, IRON, ORDER,
  ],
];

const PARTNER = ['ysolde', 'hask', 'oren'];
const SLOTS = 4;

/** The pictures of the prologue. The UI draws text and darkness; the renderer the background. */
export class PrologueView {
  readonly root = new Container();
  private readonly border: Sprite;
  private readonly sprites: Sprite[] = [];
  private art: readonly Art[] = [];
  private t = 0;

  constructor(private readonly atlas: Atlas) {
    this.border = rect(this.root, COL.bronze, 0, 0, 1, 1);
    for (let i = 0; i < SLOTS; i++) {
      const s = new Sprite();
      s.anchor.set(0.5);
      this.sprites.push(this.root.addChild(s));
    }
    this.root.visible = false;
  }

  show(cls: number, frame: number): void {
    const art = (this.art = PROLOGUE[cls][frame].art);
    this.t = 0;
    this.root.visible = true;
    this.border.visible = false;
    for (let i = 0; i < SLOTS; i++) {
      const s = this.sprites[i];
      const a = art[i];
      s.visible = a !== undefined;
      if (!a) continue;
      const [what, x, y, scale, , rot = 0, tint = 0xffffff] = a;
      s.texture = this.texture(what, cls);
      s.blendMode = what === 'boom' ? 'add' : 'normal';
      s.tint = what === 'boom' && a[6] === undefined ? COL.fire : tint;
      s.alpha = 1;
      s.rotation = rot;
      s.scale.set(scale, Math.abs(scale));
      s.position.set(x, y);
      if (what === 'portrait') {
        const half = (24 * scale) / 2 + 2;
        this.border.visible = true;
        this.border.position.set(x - half, y - half);
        this.border.width = this.border.height = half * 2;
      }
    }
  }

  /** Per frame: slow drift and flickering fire, so the stills breathe. */
  update(dtMs: number): void {
    this.t += dtMs / 1000;
    for (let i = 0; i < this.art.length; i++) {
      const [what, x, , , drift = 0] = this.art[i];
      const s = this.sprites[i];
      s.x = x + drift * this.t;
      if (what === 'boom') s.alpha = 0.7 + 0.2 * Math.sin(this.t * 7 + i * 2) + 0.1 * Math.sin(this.t * 17 + i);
    }
  }

  private texture(what: string, cls: number): Texture {
    if (what === 'ship') return this.atlas.ship[cls * 4][1];
    if (what === 'boom') return this.atlas.glow;
    if (what === 'portrait') return this.atlas.portrait(PARTNER[cls]);
    return this.atlas.enemy(what).tex;
  }
}
