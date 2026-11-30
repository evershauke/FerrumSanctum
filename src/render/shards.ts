import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import type { Atlas } from './atlas';
import { num, PAL } from './palette';
import { ENEMY_ART } from './sprites';

/** Four pieces each: enough for a screen-clearing bomb plus a boss. */
const CAP = 96;
const LIFE_S = 0.55;
const BOSS_LIFE_S = 1.4;
const SPEED = 62;
const BOSS_SPEED = 34;
/** Scorched and dull, so a flying piece never reads as bullet or item. */
const SCORCH = num(PAL.bone);

/** A destroyed enemy breaks into the four quarters of its own sprite, which tumble apart and burn out. */
export class ShardLayer {
  readonly container = new Container();
  /** Quarters of every enemy sprite, cut once up front. */
  private readonly cuts = new Map<Texture, Texture[]>();
  private readonly sprites: Sprite[] = [];
  private readonly age = new Float32Array(CAP);
  private readonly life = new Float32Array(CAP);
  private readonly vx = new Float32Array(CAP);
  private readonly vy = new Float32Array(CAP);
  private readonly spin = new Float32Array(CAP);
  private head = 0;

  constructor(atlas: Atlas) {
    for (const art of ENEMY_ART) {
      const { tex } = atlas.enemy(art.id);
      const f = tex.frame;
      const hw = f.width >> 1;
      const hh = f.height >> 1;
      this.cuts.set(tex, [0, 1, 2, 3].map((q) => new Texture({
        source: tex.source,
        frame: new Rectangle(f.x + (q & 1) * hw, f.y + (q >> 1) * hh, q & 1 ? f.width - hw : hw, q >> 1 ? f.height - hh : hh),
      })));
    }
    for (let i = 0; i < CAP; i++) {
      const s = new Sprite();
      s.anchor.set(0.5);
      s.visible = false;
      this.sprites.push(this.container.addChild(s));
    }
  }

  spawn(body: Sprite, boss: boolean): void {
    const cut = this.cuts.get(body.texture);
    if (!cut) return;
    const w = body.texture.frame.width;
    const cos = Math.cos(body.rotation);
    const sin = Math.sin(body.rotation);
    for (let q = 0; q < 4; q++) {
      const i = this.head;
      this.head = (i + 1) % CAP;
      const s = this.sprites[i];
      // Direction of this quarter from the centre, turned with the body.
      const qx = q & 1 ? 1 : -1;
      const qy = q >> 1 ? 1 : -1;
      const dx = qx * cos - qy * sin;
      const dy = qx * sin + qy * cos;
      s.texture = cut[q];
      s.scale.set(Math.abs(body.scale.x));
      s.rotation = body.rotation;
      s.position.set(body.x + (dx * w * body.scale.x) / 4, body.y + (dy * w * body.scale.x) / 4);
      s.tint = SCORCH;
      const v = (boss ? BOSS_SPEED : SPEED) * (0.6 + Math.random() * 0.8);
      this.vx[i] = dx * v;
      this.vy[i] = dy * v;
      this.spin[i] = (Math.random() - 0.5) * (boss ? 2 : 11);
      this.life[i] = (boss ? BOSS_LIFE_S : LIFE_S) * (0.8 + Math.random() * 0.4);
      this.age[i] = 0;
      s.visible = true;
    }
  }

  update(dt: number): void {
    for (let i = 0; i < CAP; i++) {
      const s = this.sprites[i];
      if (!s.visible) continue;
      const k = (this.age[i] += dt) / this.life[i];
      if (k >= 1) {
        s.visible = false;
        continue;
      }
      s.x += this.vx[i] * dt;
      s.y += this.vy[i] * dt;
      s.rotation += this.spin[i] * dt;
      s.alpha = 1 - k * k * k;
    }
  }

  clear(): void {
    for (let i = 0; i < CAP; i++) this.sprites[i].visible = false;
  }
}
