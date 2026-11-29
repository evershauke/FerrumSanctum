import { expect, it } from 'vitest';
import { BULLET_CANCEL_EVENT_CAP, EventQueue, Ev } from './events';

it('keeps gameplay events after the bullet-cancel effect budget is full', () => {
  const q = new EventQueue(BULLET_CANCEL_EVENT_CAP + 1);
  for (let i = 0; i < BULLET_CANCEL_EVENT_CAP * 2; i++) q.push(Ev.BulletCancel, i, 0, 1);
  q.push(Ev.Bomb, 0, 0);
  expect(q.count).toBe(BULLET_CANCEL_EVENT_CAP + 1);
  expect(q.type[q.count - 1]).toBe(Ev.Bomb);
  q.clear();
  q.push(Ev.BulletCancel, 0, 0, 1);
  expect(q.count).toBe(1);
});
