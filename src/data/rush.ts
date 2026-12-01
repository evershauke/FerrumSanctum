import type { StageDef } from '../sim/defs';

/**
 * Boss rush ("Trial of the Wardens"): one short timeline per campaign stage with its mid and end boss.
 * Same stage index as the campaign, so per-stage sounds and effects match. Between the two bosses there is
 * a breather (the mid boss drops its repair cross); after each timeline comes the upgrade choice.
 */
function trial(n: number, mid: [boss: string, bg: string, warn: string], end: [boss: string, bg: string, warn: string, music: string]): StageDef {
  return {
    id: 'rush' + n,
    name: 'rush.s' + n,
    bg: mid[1],
    music: 'none',
    events: [
      { t: 2.5, warning: mid[2] },
      { t: 2.5, music: 'midboss' + n },
      { t: 5, boss: mid[0], blocking: true },
      // The stage clock stood still during the fight: from here on this is the breather.
      { t: 6.5, music: 'none' },
      { t: 7, bg: end[1] },
      { t: 10, warning: end[2] },
      { t: 10, music: end[3] },
      { t: 13, boss: end[0], blocking: true },
      { t: 14, end: true },
    ],
  };
}

export const RUSH: StageDef[] = [
  trial(1, ['freighter', 'forge', 'banner.s1.1'], ['platform', 'refinery', 'warn.s1', 'boss1']),
  trial(2, ['frigate', 'wreckfield', 'banner.s2.2'], ['battlecruiser', 'wreck_core', 'warn.s2', 'boss2']),
  trial(3, ['siege', 'asteroids', 'banner.s3.1'], ['core', 'fortress', 'warn.s3', 'boss3']),
  trial(4, ['warden', 'cathedral_hull', 'banner.s4.1'], ['pontifex', 'cathedral_nave', 'warn.s4', 'boss4']),
];

export const RUSH_BOSSES = RUSH.length * 2;
