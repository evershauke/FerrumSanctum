import { expect, it } from 'vitest';
import { LIM } from './audio';
import { Snd } from './synth';

// A sound without a limit entry throws in play(), inside the frame loop: the picture freezes for good.
it('gives every sound a voice limit', () => {
  expect(LIM.length).toBe(Object.keys(Snd).length);
});
