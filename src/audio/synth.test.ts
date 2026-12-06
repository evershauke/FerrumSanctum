import { expect, it } from 'vitest';
import { Snd, synthSfx } from './synth';

it('synthesizes every SFX without clipping or NaN samples', { timeout: 15_000 }, () => {
  const rendered: Float32Array[] = [];
  const fakeCtx = {
    createBuffer: (_c: number, len: number) => ({
      copyToChannel: (src: Float32Array) => { rendered.push(src); },
      length: len,
    }),
  } as unknown as AudioContext;

  const bufs = synthSfx(fakeCtx);
  expect(bufs.length).toBe(Object.keys(Snd).length);
  // DEFS are indexed by position: the last two must line up with their ids.
  expect(rendered[Snd.Ignite].length).toBe(1.5 * 48000);
  expect(rendered[Snd.Record].length).toBe(1.6 * 48000);
  for (let i = 0; i < rendered.length; i++) {
    const ch = rendered[i];
    let peak = 0;
    for (let k = 0; k < ch.length; k++) {
      const s = ch[k];
      expect(Number.isFinite(s), `SFX ${i} sample ${k}`).toBe(true);
      const a = Math.abs(s);
      if (a > peak) peak = a;
    }
    expect(peak, `SFX ${i} non-silent`).toBeGreaterThan(0.05);
    expect(peak, `SFX ${i} no clipping`).toBeLessThanOrEqual(1);
  }

  // Energy below roughly 200 Hz (two one-pole low-passes at 48 kHz).
  const low = (id: number) => {
    const k = 1 - Math.exp((-2 * Math.PI * 200) / 48000);
    let a = 0, b = 0, e = 0;
    for (const s of rendered[id]) {
      a += (s - a) * k;
      b += (a - b) * k;
      e += b * b;
    }
    return e;
  };
  // A damaging hit has body, a blocked one does not; kills get heavier with size.
  expect(low(Snd.Impact)).toBeGreaterThan(10 * low(Snd.Clink));
  expect(low(Snd.ExpS)).toBeGreaterThan(10 * low(Snd.Impact));
  expect(low(Snd.ExpM)).toBeGreaterThan(1.5 * low(Snd.ExpS));
  expect(low(Snd.ExpL)).toBeGreaterThan(1.1 * low(Snd.ExpM));
});
