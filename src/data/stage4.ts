import type { StageDef } from '../sim/defs';

// Stage 4 – inside the cathedral ship. Feels like one long boss battle: short gauntlets between guardians.
export const STAGE4: StageDef = {
  id: 's4',
  name: 'stage.s4.name',
  bg: 'cathedral_hull',
  music: 'stage4',
  events: [
    // Background set pieces (render only)
    { t: 6, scenery: 'pillar' }, { t: 17, scenery: 'pillar' }, { t: 28, scenery: 'pillar' }, { t: 38, scenery: 'pillar' }, { t: 52, scenery: 'pillar' }, { t: 62, scenery: 'pillar' }, { t: 72, scenery: 'pillar' }, { t: 80, scenery: 'pillar' },
    { t: 12, scenery: 'organ', y: 0.66 }, { t: 34, scenery: 'organ', y: 0.66 }, { t: 56, scenery: 'organ', y: 0.66 }, { t: 75, scenery: 'organ', y: 0.66 },
    { t: 22, scenery: 'rosewin', y: 0.38 }, { t: 66, scenery: 'rosewin', y: 0.42 },
    // Intro: seraphs flutter in without firing
    { t: 2, spawn: 'seraph', n: 8, every: 0.2, path: 'sine', pos: 0.3, amp: 40, freq: 0.6, speed: 115, emitters: [] },
    { t: 4, spawn: 'seraph', n: 8, every: 0.2, path: 'sine', pos: 0.7, amp: 40, freq: 0.6, speed: 115, emitters: [] },
    { t: 6, spawn: 'seraph', n: 8, every: 0.2, path: 'linear', from: 'top', pos: 0.3, step: 0.05, speed: 100, emitters: [] },
    { t: 6.5, spawn: 'seraph', n: 8, every: 0.2, path: 'linear', from: 'bottom', pos: 0.7, step: -0.05, speed: 100, emitters: [] },

    // Gargoyles alone
    { t: 9.5, spawn: 'gargoyle', n: 2, every: 0.6, path: 'stop', pos: [0.3, 0.7], stop: 0.8, wait: 5 },
    { t: 13, spawn: 'cherub', n: 3, every: 1.1, path: 'ram', pos: [0.3, 0.7, 0.5], stop: 0.82, speed: 130 },
    { t: 16.5, spawn: 'gargoyle', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.3, stop: 0.82, wait: 4 },
    // Penitents: burning skulls that hunt the player
    { t: 19.5, spawn: 'penitent', n: 10, every: 0.25, path: 'chase', pos: 0.5, amp: 45, speed: 120 },

    // First templar alone
    { t: 23, spawn: 'templar', path: 'stop', pos: 0.5, stop: 0.76, wait: 10 },
    { t: 26, spawn: 'mite', n: 10, every: 0.2, path: 'arc', pos: 0.1, amp: 45, speed: 100 },
    { t: 27.5, spawn: 'mite', n: 10, every: 0.2, path: 'arc', pos: 0.9, amp: -45, speed: 100 },
    // First bell descends
    { t: 30, spawn: 'bell', path: 'stop', from: 'top', pos: 0.72, stop: 0.3, wait: 6, leave: 'up' },
    // First acolyte curtain: the light chain spans the screen, the gap is at the bottom (or shoot one bearer)
    { t: 32, spawn: 'acolyte', n: 2, every: 0, path: 'linear', pos: [0.05, 0.72], speed: 34 },
    { t: 35, spawn: 'cherub', n: 3, every: 0.5, path: 'ram', from: 'top', pos: [0.6, 0.72, 0.84], stop: 0.16, speed: 130 },
    { t: 35.5, spawn: 'cherub', n: 3, every: 0.5, path: 'ram', from: 'bottom', pos: [0.6, 0.72, 0.84], stop: 0.84, speed: 130 },

    // Mid-boss: the Excubitor
    { t: 38, banner: 'banner.s4.1' },
    { t: 38, music: 'midboss4' },
    { t: 41, boss: 'warden', blocking: true },

    // Breather + landmark: the nave
    { t: 43, bg: 'cathedral_nave' },
    { t: 43.5, banner: 'banner.s4.2' },
    { t: 43.5, music: 'stage4' },
    { t: 45, spawn: 'seraph', n: 10, every: 0.2, path: 'arc', pos: 0.1, amp: 40, speed: 100, emitters: [] },
    { t: 46.5, spawn: 'seraph', n: 10, every: 0.2, path: 'arc', pos: 0.9, amp: -40, speed: 100, emitters: [] },

    // Escalation: gauntlet of guardians
    { t: 50, spawn: 'gargoyle', n: 4, every: 0.4, path: 'stop', pos: 0.15, step: 0.23, stop: 0.85, wait: 3 },
    { t: 52, banner: 'banner.s4.3' },
    { t: 53, spawn: 'bell', path: 'stop', from: 'top', pos: 0.7, stop: 0.32, wait: 7, leave: 'up' },
    { t: 54.5, spawn: 'penitent', n: 8, every: 0.3, path: 'chase', from: 'bottom', pos: 0.3, amp: 40, speed: 100 },
    { t: 56, spawn: 'templar', path: 'stop', pos: 0.3, stop: 0.78, wait: 9 },
    { t: 57.5, spawn: 'gargoyle', n: 2, every: 0.5, path: 'stop', pos: [0.7, 0.85], stop: 0.86, wait: 5 },
    { t: 60, spawn: 'cherub', n: 5, every: 0.45, path: 'ram', pos: [0.15, 0.85, 0.3, 0.7, 0.5], stop: 0.88, speed: 160 },
    // Two acolyte curtains with gaps at opposite ends: zigzag through
    { t: 62, spawn: 'acolyte', n: 2, every: 0, path: 'linear', pos: [0.05, 0.72], speed: 36 },
    { t: 64, spawn: 'templar', n: 2, every: 1, path: 'stop', pos: [0.25, 0.75], stop: 0.8, wait: 9 },
    { t: 66, spawn: 'acolyte', n: 2, every: 0, path: 'linear', pos: [0.28, 0.95], speed: 36 },
    { t: 68.5, spawn: 'gargoyle', n: 5, every: 0.35, path: 'arc', pos: 0.1, amp: 30, speed: 80 },
    { t: 69.5, spawn: 'gargoyle', n: 5, every: 0.35, path: 'arc', pos: 0.9, amp: -30, speed: 80 },
    { t: 72, spawn: 'bulwark', path: 'stop', pos: 0.5, stop: 0.74, wait: 8 },
    { t: 73.5, spawn: 'seraph', n: 14, every: 0.15, path: 'sine', pos: 0.3, amp: 40, freq: 0.8, speed: 125 },
    { t: 74, spawn: 'cherub', n: 5, every: 0.5, path: 'ram', pos: [0.75, 0.6, 0.85, 0.68, 0.8], stop: 0.84, speed: 150 },
    { t: 76, spawn: 'bell', path: 'stop', from: 'bottom', pos: 0.75, stop: 0.68, wait: 6, leave: 'down' },
    { t: 77, spawn: 'penitent', n: 10, every: 0.22, path: 'chase', from: 'top', pos: 0.4, amp: 45, speed: 110 },
    { t: 79, spawn: 'seraph', n: 10, every: 0.12, path: 'sine', pos: 0.5, amp: 85, freq: 0.3, speed: 120 },
    { t: 80, spawn: 'cherub', n: 6, every: 0.35, path: 'ram', pos: [0.12, 0.88, 0.3, 0.7, 0.45, 0.58], stop: 0.86, speed: 150 },

    // Radio lines in quiet phases (the UI sorts them by time, the sim ignores them)
    { t: 13, say: 's4.radio1' },
    { t: 66, say: 's4.radio2' },
    { t: 79.5, say: 's4.choir1' },
    // Calm before the storm, then the warning
    { t: 84, music: 'none' },
    // Stage moment: the Vigil opens its eyes before the Pontifex (the stage clock waits)
    { t: 85.5, moment: 'vigil' },
    { t: 87, warning: 'warn.s4' },
    { t: 87, music: 'boss4' },
    { t: 91, boss: 'pontifex', blocking: true },
    { t: 92, end: true },
  ],
};
