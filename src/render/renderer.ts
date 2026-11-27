import { Application, Container, Particle, ParticleContainer, Sprite } from 'pixi.js';
import type { World } from '../sim/world';
import { H, W } from '../sim/tuning';
import { buildAtlas, type Atlas } from './atlas';

const OFFSCREEN = -1000;

export class Renderer {
  private readonly world = new Container();
  private readonly atlas: Atlas;
  private readonly bulletLayer: ParticleContainer;
  private readonly bulletParticles: Particle[] = [];
  private lastBulletCount = 0;
  private readonly ship: Sprite;
  private readonly hitbox: Sprite;

  constructor(private readonly app: Application, bulletCap: number) {
    this.atlas = buildAtlas();
    app.stage.addChild(this.world);

    this.ship = new Sprite(this.atlas.ship);
    this.ship.anchor.set(0.5);

    this.bulletLayer = new ParticleContainer({
      dynamicProperties: { position: true, uvs: true, vertex: true, rotation: false, color: false },
    });
    for (let i = 0; i < bulletCap; i++) {
      const p = new Particle({ texture: this.atlas.bullets[0], x: OFFSCREEN, y: OFFSCREEN, anchorX: 0.5, anchorY: 0.5 });
      this.bulletParticles.push(p);
      this.bulletLayer.addParticle(p);
    }

    this.hitbox = new Sprite(this.atlas.hitbox);
    this.hitbox.anchor.set(0.5);

    // Layer order: enemy bullets above everything in the world, hitbox above the bullets.
    this.world.addChild(this.ship, this.bulletLayer, this.hitbox);

    this.fit();
    window.addEventListener('resize', () => this.fit());
  }

  /** Largest integer scale in device pixels; the canvas is the letterboxed play area itself. */
  fit(): void {
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.max(1, Math.floor(Math.min((innerWidth * dpr) / W, (innerHeight * dpr) / H)));
    this.app.renderer.resize((W * scale) / dpr, (H * scale) / dpr, dpr);
    this.world.scale.set(scale / dpr);
  }

  draw(w: World, alpha: number): void {
    const b = w.enemyBullets;
    const parts = this.bulletParticles;
    const tex = this.atlas.bullets;
    for (let i = 0; i < b.count; i++) {
      const p = parts[i];
      p.x = b.px[i] + (b.x[i] - b.px[i]) * alpha;
      p.y = b.py[i] + (b.y[i] - b.py[i]) * alpha;
      const t = tex[b.kind[i]];
      if (p.texture !== t) p.texture = t;
    }
    for (let i = b.count; i < this.lastBulletCount; i++) parts[i].x = OFFSCREEN;
    this.lastBulletCount = b.count;

    const pl = w.player;
    const x = pl.px + (pl.x - pl.px) * alpha;
    const y = pl.py + (pl.y - pl.py) * alpha;
    this.ship.position.set(x, y);
    this.hitbox.position.set(x, y);
    this.hitbox.alpha = 0.35 + 0.65 * pl.focusT;

    this.app.render();
  }
}
