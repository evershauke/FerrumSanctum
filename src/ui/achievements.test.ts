import { expect, it } from 'vitest';
import { Ev } from '../core/events';
import { Bot } from '../sim/bot';
import { World } from '../sim/world';
import { AchievementTracker } from './achievements';

it('unlocks achievements from a bot run and the death-bomb window', () => {
  const w = new World(7);
  const held = new Uint8Array(7);
  const pressed = new Uint8Array(7);
  const bot = new Bot(8);
  const t = new AchievementTracker(new Set());
  w.startStage(0);
  for (let i = 0; i < 120 * 20; i++) {
    bot.update(w, held, pressed);
    w.step({ held, pressed });
    t.update(w, w.events);
    w.events.clear();
  }
  expect(t.got.has('blood')).toBe(true);
  expect(t.got.has('deathbomb')).toBe(false);
  w.events.push(Ev.PlayerHit, 0, 0);
  w.events.push(Ev.Bomb, 0, 0);
  t.update(w, w.events);
  expect(t.got.has('deathbomb')).toBe(true);
  expect(t.fresh).toContain('blood');
});
