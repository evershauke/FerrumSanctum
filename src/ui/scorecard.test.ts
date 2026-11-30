import { afterEach, expect, it } from 'vitest';
import { setLang } from '../i18n';
import { dayOf } from './daily';
import { scoreText, type Card } from './scorecard';

const base: Card = { cls: 1, stage: 3, stages: 4, bosses: 5, bossTotal: 8, score: 2431900, maxMult: 4.2, grazes: 312, vows: 1, loop: 1, won: false, continues: 0, rush: false, day: null };
afterEach(() => setLang('de'));

it('writes the card in the chosen language', () => {
  setLang('en');
  expect(scoreText(base)).toBe('FERRUM SANCTUM · Zealot\nStage 3 ▰▰▰▱ · Boss 5/8\n2,431,900 pts · ×4.2 max · 312 grazes\nVows: no bomb\nevershauke.github.io/FerrumSanctum');
  setLang('de');
  expect(scoreText(base)).toContain('2.431.900 Pkt · ×4,2 max');
});

it('adds date and number for the daily rite and flags continues', () => {
  setLang('en');
  const card = scoreText({ ...base, vows: 0, continues: 2, day: dayOf(Date.UTC(2026, 10, 30)) });
  expect(card).toContain('#2 · 2026-11-30');
  expect(card).not.toContain('Vows');
  expect(card.split('\n')).toHaveLength(6);
});
