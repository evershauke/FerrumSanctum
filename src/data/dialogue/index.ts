import { BASTION as DE_BASTION } from './de/bastion';
import { COMMON as DE_COMMON } from './de/common';
import { PILGRIM as DE_PILGRIM } from './de/pilgrim';
import { ZEALOT as DE_ZEALOT } from './de/zealot';
import { BASTION as EN_BASTION } from './en/bastion';
import { COMMON as EN_COMMON } from './en/common';
import { PILGRIM as EN_PILGRIM } from './en/pilgrim';
import { ZEALOT as EN_ZEALOT } from './en/zealot';
import type { Line, Script } from './types';

/** Per language: one script per ship class (SHIP_CLASSES order), then the class-independent lines. */
const SCRIPTS: Record<'de' | 'en', { cls: Script[]; common: Script }> = {
  de: { cls: [DE_PILGRIM, DE_ZEALOT, DE_BASTION], common: DE_COMMON },
  en: { cls: [EN_PILGRIM, EN_ZEALOT, EN_BASTION], common: EN_COMMON },
};

/** Lines for a slot: the class's own version wins over the common one; undefined = nothing to say. */
export function dialogue(lang: 'de' | 'en', cls: number, id: string): Line[] | undefined {
  const s = SCRIPTS[lang];
  return s.cls[cls]?.[id] ?? s.common[id];
}

export const ALL_SCRIPTS = SCRIPTS;
