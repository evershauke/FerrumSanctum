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
});
