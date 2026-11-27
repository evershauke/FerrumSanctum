import { Application, TextureSource } from 'pixi.js';
import { Input } from './core/input';
import { Loop } from './core/loop';
import { PAL } from './render/palette';
import { Renderer } from './render/renderer';
import { MAX_STRESS_LEVEL } from './sim/stress';
import { ENEMY_BULLET_CAP } from './sim/tuning';
import { World } from './sim/world';
import { DebugOverlay } from './ui/debug';

TextureSource.defaultOptions.scaleMode = 'nearest';

const app = new Application();
await app.init({ preference: 'webgl', background: PAL.void, antialias: false, autoDensity: true, autoStart: false });
document.body.appendChild(app.canvas);

const input = new Input();
const world = new World(0x5eed);
const renderer = new Renderer(app, ENEMY_BULLET_CAP);
const debug = new DebugOverlay();
const pauseEl = document.getElementById('pause')!;

const loop = new Loop(
  () => {
    input.latchTick();
    world.step(input);
  },
  (alpha) => {
    renderer.draw(world, alpha);
    debug.sample(loop, world, performance.now());
  },
);

function setPaused(p: boolean): void {
  loop.paused = p;
  pauseEl.style.display = p ? 'flex' : 'none';
  input.clear();
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Escape') setPaused(!loop.paused);
  else if (e.code === 'F3') {
    e.preventDefault();
    debug.toggle();
  }
  // shortcut: debug key changes sim state outside a tick (not deterministic); fine for the stress scene only.
  else if (e.key === '+') world.stressLevel = Math.min(MAX_STRESS_LEVEL, world.stressLevel + 1);
  else if (e.key === '-') world.stressLevel = Math.max(0, world.stressLevel - 1);
});
// Auto-pause: switching tabs in a bullet hell must never kill you.
window.addEventListener('blur', () => setPaused(true));
document.addEventListener('visibilitychange', () => document.hidden && setPaused(true));

// Dev-only handle for console benchmarks/inspection.
if (import.meta.env.DEV) Object.assign(window, { game: { world, renderer, input, loop } });

loop.start();
