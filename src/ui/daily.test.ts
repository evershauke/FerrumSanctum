import { expect, it } from 'vitest';
import { STAGES } from '../data/stages';
import { UPGRADES } from '../data/upgrades';
import { cleanDaily, dailySpec, dayText, finishDaily, liveStreak } from './daily';

it('draws the same valid rite for a day and varies it between days', () => {
  const seen = new Set<string>();
  for (let day = 20000; day < 20200; day++) {
    const s = dailySpec(day);
    expect(dailySpec(day)).toEqual(s);
    expect(s.stage >= 0 && s.stage < STAGES.length && s.cls >= 0 && s.cls < 3 && s.seed > 0).toBe(true);
    expect(s.ups.length).toBe(s.stage + 1);
    for (const u of UPGRADES) expect(s.ups.filter((x) => x === u.id).length).toBeLessThanOrEqual(u.max);
    seen.add(s.stage + '/' + s.cls);
  }
  expect(seen.size).toBe(STAGES.length * 3);
  expect(dayText(0)).toBe('1970-01-01');
});

it('counts days in a row and keeps the best of a day', () => {
  let s = cleanDaily({});
  s = finishDaily(s, 100, 500, false);
  s = finishDaily(s, 100, 300, true);
  expect(s).toMatchObject({ streak: 1, best: 500, cleared: true });
  s = finishDaily(s, 101, 200, false);
  expect(s).toMatchObject({ streak: 2, best: 200, cleared: false, allTime: 500 });
  expect(finishDaily(s, 99, 9999, true)).toBe(s);
  expect(liveStreak(s, 102)).toBe(2);
  expect(liveStreak(s, 103)).toBe(0);
  s = finishDaily(s, 105, 100, false);
  expect(s).toMatchObject({ streak: 1, bestStreak: 2 });
});
