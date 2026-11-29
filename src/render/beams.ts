import { Container, Sprite, Texture } from 'pixi.js';
import type { World } from '../sim/world';
import { BEAM_CAP } from '../sim/beams';
import { num, PAL } from './palette';

const LENGTH = 460; // longer than the screen diagonal
// Same reading as a bullet: dark rim, coloured body, bright core.
const TINTS = [0x14040f, num(PAL.pink), num(PAL.pinkCore), 0xffffff];

/** Boss lances: a blinking hairline while charging, then rim + body + core. All sprites are pre-created. */
export class BeamLayer {
  readonly container = new Container();
  private readonly parts: Sprite[] = [];

  constructor() {
    for (let i = 0; i < BEAM_CAP * TINTS.length; i++) {
      const s = new Sprite(Texture.WHITE);
      s.anchor.set(0, 0.5);
      s.tint = TINTS[i % TINTS.length];
      s.visible = false;
      this.parts.push(s);
      this.container.addChild(s);
    }
  }

  sync(w: World, a: number, time: number): void {
    this.container.visible = true;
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
