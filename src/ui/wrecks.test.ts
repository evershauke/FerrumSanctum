import { expect, it } from 'vitest';
import { World } from '../sim/world';
import { ChoirVoice } from './choir';
import { addWreck, cleanWrecks, WreckTrail, WRECK_LEAD_S, WRECKS_PER_STAGE, type Wreck } from './wrecks';

const at = (t: number, s = 0): Wreck => ({ s, t, y: 100, c: 1, l: 0 });

it('keeps the newest wrecks per stage and merges close deaths', () => {
  let list: Wreck[] = [at(5, 1)];
  for (const t of [10, 30, 50, 70]) list = addWreck(list, at(t));
  expect(list.filter((w) => w.s === 0).map((w) => w.t)).toEqual([30, 50, 70]);
  expect(list.filter((w) => w.s === 0)).toHaveLength(WRECKS_PER_STAGE);
  expect(addWreck(list, at(52)).filter((w) => w.s === 0).map((w) => w.t)).toEqual([30, 70, 52]);
  expect(list.some((w) => w.s === 1)).toBe(true);
});

it('rejects broken stored data and caps the rest', () => {
  expect(cleanWrecks('x')).toEqual([]);
  const bad = [null, 3, at(-1), at(NaN), { ...at(9), c: 7 }, { ...at(9), l: 1.5 }, { ...at(9), s: 4 }, { ...at(9), y: '1' }];
  expect(cleanWrecks([...bad, { ...at(20), extra: 1 }])).toEqual([at(20)]);
  expect(cleanWrecks(Array.from({ length: 500 }, (_, i) => at(i * 7 + i)))).toHaveLength(WRECKS_PER_STAGE);
});

it('hands each wreck out once, shortly before its time, and skips passed ones', () => {
  const trail = new WreckTrail();
  trail.reset([at(40), at(10), at(25, 1)]);
  const stage = { seconds: 20 };
  expect(trail.due(stage, 0)).toBeNull();
  stage.seconds = 40 - WRECK_LEAD_S;
  expect(trail.due(stage, 0)?.t).toBe(40);
  expect(trail.due(stage, 0)).toBeNull();
  expect(trail.due({ seconds: 20 }, 1)?.t).toBe(25);
});

it('the choir names a wreck once, in a quiet moment, from stage 2 on', () => {
  const w = new World(1);
  const choir = new ChoirVoice();
  w.startStage(0);
  choir.wreck(2);
  expect(choir.next(2000, w, true)).toBe('');
  w.startStage(1);
  choir.wreck(2);
  expect(choir.next(2000, w, false)).toBe('');
  expect(choir.next(500, w, true)).toBe('');
  expect(choir.next(600, w, true)).toBe('choir.wreck2');
  choir.wreck(2);
  expect(choir.next(2000, w, true)).toBe('');
});
