import { expect, it } from 'vitest';
import { ALL_SCRIPTS } from '../data/dialogue';
import { ENEMIES } from '../data/enemies';
import { SHIP_CLASSES } from '../data/ships';
import { STAGES } from '../data/stages';
import { UPGRADES } from '../data/upgrades';
import { ACHIEVEMENTS } from '../ui/achievements';
import { de } from './de';
import { en } from './en';

const holes = (s: string): string => (s.match(/\{\d\}/g) ?? []).sort().join();

it('de and en have the same keys, no empty texts, same placeholders', () => {
  expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
  for (const k of Object.keys(de) as (keyof typeof de)[]) {
    expect(de[k], k).not.toBe('');
    expect(en[k], k).not.toBe('');
    expect(holes(en[k]), k).toBe(holes(de[k]));
  }
});

it('every text key used in data exists', () => {
  const used: string[] = ['banner.clean', 'banner.loop'];
  for (const s of STAGES) {
    used.push(s.name);
    for (const ev of s.events) {
      if ('banner' in ev) used.push(ev.banner);
      if ('warning' in ev) used.push(ev.warning);
    }
  }
  for (const e of Object.values(ENEMIES)) {
    if (!e.boss) continue;
    used.push(e.boss.name);
    for (const p of e.boss.phases) if (p.name) used.push(p.name);
  }
  for (const c of SHIP_CLASSES) used.push(c.name, ...c.desc);
  for (const u of Object.values(UPGRADES)) used.push(u.name, u.desc);
  for (const a of ACHIEVEMENTS) used.push(a.name, a.desc);
  const missing = used.filter((k) => !(k in de));
  expect(missing).toEqual([]);
});

it('dialogue: both languages fill the same slots, stage radio cues exist', () => {
  const ids = (l: 'de' | 'en'): string[] =>
    [ALL_SCRIPTS[l].common, ...ALL_SCRIPTS[l].cls].flatMap((s, i) => Object.entries(s).map(([k, v]) => `${i}:${k}:${v?.length}`)).sort();
  expect(ids('en')).toEqual(ids('de'));
  for (const s of STAGES) {
    for (const ev of s.events) if ('say' in ev) expect(ev.say in ALL_SCRIPTS.de.common || ALL_SCRIPTS.de.cls.some((c) => ev.say in c), ev.say).toBe(true);
  }
});
