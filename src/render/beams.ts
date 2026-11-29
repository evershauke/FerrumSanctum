import { Container, Sprite, Texture } from 'pixi.js';
import type { World } from '../sim/world';
import { BEAM_CAP } from '../sim/beams';
import { tetherLive } from '../sim/enemies';
import { TETHER_ARM_TICKS } from '../sim/tuning';
import { num, PAL } from './palette';

const LENGTH = 460; // longer than the screen diagonal
// Same reading as a bullet: dark rim, coloured body, bright core.
const TINTS = [0x14040f, num(PAL.pink), num(PAL.pinkCore), 0xffffff];

// shortcut: at most 8 chains are drawn; stage data has at most 2 at once, raise this if a stage spawns more.
const CHAIN_CAP = 8;
const NOTCHES = 12; // dark notches so a live chain reads as a chain, not as a lance
const STRIDE = 3 + NOTCHES;

/** Boss lances and enemy chains: a blinking hairline while charging, then rim + body + core. All sprites are pre-created. */
export class BeamLayer {
  readonly container = new Container();
  private readonly parts: Sprite[] = [];
  private readonly chains: Sprite[] = [];

  constructor() {
    for (let i = 0; i < BEAM_CAP * TINTS.length; i++) {
      const s = new Sprite(Texture.WHITE);
      s.anchor.set(0, 0.5);
      s.tint = TINTS[i % TINTS.length];
      s.visible = false;
      this.parts.push(s);
      this.container.addChild(s);
    }
    for (let i = 0; i < CHAIN_CAP * STRIDE; i++) {
      const k = i % STRIDE;
      const s = new Sprite(Texture.WHITE);
      s.anchor.set(k < 3 ? 0 : 0.5, 0.5);
      s.tint = TINTS[k < 3 ? k : 0];
      s.visible = false;
      this.chains.push(s);
      this.container.addChild(s);
    }
  }

  private syncChains(w: World, a: number, time: number): void {
    let n = 0;
    for (let i = 0; i < w.enemies.length && n < CHAIN_CAP; i++) {
      const e = w.enemies[i];
      const m = e.mate;
      if (!e.active || !m || e.tether === 0) continue;
      const x = e.px + (e.x - e.px) * a;
      const y = e.py + (e.y - e.py) * a;
      const dx = m.px + (m.x - m.px) * a - x;
      const dy = m.py + (m.y - m.py) * a - y;
      const live = tetherLive(e);
      const at = n++ * STRIDE;
      for (let k = 0; k < STRIDE; k++) {
        const s = this.chains[at + k];
        s.visible = live || k === 1;
        if (!s.visible) continue;
        s.rotation = Math.atan2(dy, dx);
        if (k < 3) {
          s.position.set(x, y);
          s.width = Math.hypot(dx, dy);
          s.height = !live ? 1 : k === 0 ? 5 : k === 1 ? 3 : 1;
          // Same blink as the lance warning: not yet dangerous.
          s.alpha = live ? 1 : (time * (6 + 14 * (e.tether / TETHER_ARM_TICKS))) % 1 < 0.65 ? 0.8 : 0.2;
        } else {
          const u = (k - 2.5) / NOTCHES;
          s.position.set(x + dx * u, y + dy * u);
          s.width = 1;
          s.height = 3;
          s.alpha = 0.85;
        }
      }
    }
    for (let i = n * STRIDE; i < this.chains.length; i++) this.chains[i].visible = false;
  }

  sync(w: World, a: number, time: number): void {
    this.container.visible = true;
    this.syncChains(w, a, time);
    for (let i = 0; i < w.beams.length; i++) {
      const b = w.beams[i];
      const x = b.px + (b.x - b.px) * a;
      const y = b.py + (b.y - b.py) * a;
      const angle = b.pangle + (b.angle - b.pangle) * a;
      const warning = b.warn > 0;
      const charge = warning ? 1 - b.warn / b.warnTotal : 1;
      // The last ticks shrink, so the end is readable too.
      const fade = Math.min(1, b.live / 12);
      const flicker = 1 + 0.12 * Math.sin(time * 70 + i);
      for (let k = 0; k < TINTS.length; k++) {
        const s = this.parts[i * TINTS.length + k];
        // Warning: only a hairline (part 1), joined by the core shortly before firing.
        s.visible = b.active && (!warning || k === 1 || (k === 2 && charge > 0.7));
        if (!s.visible) continue;
        s.position.set(x, y);
        s.rotation = angle;
        const full = k === 0 ? 2 * b.half + 3 : k === 1 ? 2 * b.half : k === 2 ? b.half * 1.2 : b.half * 0.45;
        s.width = LENGTH;
        s.height = warning ? 1 : full * fade * (k ? flicker : 1);
        if (warning) s.alpha = (time * (6 + 14 * charge)) % 1 < 0.65 ? 0.45 + 0.5 * charge : 0.2;
        else s.alpha = k === 0 ? 0.75 : 1;
      }
    }
  }
}
