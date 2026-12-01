import { expect, it } from 'vitest';
import { checkMusic, MUSIC, Sequencer } from './music';

it('music patterns are whole bars with valid notes', () => {
  expect(checkMusic()).toEqual([]);
});

it('every music id used by the game exists', () => {
  for (const id of ['title', 'stage1', 'stage2', 'stage3', 'stage4', 'midboss1', 'midboss2', 'midboss3', 'midboss4', 'boss1', 'boss2', 'boss3', 'boss4', 'results', 'victory', 'gameover']) {
    expect(MUSIC[id], id).toBeDefined();
  }
});

it('stage music resumes where the mid-boss interrupted it', () => {
  // Minimal fake context: just enough nodes for the sequencer's wiring; no sound is produced.
  const node = (): Record<string, unknown> => {
    const p = (): unknown => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {} });
    return { connect: (n: unknown) => n, disconnect() {}, start() {}, stop() {}, setPeriodicWave() {}, gain: p(), frequency: p(), delayTime: p(), Q: p(), buffer: null };
  };
  const ctx = {
    currentTime: 0, sampleRate: 8000,
    createGain: node, createBiquadFilter: node, createDelay: node, createConvolver: node, createOscillator: node, createBufferSource: node,
    createPeriodicWave: () => ({}), createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
  };
  const seq = new Sequencer(ctx as unknown as BaseAudioContext, node() as unknown as AudioNode);
  const pos = (): string => { const v = (seq as unknown as { cur: { si: number; bar: number } }).cur; return v.si + ':' + v.bar; };
  seq.play('stage1');
  ctx.currentTime = 30; seq.tick(); // 30 s in: past the intro
  const before = pos();
  expect(before).not.toBe('0:0');
  seq.play('midboss3');
  seq.tick();
  seq.play('stage1');
  expect(pos()).toBe(before);
  seq.play('title');
  seq.play('stage1');
  expect(pos()).toBe('0:0'); // a fresh start elsewhere does not resume
  // After one full pass the loop skips the intro.
  const { bpm, secs } = MUSIC.stage1;
  const bars = secs.reduce((n, s) => n + s[0], 0);
  ctx.currentTime += bars * (240 / bpm); seq.tick(0.1);
  expect(pos()).toBe('1:0');
});
