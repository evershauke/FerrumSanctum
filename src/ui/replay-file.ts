import { STAGES } from '../data/stages';
import { fits, PACKAGES } from '../data/upgrades';
import type { UpgradeId } from '../sim/defs';
import { partsOf } from '../sim/world';
import { isReplay, Recorder, type Replay } from '../sim/replay';

/** Replays only play back under the sim rules and stage data they were recorded with. */
export const SIM_V: number = new Recorder(0).finish(0, 0, 1).v;
const APP = 'ferrum-sanctum-replay';
/** Far above any real run; checked before the file is read. */
export const MAX_FILE_BYTES = 5_000_000;

export type FileError = 'ui.rep.err.size' | 'ui.rep.err.file' | 'ui.rep.err.version' | 'ui.rep.err.data';
export type FileResult = { r: Replay; error?: undefined } | { r?: undefined; error: FileError };

export const toReplayFile = (r: Replay): string => JSON.stringify({ app: APP, r });

/** Stage transitions the game itself could have made; anything else would run past the last stage. */
function marksFit(r: Replay): boolean {
  let stage = 0;
  let loops = 0;
  const taken: Partial<Record<UpgradeId, number>> = {};
  for (const m of r.marks) {
    if (m.kind === 'loop') {
      if (stage !== STAGES.length - 1 || ++loops > 1) return false;
      stage = 0;
    } else if (++stage >= STAGES.length) return false;
    if (m.up) {
      const k = PACKAGES.find((x) => x.id === m.up);
      if (m.kind !== 'next' || !k) return false;
      const parts = partsOf(k, r.vows ?? 0);
      if (!fits(taken, parts)) return false;
      for (const id of parts) taken[id] = (taken[id] ?? 0) + 1;
    }
  }
  return true;
}

/** A foreign file is untrusted: shape, version and value ranges are checked and only known fields are kept. */
export function parseReplayFile(text: string): FileResult {
  if (text.length > MAX_FILE_BYTES) return { error: 'ui.rep.err.size' };
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return { error: 'ui.rep.err.file' };
  }
  const f = v as { app?: unknown; r?: { v?: unknown } } | null;
  if (!f || f.app !== APP || !f.r || typeof f.r !== 'object') return { error: 'ui.rep.err.file' };
  if (typeof f.r.v === 'number' && f.r.v !== SIM_V) return { error: 'ui.rep.err.version' };
  const r: unknown = f.r;
  if (!isReplay(r) || r.seed > 0xffffffff || !marksFit(r)) return { error: 'ui.rep.err.data' };
  const { seed, cls, vows, score, ticks, data } = r;
  const heir = r.heir && { cls: r.heir.cls, lv: r.heir.lv, d: r.heir.d };
  return { r: { v: r.v, heir, seed, cls, vows, score, ticks, data, marks: r.marks.map(({ at, kind, up }) => ({ at, kind, up })) } };
}

export function downloadReplay(r: Replay): void {
  const url = URL.createObjectURL(new Blob([toReplayFile(r)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ferrum-sanctum-' + r.score + '.fsreplay.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Opens the file picker; `done` is not called if the player cancels.
 * shortcut: browsers open it only on a key press, click or tap, not from a gamepad.
 */
export function pickReplayFile(done: (res: FileResult) => void): void {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = () => {
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) done({ error: 'ui.rep.err.size' });
    else file.text().then((s) => done(parseReplayFile(s)), () => done({ error: 'ui.rep.err.file' }));
  };
  input.click();
}
