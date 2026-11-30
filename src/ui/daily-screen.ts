import { SHIP_CLASSES } from '../data/ships';
import { STAGES } from '../data/stages';
import { PACKAGES } from '../data/upgrades';
import { t, tf, tk } from '../i18n';
import { daily, dayOf, dayText, liveStreak, todayBest, type DailySpec } from './daily';
import { COL } from './font';
import { fmt } from './hud';
import type { Page } from './screens';

function row(p: Page, slot: number, label: string, value: string, y: number): void {
  p.t(slot, label, 74, y, 1, COL.bone);
  p.t(slot + 1, value, 310, y, 1, COL.boneLight, 'right');
}

/** What today's rite is, and the own records. The caller adds the menu below y = 160. */
export function drawDaily(p: Page, spec: DailySpec): void {
  p.frame(60, 8, 264, 194);
  p.t(0, t('ui.menu.daily'), 192, 18, 2, COL.boneLight, 'center');
  p.t(10, dayText(spec.day), 192, 38, 1, COL.bronzeLight, 'center');
  row(p, 11, '', tk(STAGES[spec.stage].name), 52); // no label: the longest stage names need the whole line
  row(p, 13, t('ui.daily.ship'), tk(SHIP_CLASSES[spec.cls].name), 63);
  const ids = [...new Set(spec.ups)];
  for (let i = 0; i < ids.length; i++) {
    const n = spec.ups.filter((u) => u === ids[i]).length;
    const name = tk(PACKAGES.find((k) => k.id === ids[i])?.name ?? '');
    row(p, 15 + i * 2, i ? '' : t('ui.daily.ups'), n > 1 ? name + ' x' + n : name, 74 + i * 10);
  }
  row(p, 23, t('ui.daily.today'), todayBest(daily, spec.day) ? fmt(daily.best) + (daily.cleared ? ' ' + t('ui.sc.win') : '') : '-', 118);
  row(p, 25, t('ui.daily.streak'), tf('ui.daily.days', liveStreak(daily, dayOf()), daily.bestStreak), 129);
  row(p, 27, t('ui.daily.alltime'), daily.allTime ? fmt(daily.allTime) : '-', 140);
  p.t(29, t('ui.daily.note'), 192, 188, 1, COL.rustLight, 'center');
}

/** Result of a finished attempt. The caller adds the menu below y = 150. */
export function drawDailyEnd(p: Page, spec: DailySpec, score: number, lost: boolean, record: boolean): void {
  p.dim.alpha = 0.7;
  p.frame(64, 28, 256, 160, COL.void, 0.9);
  p.t(0, t(lost ? 'ui.over.title' : 'ui.daily.done'), 192, 38, 2, lost ? COL.red : COL.fireLight, 'center');
  p.t(1, t('ui.menu.daily') + ' ' + dayText(spec.day), 192, 58, 1, COL.boneDark, 'center');
  row(p, 10, t('ui.win.total'), fmt(score), 76);
  row(p, 12, t('ui.daily.daybest'), fmt(todayBest(daily, spec.day)), 89);
  row(p, 14, t('ui.daily.streak'), tf('ui.daily.days', liveStreak(daily, dayOf()), daily.bestStreak), 102);
  if (record) p.t(16, t('ui.daily.record'), 192, 119, 1, COL.fireLight, 'center');
}
