import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { W } from '../sim/tuning';
import type { World } from '../sim/world';
import type { Wreck } from '../ui/wrecks';
import type { Atlas } from './atlas';
import { num, PAL } from './palette';

const SLOTS = 3;
const SPEED = 26; // px/s, slower than anything that flies
const SPAWN_X = W + 22;
/** Dull and half transparent: scenery, never an enemy, item or bullet. */
const TINT = num(PAL.boneDark);
const HULL_ALPHA = 0.85;
/** Larger than the living ship and glowing dull rust at the break, so it is noticed as a set piece. */
const WRECK_SCALE = 1.35;
const GLOW_TINT = num(PAL.rust);
const ECHO_ALPHA = 0.5;
const ECHO_S = 2.4;

/**
 * Wrecks of earlier runs: the player's own silhouette broken in two, tumbling behind the enemies.
 * As it passes the ship, a faint echo of the intact hull rises out of it.
 */
export class WreckLayer {
  readonly container = new Container();
  private readonly roots: Container[] = [];
  private readonly halves: Sprite[] = [];
  private readonly echoes: Sprite[] = [];
  private readonly glows: Sprite[] = [];
  private time = 0;
  private readonly echoT = new Float32Array(SLOTS);
  /** Per class * 4 + level: left half, right half. */
  private readonly cut: Texture[][];
  private stage: object | null = null;
  private slot = 0;

  constructor(private readonly atlas: Atlas) {
    this.cut = atlas.ship.map((banks) => {
      const { source, frame: f } = banks[1];
      const half = f.width >> 1;
      return [
        new Texture({ source, frame: new Rectangle(f.x, f.y, half, f.height) }),
        new Texture({ source, frame: new Rectangle(f.x + half, f.y, f.width - half, f.height) }),
      ];
    });
    for (let i = 0; i < SLOTS; i++) {
      const root = new Container();
      root.scale.set(WRECK_SCALE);
      const glow = new Sprite(atlas.glow);
      glow.anchor.set(0.5);
      glow.tint = GLOW_TINT;
      glow.blendMode = 'add';
      this.glows.push(root.addChild(glow));
      for (let k = 0; k < 2; k++) {
        const s = new Sprite();
        s.anchor.set(k === 0 ? 1 : 0, 0.5);
        s.position.set(k === 0 ? -1.5 : 1.5, k === 0 ? 1 : -1);
        s.rotation = k === 0 ? -0.1 : 0.16;
        s.tint = TINT;
        s.alpha = HULL_ALPHA;
        this.halves.push(root.addChild(s));
      }
      const echo = new Sprite();
      echo.anchor.set(0.5);
      echo.tint = num(PAL.bone);
      this.echoes.push(echo);
      this.roots.push(root);
      this.container.addChild(root, echo);
    }
    this.clear();
  }

  clear(): void {
    for (let i = 0; i < SLOTS; i++) this.roots[i].visible = this.echoes[i].visible = false;
  }

  spawn(w: World, wr: Wreck): void {
    this.sync(w);
    const i = this.slot;
    this.slot = (i + 1) % SLOTS;
    const k = wr.c * 4 + wr.l;
    for (let h = 0; h < 2; h++) this.halves[i * 2 + h].texture = this.cut[k][h];
    this.echoes[i].texture = this.atlas.ship[k][1];
    this.echoes[i].visible = false;
    this.echoT[i] = -1;
    const root = this.roots[i];
    root.position.set(SPAWN_X, Math.max(36, Math.min(172, wr.y)));
    root.rotation = (wr.t % 1) - 0.5;
    root.visible = true;
  }

  /** A new timeline (next stage, restart) leaves the old wrecks behind. */
  private sync(w: World): void {
    if (w.stage === this.stage) return;
    this.stage = w.stage;
    this.clear();
  }

  update(w: World, dt: number): void {
    this.sync(w);
    this.time += dt;
    for (let i = 0; i < SLOTS; i++) {
      const root = this.roots[i];
      const echo = this.echoes[i];
      if (root.visible) {
        // Smouldering break: a slow uneven pulse, never as bright as fire, items or bullets.
        const g = this.glows[i];
        g.alpha = 0.3 + 0.15 * Math.sin(this.time * 2.3 + i * 2) + 0.05 * Math.sin(this.time * 7.1 + i);
        g.scale.set(0.55 + 0.05 * Math.sin(this.time * 1.7 + i));
        root.x -= SPEED * dt;
        root.rotation += (i & 1 ? -0.09 : 0.09) * dt;
        if (root.x < -30) root.visible = false;
        // The pass: level with the ship, or at the latest near the left edge.
        if (this.echoT[i] < 0 && root.x <= Math.max(w.player.x + 8, 70)) {
          this.echoT[i] = 0;
          echo.position.copyFrom(root.position);
          echo.alpha = 0;
          echo.visible = true;
        }
      }
      if (!echo.visible) continue;
      const t = (this.echoT[i] += dt) / ECHO_S;
      if (t >= 1) {
        echo.visible = false;
        continue;
      }
      echo.x -= SPEED * dt;
      echo.y -= 12 * dt;
      echo.scale.set(1.25 + 0.35 * t);
      echo.alpha = ECHO_ALPHA * Math.sin(Math.PI * t);
    }
  }
}
