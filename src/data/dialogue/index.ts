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

/** Lines for a slot: the common ones (boss, choir) first, then the class's own (partner); undefined = nothing to say. */
export function dialogue(lang: 'de' | 'en', cls: number, id: string): Line[] | undefined {
  const s = SCRIPTS[lang];
  const lines = [...(s.common[id] ?? []), ...(s.cls[cls]?.[id] ?? [])];
  return lines.length ? lines : undefined;
}

export const ALL_SCRIPTS = SCRIPTS;
