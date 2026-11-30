import { expect, it } from 'vitest';
import { ACTION_COUNT } from '../core/input';
import { Recorder, type Replay } from '../sim/replay';
import { MAX_FILE_BYTES, parseReplayFile, toReplayFile } from './replay-file';

function sample(marks: Replay['marks'] = []): Replay {
  const rec = new Recorder(16);
  for (let i = 0; i < 16; i++) rec.push(new Uint8Array(ACTION_COUNT), new Uint8Array(ACTION_COUNT));
  return { ...rec.finish(7, 100, 2), marks };
}
const next = (up: 'martyr' | '' = ''): Replay['marks'][number] => ({ at: 1, kind: 'next', up });
const parse = (r: object): unknown => parseReplayFile(toReplayFile(r as Replay)).error;

it('reads back a saved replay and keeps only known fields', () => {
  const r = sample([next('martyr')]);
  expect(parseReplayFile(toReplayFile({ ...r, extra: 1 } as Replay))).toEqual({ r });
  expect(parseReplayFile(toReplayFile({ ...r, vows: 5 })).r?.vows).toBe(5);
  const heir = { cls: 1, lv: 2, d: [10, 20] };
  expect(parseReplayFile(toReplayFile({ ...r, heir })).r?.heir).toEqual(heir);
  expect(parse({ ...r, heir: { ...heir, cls: 9 } })).toBe('ui.rep.err.data');
});

it('names what is wrong with a foreign file', () => {
  expect(parseReplayFile('no json').error).toBe('ui.rep.err.file');
  expect(parseReplayFile('{"r":{}}').error).toBe('ui.rep.err.file');
  expect(parseReplayFile(' '.repeat(MAX_FILE_BYTES + 1)).error).toBe('ui.rep.err.size');
  expect(parse({ ...sample(), v: 1 })).toBe('ui.rep.err.version');
  expect(parse({ ...sample(), ticks: 99 })).toBe('ui.rep.err.data');
  expect(parse({ ...sample(), seed: 2 ** 40 })).toBe('ui.rep.err.data');
  expect(parse(sample([next(), next(), next(), next()]))).toBe('ui.rep.err.data');
  expect(parse(sample([next('martyr'), next('martyr')]))).toBe('ui.rep.err.data');
  expect(parse(sample([{ at: 1, kind: 'loop', up: '' }]))).toBe('ui.rep.err.data');
  expect(parse(sample([next(), next(), next()]))).toBeUndefined();
});
