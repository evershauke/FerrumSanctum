import { expect, it } from 'vitest';
import { Ev } from '../core/events';
import { dialogue } from '../data/dialogue';
import { World } from '../sim/world';
import { CHOIR_BOMBS, CHOIR_CONTINUES, CHOIR_COOLDOWN_MS, CHOIR_GRAZES, ChoirVoice } from './choir';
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

it('the choir answers the play style: once per line, with a cooldown, without touching the sim', () => {
  const w = new World(1);
  const choir = new ChoirVoice();
  w.startStage(1);
  w.scoring.stageGrazes = CHOIR_GRAZES;
  w.scoring.stageBombs = CHOIR_BOMBS;
  w.continues = CHOIR_CONTINUES;
  const before = JSON.stringify([w.scoring, w.rng, w.tick, w.events.count]);
  expect(choir.next(1100, w, true)).toBe('choir.continue');
  expect(choir.next(1100, w, true)).toBe('');
  expect(choir.next(CHOIR_COOLDOWN_MS, w, true)).toBe('choir.bomb');
  expect(choir.next(CHOIR_COOLDOWN_MS, w, true)).toBe('choir.graze');
  expect(choir.next(CHOIR_COOLDOWN_MS, w, true)).toBe('');
  expect(JSON.stringify([w.scoring, w.rng, w.tick, w.events.count])).toBe(before);
  w.events.push(Ev.PhaseClean, 0, 0, 1);
  expect(choir.next(1100, w, true)).toBe('choir.clean');
  w.events.clear(); // the UI clears them once per frame
  choir.reset();
  expect(choir.next(1100, w, true)).toBe('choir.continue');
});

it('every choir line exists in both languages for every class', () => {
  const ids = ['graze', 'bomb', 'continue', 'clean', 'wreck0', 'wreck1', 'wreck2'];
  for (const lang of ['de', 'en'] as const) for (let c = 0; c < 3; c++) for (const id of ids) expect(dialogue(lang, c, 'choir.' + id)?.[0].who).toBe('choir');
});
