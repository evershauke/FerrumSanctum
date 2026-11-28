import { Container, Graphics, type Sprite } from 'pixi.js';
import { COL, Label, rect, type Align } from './font';

/** Full-screen UI page: dim layer, optional gothic frame and a pool of labels addressed by index. */
export class Page {
  readonly c = new Container();
  readonly dim: Sprite;
  private readonly g = new Graphics();
  private readonly labels: Label[] = [];
  private used = 0;

  constructor() {
    this.dim = rect(this.c, COL.void, 0, 0, 384, 216, 0.6);
    this.c.addChild(this.g);
  }

  /** Sets label `i`; allocation only on first use or when the text changes. */
  t(i: number, text: string, x: number, y: number, scale = 1, color = COL.bone, align: Align = 'left'): Label {
    while (this.labels.length <= i) {
      const l = new Label(this.c);
      l.visible = false;
      this.labels.push(l);
    }
    const l = this.labels[i];
    l.visible = true;
    l.position.set(x, y);
    l.scale.set(scale);
    l.set(text, color, align);
    if (i >= this.used) this.used = i + 1;
    return l;
  }

  /** Hides all labels and the frame. */
  clear(): void {
    for (let i = 0; i < this.used; i++) this.labels[i].visible = false;
    this.used = 0;
    this.g.clear();
  }

  hideFrom(n: number): void {
    for (let i = n; i < this.used; i++) this.labels[i].visible = false;
  }

  /** Gothic frame: bronze double line, bone corner blocks, diamond at the top. */
  frame(x: number, y: number, w: number, h: number, fill = COL.void, fillAlpha = 0.85): void {
    const g = this.g;
    g.rect(x, y, w, h).fill({ color: fill, alpha: fillAlpha });
    const line = (px: number, py: number, pw: number, ph: number, col: number): void => {
      g.rect(px, py, pw, ph).fill(col);
    };
    const box = (bx: number, by: number, bw: number, bh: number, col: number): void => {
      line(bx, by, bw, 1, col);
      line(bx, by + bh - 1, bw, 1, col);
      line(bx, by, 1, bh, col);
      line(bx + bw - 1, by, 1, bh, col);
    };
    box(x, y, w, h, COL.bronzeDark);
    box(x + 2, y + 2, w - 4, h - 4, COL.bronze);
    for (const [cx, cy] of [[x - 1, y - 1], [x + w - 4, y - 1], [x - 1, y + h - 4], [x + w - 4, y + h - 4]]) {
      line(cx, cy, 5, 5, COL.bronzeLight);
      line(cx + 1, cy + 1, 3, 3, COL.rustDark);
      line(cx + 2, cy + 2, 1, 1, COL.boneLight);
    }
    const mx = x + Math.floor(w / 2);
    for (let r = 0; r < 5; r++) {
      const half = r < 3 ? r : 4 - r;
      line(mx - half, y - 2 + r, half * 2 + 1, 1, r === 2 ? COL.boneLight : COL.bone);
    }
  }
}
