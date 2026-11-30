import { describe, expect, it } from 'vitest';
import { DEFAULT_KEYS } from '../core/input';
import { MULT_MAX } from '../sim/tuning';
import { addScore, classScores, cleanAchievementIds, cleanBests, cleanClassScores, cleanKeys, cleanScores, scoreOrder, scores } from './save';

describe('cleanBests', () => {
  it('preserves default bindings when saved rows are partial or malformed', () => {
    const keys = cleanKeys([['KeyZ', 4, 'x'.repeat(25)]]);
    expect(keys[0]).toEqual(['KeyZ', DEFAULT_KEYS[0][1]]);
    expect(cleanKeys([['', 'KeyX']])[0]).toEqual(['', 'KeyX']);
  });

  it('ignores unknown ids in persisted achievements', () => {
    expect(cleanAchievementIds(['blood', 'future-id', 4, 'boss', 'blood'])).toEqual(['blood', 'boss', 'blood']);
  });

  it('replaces malformed persisted values before the UI reads them', () => {
    expect(cleanBests({
      maxMult: 'bad', grazes: 1.5, name: 42, ranks: ['S', 'XX', 3],
      stageBest: [1200, 'bad', -4], runs: Number.NaN, wins: 2,
      kills: 3, playMs: Infinity, classBest: [9, null, Number.MAX_SAFE_INTEGER + 1, 99], clsWon: [1, 2, 0, 1],
    } as unknown as Partial<ReturnType<typeof cleanBests>>)).toEqual({
      maxMult: 1, grazes: 0, name: 'AAA', ranks: ['S', '', ''], stageBest: [1200, 0, 0],
      runs: 0, wins: 2, kills: 3, playMs: 0, classBest: [9, 0, 0], clsWon: [1, 0, 0], prolog: [],
    });
    expect(cleanBests({ name: 'é💀a\nB' } as Partial<ReturnType<typeof cleanBests>>).name).toBe('ABA');
    expect(cleanBests({ name: 'ß' } as Partial<ReturnType<typeof cleanBests>>).name).toBe('AAA');
    expect(cleanBests({ maxMult: 1000 } as Partial<ReturnType<typeof cleanBests>>).maxMult).toBe(MULT_MAX);
  });

  it('keeps the highscore rows bounded, valid, and score-sorted', () => {
    expect(cleanScores([
      { name: 't💀o\nolOng', score: 5, stage: 1, win: false },
      { name: 'ACE', score: 20, stage: 4, win: true, cls: 2, loop: 2 },
      { name: 'EXT', score: 15, stage: 2, win: false, debugPayload: 'ignored' },
      { name: 'BAD', score: Infinity, stage: 1, win: false },
      { name: 'BAD', score: Number.MAX_SAFE_INTEGER + 1, stage: 1, win: false },
      { name: 'NO', score: 10, stage: 0, win: false },
      { name: 'NO', score: 10, stage: 5, win: false },
    ])).toEqual([
      { name: 'ACE', score: 20, stage: 4, win: true, cls: 2, loop: 2 },
      { name: 'EXT', score: 15, stage: 2, win: false, cls: 1, loop: 1 },
      { name: 'TOO', score: 5, stage: 1, win: false, cls: 1, loop: 1 },
    ]);
  });

  it('sorts score ties by win, loop, and stage, and keeps class tables separated', () => {
    const rows = [
      { name: 'EARLY', score: 100, stage: 2, win: false, cls: 0 },
      { name: 'LATE', score: 100, stage: 3, win: false, cls: 0 },
      { name: 'LOOP', score: 100, stage: 1, win: false, loop: 2, cls: 0 },
      { name: 'WIN', score: 100, stage: 1, win: true, cls: 0 },
    ];
    expect([...rows].sort(scoreOrder).map((e) => e.name)).toEqual(['WIN', 'LOOP', 'LATE', 'EARLY']);
    expect(cleanClassScores([[rows[0], { ...rows[0], cls: 1 }], [], []])[0]).toEqual([{ ...rows[0], name: 'EAR', loop: 1 }]);
  });

  it('inserts a new record into both the global and ship-class tables', () => {
    const entry = { name: 'NEW', score: 1_000_000_000, stage: 4, win: true, loop: 1, cls: 2 };
    expect(addScore(entry)).toEqual({ row: 0, clsRow: 0 });
    expect(scores[0]).toEqual(entry);
    expect(classScores[2][0]).toEqual(entry);
  });
});
