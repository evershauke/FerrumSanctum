import { expect, it, vi } from 'vitest';
import { Ev, EventQueue } from '../core/events';
import { World } from '../sim/world';

vi.mock('pixi.js', () => {
  class Fake {
    visible = true;
    alpha = 1;
    tint = 0;
    x = 0;
    position = { set() {} };
    addChild(): void {}
  }
  return { Container: Fake, Sprite: Fake, Texture: { WHITE: {} } };
});

it('labels a graze only now and then, a few times per run, and not at all when off', async () => {
  const { AGAIN_MS, PER_RUN, ScoreTags, SHOW_MS, Tag } = await import('./score-tags');
  const tags = new ScoreTags();
  const labels = (tags as unknown as { labels: { visible: boolean }[] }).labels;
  const w = new World(1);
  const graze = new EventQueue(4);
  graze.push(Ev.Graze, 0, 0);
  const none = new EventQueue(1);

  tags.update(w, graze, 16);
  expect(labels[Tag.Graze].visible).toBe(false);

  tags.reset(true);
  let shows = 0;
  for (let i = 0; i < PER_RUN + 3; i++) {
    tags.update(w, graze, 16);
    if (labels[Tag.Graze].visible) shows++;
    tags.update(w, none, SHOW_MS);
    expect(labels[Tag.Graze].visible).toBe(false);
    tags.update(w, graze, 16);
    expect(labels[Tag.Graze].visible).toBe(false); // still quiet
    tags.update(w, none, AGAIN_MS);
  }
  expect(shows).toBe(PER_RUN);
});
