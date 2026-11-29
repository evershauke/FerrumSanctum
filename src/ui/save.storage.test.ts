import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('migrates legacy scores and rejects a corrupt replay while loading storage', async () => {
  const values = new Map<string, string>([
    ['fs1.scores', JSON.stringify({ list: [{ name: 'PIL', score: 100, stage: 3, win: false, cls: 0, debug: 'discard' }] })],
    ['fs1.replay', JSON.stringify({ r: { v: 12, seed: 1, cls: 0, score: Number.MAX_SAFE_INTEGER + 1, ticks: 1, data: [0, 1], marks: [] } })],
  ]);
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
  vi.resetModules();

  const save = await import('./save');
  expect(save.scores[0]).toEqual({ name: 'PIL', score: 100, stage: 3, win: false, loop: 1, cls: 0 });
  expect(save.classScores[0]).toEqual(save.scores);
  expect(save.bestReplay).toBeNull();
});
