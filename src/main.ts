import { Application, TextureSource } from 'pixi.js';
import { AudioEngine } from './audio/audio';
import { Input } from './core/input';
import { setLang } from './i18n';
import { Loop } from './core/loop';
import { PAL } from './render/palette';
import { Renderer } from './render/renderer';
import { DebugOverlay } from './ui/debug';
import { initFont } from './ui/font';
import { settings } from './ui/save';
import { initTouch } from './ui/touch';
import { Ui } from './ui/ui';

TextureSource.defaultOptions.scaleMode = 'nearest';

const app = new Application();
await app.init({ preference: 'webgl', background: PAL.void, antialias: false, autoDensity: true, autoStart: false });
document.body.appendChild(app.canvas);
await new Promise((r) => setTimeout(r)); // split init and atlas build into separate tasks (each < 50 ms, A4)

setLang(settings.lang);
initFont();
const input = new Input();
const audio = new AudioEngine();
const renderer = new Renderer(app);
const debug = new DebugOverlay();

const loop = new Loop(
  () => ui.tick(),
  (alpha) => {
    ui.frame(alpha, loop.frameMs);
    debug.sample(loop, ui, performance.now(), input);
  },
  Number(new URLSearchParams(location.search).get('hz')) || 0,
);
const ui = new Ui({ renderer, audio, input, loop });
initTouch(input, app.canvas);
if (new URLSearchParams(location.search).has('debug')) debug.toggle(); // F3 for phones

window.addEventListener('keydown', (e) => {
  if (e.code === 'F3') {
    e.preventDefault();
    debug.toggle();
  }
});
// Auto-pause: switching tabs in a bullet hell must never kill you.
window.addEventListener('blur', () => ui.autoPause());
document.addEventListener('visibilitychange', () => document.hidden && ui.autoPause());
matchMedia('(orientation: portrait)').addEventListener('change', (e) => e.matches && ui.autoPause());

// Dev-only handle for console benchmarks/inspection.
if (import.meta.env.DEV) Object.assign(window, { game: { ui, renderer, input, loop, audio } });

loop.start();
