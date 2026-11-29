import { expect, it } from 'vitest';
import { World } from '../sim/world';
import { EVERY, GhostTrack, isGhost } from './ghost';

it('replays the best run on the stage clock and only replaces it with a better one', () => {
  const track = new GhostTrack();
  const w = new World(1);
  w.startStage(0);
  track.start(true);
  for (let i = 0; i < EVERY * 4; i++) {
    w.tick++;
    w.player.x = 40 + i;
    w.player.y = 100;
    w.scoring.score = i * 10;
    track.step(w);
  }
  track.offer(500, 2);
  expect(isGhost(JSON.parse(JSON.stringify(track.best)))).toBe(true);
  track.offer(400, 0);
  expect(track.best?.score).toBe(500);

  const w2 = new World(2);
  w2.tick = 1000; // another clock offset: only the time inside the stage counts
  w2.startStage(0);
  track.start(true);
  w2.tick++;
  track.step(w2);
  w2.tick += EVERY;
  expect(track.pose(w2, 1)).toBe(true);
  expect(track.x).toBe(40 + EVERY);
  expect(track.score(w2)).toBe(EVERY * 10);
  w2.tick += EVERY * 20; // the ghost's recording has ended
  expect(track.pose(w2, 1)).toBe(false);
  expect(track.score(w2)).toBe(EVERY * 3 * 10);
});

it('rejects broken stored ghosts', () => {
  expect(isGhost(null)).toBe(false);
  expect(isGhost({ v: 0, score: 1, cls: 1, segs: [] })).toBe(false);
});
