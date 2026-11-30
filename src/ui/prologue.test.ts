import { expect, it } from 'vitest';
import { ENEMIES } from '../data/enemies';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import { ENEMY_ART } from '../render/sprites';
import { wrap } from './font';
import { PROLOGUE } from './prologue';

it('has five prologue frames per class whose texts fit the box and whose sprites exist', () => {
  const art = new Set(['ship', 'boom', 'portrait', ...ENEMY_ART.map((a) => a.id)]);
  expect(PROLOGUE).toHaveLength(3);
  PROLOGUE.forEach((frames, c) => {
    expect(frames).toHaveLength(5);
    frames.forEach((f, k) => {
      for (const [what] of f.art) expect(art.has(what), what).toBe(true);
      expect(f.art.length).toBeLessThanOrEqual(4);
      for (const texts of [de, en]) {
        const text = (texts as Record<string, string>)[`prolog.${c}.${k}`];
        expect(text).toBeTruthy();
        expect(wrap(text, 56).length, text).toBeLessThanOrEqual(3);
      }
    });
  });
});

it('fits every boss name plus its role into one line of the radio box', () => {
  for (const texts of [de, en] as Record<string, string>[]) {
    for (const e of Object.values(ENEMIES)) {
      const key = e.boss?.name;
      if (!key) continue;
      const role = texts[key === 'boss.pontifex.name' ? 'role.pontifex' : 'role.boss'];
      expect((texts[key] + ' · ' + role).length, key).toBeLessThanOrEqual(49);
    }
  }
});
