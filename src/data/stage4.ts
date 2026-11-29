import type { StageDef } from '../sim/defs';

// Stage 4 – inside the cathedral ship. Feels like one long boss battle: short gauntlets between guardians.
export const STAGE4: StageDef = {
  id: 's4',
  name: 'stage.s4.name',
  bg: 'cathedral_hull',
  music: 'stage4',
  events: [
    // Background set pieces (render only)
    { t: 8, scenery: 'pillar' }, { t: 22, scenery: 'pillar' }, { t: 36, scenery: 'pillar' }, { t: 50, scenery: 'pillar' }, { t: 78, scenery: 'pillar' }, { t: 92, scenery: 'pillar' }, { t: 106, scenery: 'pillar' }, { t: 120, scenery: 'pillar' },
    { t: 15, scenery: 'organ', y: 0.66 }, { t: 57, scenery: 'organ', y: 0.66 }, { t: 85, scenery: 'organ', y: 0.66 }, { t: 113, scenery: 'organ', y: 0.66 },
    { t: 29, scenery: 'rosewin', y: 0.38 }, { t: 96, scenery: 'rosewin', y: 0.42 },
    // Intro: seraphs flutter in without firing
    { t: 2, spawn: 'seraph', n: 8, every: 0.2, path: 'sine', pos: 0.3, amp: 40, freq: 0.6, speed: 115, emitters: [] },
    { t: 4.5, spawn: 'seraph', n: 8, every: 0.2, path: 'sine', pos: 0.7, amp: 40, freq: 0.6, speed: 115, emitters: [] },
    { t: 7, spawn: 'seraph', n: 8, every: 0.2, path: 'linear', from: 'top', pos: 0.3, step: 0.05, speed: 100, emitters: [] },
    { t: 7.5, spawn: 'seraph', n: 8, every: 0.2, path: 'linear', from: 'bottom', pos: 0.7, step: -0.05, speed: 100, emitters: [] },

    // Gargoyles alone
    { t: 12, spawn: 'gargoyle', n: 2, every: 0.6, path: 'stop', pos: [0.3, 0.7], stop: 0.8, wait: 5 },
    { t: 16, spawn: 'cherub', n: 3, every: 1.1, path: 'ram', pos: [0.3, 0.7, 0.5], stop: 0.82, speed: 130 },
    { t: 20, spawn: 'gargoyle', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.3, stop: 0.82, wait: 4 },
    // Penitents: burning skulls that hunt the player
    { t: 24, spawn: 'penitent', n: 10, every: 0.25, path: 'chase', pos: 0.5, amp: 45, speed: 120 },

    // First templar alone
    { t: 30, spawn: 'templar', path: 'stop', pos: 0.5, stop: 0.76, wait: 10 },
    { t: 34, spawn: 'mite', n: 10, every: 0.2, path: 'arc', pos: 0.1, amp: 45, speed: 100 },
    { t: 36, spawn: 'mite', n: 10, every: 0.2, path: 'arc', pos: 0.9, amp: -45, speed: 100 },
    { t: 42, spawn: 'seraph', n: 12, every: 0.18, path: 'sine', pos: 0.3, amp: 30, freq: 0.9, speed: 120 },
    { t: 42.5, spawn: 'cherub', n: 4, every: 0.6, path: 'ram', pos: [0.8, 0.65, 0.88, 0.72], stop: 0.86, speed: 140 },
    // First bell descends
    { t: 46, spawn: 'bell', path: 'stop', from: 'top', pos: 0.72, stop: 0.3, wait: 6, leave: 'up' },
    { t: 50, spawn: 'lancer', n: 2, every: 0.5, path: 'stop', from: 'top', pos: [0.4, 0.6], stop: 0.2, wait: 4 },
    { t: 54, spawn: 'cherub', n: 3, every: 0.5, path: 'ram', from: 'top', pos: [0.6, 0.72, 0.84], stop: 0.16, speed: 130 },
    { t: 54.5, spawn: 'cherub', n: 3, every: 0.5, path: 'ram', from: 'bottom', pos: [0.6, 0.72, 0.84], stop: 0.84, speed: 130 },

    // Mid-boss: the Excubitor (3 phases)
    { t: 60, banner: 'banner.s4.1' },
    { t: 60, music: 'midboss' },
    { t: 63, boss: 'warden', blocking: true },

    // Breather + landmark: the nave
    { t: 65, bg: 'cathedral_nave' },
    { t: 65.5, banner: 'banner.s4.2' },
    { t: 65.5, music: 'stage4' },
    { t: 68, spawn: 'seraph', n: 10, every: 0.2, path: 'arc', pos: 0.1, amp: 40, speed: 100, emitters: [] },
    { t: 70, spawn: 'seraph', n: 10, every: 0.2, path: 'arc', pos: 0.9, amp: -40, speed: 100, emitters: [] },

    // Escalation: gauntlet of guardians
    { t: 74, spawn: 'gargoyle', n: 4, every: 0.4, path: 'stop', pos: 0.15, step: 0.23, stop: 0.85, wait: 3 },
    { t: 76, banner: 'banner.s4.3' },
    { t: 77, spawn: 'bell', path: 'stop', from: 'top', pos: 0.7, stop: 0.32, wait: 7, leave: 'up' },
    { t: 79, spawn: 'penitent', n: 8, every: 0.3, path: 'chase', from: 'bottom', pos: 0.3, amp: 40, speed: 100 },
    { t: 80, spawn: 'templar', path: 'stop', pos: 0.3, stop: 0.78, wait: 9 },
    { t: 82, spawn: 'gargoyle', n: 2, every: 0.5, path: 'stop', pos: [0.7, 0.85], stop: 0.86, wait: 5 },
    { t: 87, spawn: 'cherub', n: 5, every: 0.45, path: 'ram', pos: [0.15, 0.85, 0.3, 0.7, 0.5], stop: 0.88, speed: 160 },
    { t: 88, spawn: 'gargoyle', path: 'stop', pos: 0.5, stop: 0.82, wait: 5 },
    { t: 92, spawn: 'lancer', n: 3, every: 0.4, path: 'stop', from: 'top', pos: 0.5, step: 0.12, stop: 0.2, wait: 3.5 },
    { t: 95, spawn: 'templar', n: 2, every: 1, path: 'stop', pos: [0.25, 0.75], stop: 0.8, wait: 9 },
    { t: 98, spawn: 'mite_shooter', n: 12, every: 0.18, path: 'sine', pos: 0.5, amp: 80, freq: 0.35, speed: 110 },
    { t: 102, spawn: 'gargoyle', n: 5, every: 0.35, path: 'arc', pos: 0.1, amp: 30, speed: 80 },
    { t: 103, spawn: 'gargoyle', n: 5, every: 0.35, path: 'arc', pos: 0.9, amp: -30, speed: 80 },
    { t: 108, spawn: 'bulwark', path: 'stop', pos: 0.5, stop: 0.74, wait: 8 },
    { t: 110, spawn: 'seraph', n: 14, every: 0.15, path: 'sine', pos: 0.3, amp: 40, freq: 0.8, speed: 125 },
    { t: 110.5, spawn: 'cherub', n: 5, every: 0.5, path: 'ram', pos: [0.75, 0.6, 0.85, 0.68, 0.8], stop: 0.84, speed: 150 },
    { t: 115, spawn: 'templar', path: 'stop', pos: 0.5, stop: 0.72, wait: 8 },
    { t: 116, spawn: 'gargoyle', n: 3, every: 0.4, path: 'stop', from: 'bottom', pos: 0.3, step: 0.2, stop: 0.8, wait: 4 },
    { t: 119, spawn: 'bell', path: 'stop', from: 'bottom', pos: 0.75, stop: 0.68, wait: 6, leave: 'down' },
    { t: 121, spawn: 'penitent', n: 10, every: 0.22, path: 'chase', from: 'top', pos: 0.4, amp: 45, speed: 110 },
    { t: 124, spawn: 'lancer', n: 2, every: 0.5, path: 'stop', pos: [0.2, 0.8], stop: 0.86, wait: 4 },
    { t: 128, spawn: 'seraph', n: 10, every: 0.12, path: 'sine', pos: 0.5, amp: 85, freq: 0.3, speed: 120 },
    { t: 129.5, spawn: 'cherub', n: 6, every: 0.35, path: 'ram', pos: [0.12, 0.88, 0.3, 0.7, 0.45, 0.58], stop: 0.86, speed: 150 },

    // Radio lines in quiet phases (the UI sorts them by time, the sim ignores them)
    { t: 16, say: 's4.radio1' },
    { t: 98, say: 's4.radio2' },
    { t: 128.5, say: 's4.choir1' },
    // Calm before the storm, then the warning
    { t: 136, music: 'none' },
    // Stage moment: the Vigil opens its eyes before the Pontifex (the stage clock waits)
    { t: 137.5, moment: 'vigil' },
    { t: 139, warning: 'warn.s4' },
    { t: 139, music: 'boss4' },
    { t: 143, boss: 'pontifex', blocking: true },
    { t: 144, end: true },
  ],
};
