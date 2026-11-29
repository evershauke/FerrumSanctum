import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Loop } from './loop';
import { MAX_STEPS_PER_FRAME, TICK_HZ } from '../sim/tuning';

let cb: ((now: number) => void) | null = null;

beforeEach(() => {
  cb = null;
  vi.stubGlobal('requestAnimationFrame', (f: (now: number) => void) => {
    cb = f;
    return 1;
  });
});
afterEach(() => vi.unstubAllGlobals());

function makeLoop(hzMode = 0) {
  const r = { steps: 0, alphas: [] as number[] };
  const loop = new Loop(
    () => r.steps++,
    (a) => r.alphas.push(a),
    hzMode,
  );
  loop.start();
  return { loop, r };
}

describe('Loop: gleiches Tempo bei jeder Bildwiederholrate (B2)', () => {
  for (const hz of [60, 120, 144, 165]) {
    it(`${hz} Hz: 2 s ergeben ${2 * TICK_HZ} Ticks (±1), alpha in [0,1)`, () => {
      const { r } = makeLoop();
      const dt = 1000 / hz;
      const frames = Math.round(2 * hz);
      for (let i = 0; i <= frames; i++) cb!(1000 + i * dt);
      expect(Math.abs(r.steps - 2 * TICK_HZ)).toBeLessThanOrEqual(1);
      expect(r.alphas.length).toBe(frames + 1);
      for (const a of r.alphas) {
        expect(a).toBeGreaterThanOrEqual(0);
        expect(a).toBeLessThan(1);
      }
    });
  }

  it('?hz=60 auf 165-Hz-Monitor: ~60 verarbeitete Frames/s, trotzdem 120 Ticks/s', () => {
    const { r } = makeLoop(60);
    for (let i = 0; i <= 330; i++) cb!(1000 + i * (1000 / 165));
    expect(Math.abs(r.alphas.length - 120)).toBeLessThanOrEqual(2);
    expect(Math.abs(r.steps - 2 * TICK_HZ)).toBeLessThanOrEqual(3);
  });

  it('Interpolation: alpha wächst innerhalb eines Ticks monoton (240 Hz, mehrere Frames pro Tick)', () => {
    const { r } = makeLoop();
    for (let i = 0; i < 3; i++) cb!(1000 + i * (1000 / 240));
    // 0 ms, 4.17 ms, 8.33 ms -> noch kein Tick (8.33 ms), danach Tick und kleiner Rest
    expect(r.alphas[1]).toBeGreaterThan(r.alphas[0]);
    expect(r.alphas[1]).toBeCloseTo(0.5, 5);
  });

  it('250-ms-Hänger: höchstens MAX_STEPS_PER_FRAME Ticks, Rückstand wird verworfen', () => {
    const { r } = makeLoop();
    cb!(1000);
    cb!(1016);
    const before = r.steps;
    cb!(1016 + 250); // Tab-Hänger
    expect(r.steps - before).toBe(MAX_STEPS_PER_FRAME);
    expect(r.alphas.at(-1)).toBe(0);
  });

  it('5-s-Hänger wird auf 250 ms begrenzt (kein Spiral of Death)', () => {
    const { r } = makeLoop();
    cb!(1000);
    cb!(6000);
    expect(r.steps).toBeLessThanOrEqual(MAX_STEPS_PER_FRAME);
    cb!(6008.4); // danach normaler Betrieb: ein Tick
    expect(r.steps).toBeLessThanOrEqual(MAX_STEPS_PER_FRAME + 1);
  });

  it('Pause: keine Ticks, Render läuft weiter', () => {
    const { loop, r } = makeLoop();
    cb!(1000);
    cb!(1009);
    expect(r.steps).toBe(1);
    loop.paused = true;
    cb!(1509);
    expect(r.steps).toBe(1);
    expect(loop.steps).toBe(0);
    expect(r.alphas.length).toBe(3);
  });
});
