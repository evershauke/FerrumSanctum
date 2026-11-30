import { expect, it } from 'vitest';
import { ALL_SCRIPTS, dialogue } from '../data/dialogue';
import { wrap } from '../ui/font';
import { ENEMIES } from '../data/enemies';
import { RUSH } from '../data/rush';
import { SHIP_CLASSES } from '../data/ships';
import { STAGES } from '../data/stages';
import { PACKAGES, UPGRADES } from '../data/upgrades';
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
  for (const s of [...STAGES, ...RUSH]) {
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
  for (const u of UPGRADES) used.push(u.desc, u.desc2 ?? u.desc);
  for (const k of PACKAGES) used.push(k.name);
  for (const a of ACHIEVEMENTS) used.push(a.name, a.desc);
  const missing = used.filter((k) => !(k in de));
  expect(missing).toEqual([]);
});

it('dialogue: both languages fill the same slots, stage radio cues exist', () => {
  const ids = (l: 'de' | 'en'): string[] =>
    [ALL_SCRIPTS[l].common, ...ALL_SCRIPTS[l].cls].flatMap((s, i) => Object.entries(s).map(([k, v]) => `${i}:${k}:${v?.length}`)).sort();
  expect(ids('en')).toEqual(ids('de'));
  for (const s of STAGES) {
    for (const ev of s.events) if ('say' in ev) SHIP_CLASSES.forEach((_, c) => expect(dialogue('de', c, ev.say), ev.say).toBeDefined());
  }
});

it('dialogue: every class hears something in every slot, and every line fits the box', () => {
  const slots = ['start', 'radio1', 'radio2', 'mid.pre', 'mid.post', 'end.pre', 'end.post'];
  for (const l of ['de', 'en'] as const) {
    SHIP_CLASSES.forEach((_, c) => {
      STAGES.forEach((_s, n) => slots.forEach((slot) => expect(dialogue(l, c, `s${n + 1}.${slot}`), `${l} ${c} s${n + 1}.${slot}`).toBeDefined()));
    });
    // 48 characters and 3 rows: the box in ui/dialogue.ts drops anything beyond that.
    for (const script of [ALL_SCRIPTS[l].common, ...ALL_SCRIPTS[l].cls]) {
      for (const line of Object.values(script).flatMap((v) => v ?? [])) expect(wrap(line.text, 48).length, line.text).toBeLessThanOrEqual(3);
    }
  }
});
