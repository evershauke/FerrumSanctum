import { HEIR_MAX_SAMPLES } from './tuning';

/** The ship of the last victory, which returns as the final guardian: class, level and its path in the Pontifex fight. */
export interface Heir {
  cls: number;
  lv: number;
  /** x, y pairs in whole px, one pair per HEIR_EVERY ticks. */
  d: number[];
}

const int = (v: unknown, max: number): boolean => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;

/** Strict shape check for data read back from storage or a replay file. */
export function isHeir(v: unknown): v is Heir {
  if (!v || typeof v !== 'object') return false;
  const h = v as Partial<Heir>;
  return int(h.cls, 2) && int(h.lv, 3) && Array.isArray(h.d) && h.d.length >= 2 && h.d.length <= HEIR_MAX_SAMPLES * 2
    && h.d.length % 2 === 0 && h.d.every((n) => int(n, 1000));
}
