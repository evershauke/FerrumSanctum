import type { StageDef } from '../sim/defs';

// Stage 4 – inside the cathedral ship. Feels like one long boss battle: short gauntlets between guardians.
export const STAGE4: StageDef = {
  id: 's4',
  name: 'IV · Kathedralenschiff Sanctum Ferri',
  bg: 'cathedral_hull',
  music: 'stage4',
  events: [
    // Background set pieces (render only)
    { t: 8, scenery: 'pillar' }, { t: 22, scenery: 'pillar' }, { t: 36, scenery: 'pillar' }, { t: 50, scenery: 'pillar' }, { t: 78, scenery: 'pillar' }, { t: 92, scenery: 'pillar' }, { t: 106, scenery: 'pillar' }, { t: 120, scenery: 'pillar' },
    // Intro: seraphs flutter in without firing
    { t: 2, spawn: 'seraph', n: 8, every: 0.2, path: 'sine', pos: 0.3, amp: 40, freq: 0.6, speed: 115, emitters: [] },
    { t: 4.5, spawn: 'seraph', n: 8, every: 0.2, path: 'sine', pos: 0.7, amp: 40, freq: 0.6, speed: 115, emitters: [] },
    { t: 7, spawn: 'seraph', n: 8, every: 0.2, path: 'linear', from: 'top', pos: 0.3, step: 0.05, speed: 100, emitters: [] },
    { t: 7.5, spawn: 'seraph', n: 8, every: 0.2, path: 'linear', from: 'bottom', pos: 0.7, step: -0.05, speed: 100, emitters: [] },

    // Gargoyles alone
    { t: 12, spawn: 'gargoyle', n: 2, every: 0.6, path: 'stop', pos: [0.3, 0.7], stop: 0.8, wait: 5 },
    { t: 16, spawn: 'seraph', n: 8, every: 0.25, path: 'sine', pos: 0.5, amp: 60, freq: 0.5, speed: 110 },
    { t: 20, spawn: 'gargoyle', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.3, stop: 0.82, wait: 4 },
    { t: 24, spawn: 'seraph', n: 10, every: 0.2, path: 'chase', pos: 0.5, amp: 30, speed: 105 },

    // First templar alone
    { t: 30, spawn: 'templar', path: 'stop', pos: 0.5, stop: 0.76, wait: 10 },
    { t: 34, spawn: 'mite', n: 10, every: 0.2, path: 'arc', pos: 0.1, amp: 45, speed: 100 },
    { t: 36, spawn: 'mite', n: 10, every: 0.2, path: 'arc', pos: 0.9, amp: -45, speed: 100 },
    { t: 42, spawn: 'seraph', n: 12, every: 0.18, path: 'sine', pos: 0.3, amp: 30, freq: 0.9, speed: 120 },
    { t: 42.5, spawn: 'seraph', n: 12, every: 0.18, path: 'sine', pos: 0.7, amp: 30, freq: 0.9, speed: 120 },
    { t: 46, spawn: 'gargoyle', n: 4, every: 0.4, path: 'stop', pos: 0.15, step: 0.23, stop: 0.84, wait: 3 },
    { t: 50, spawn: 'lancer', n: 2, every: 0.5, path: 'stop', from: 'top', pos: [0.4, 0.6], stop: 0.2, wait: 4 },
    { t: 54, spawn: 'seraph', n: 10, every: 0.2, path: 'linear', from: 'top', pos: 0.5, speed: 110 },
    { t: 54.5, spawn: 'seraph', n: 10, every: 0.2, path: 'linear', from: 'bottom', pos: 0.5, speed: 110 },

    // Mid-boss: the warden (3 phases)
    { t: 60, banner: 'Der Wächter erhebt sich' },
    { t: 63, boss: 'warden', blocking: true },

    // Breather + landmark: the nave
    { t: 65, bg: 'cathedral_nave' },
    { t: 65.5, banner: 'Im Langhaus' },
    { t: 68, spawn: 'seraph', n: 10, every: 0.2, path: 'arc', pos: 0.1, amp: 40, speed: 100, emitters: [] },
    { t: 70, spawn: 'seraph', n: 10, every: 0.2, path: 'arc', pos: 0.9, amp: -40, speed: 100, emitters: [] },

    // Escalation: gauntlet of guardians
    { t: 74, spawn: 'gargoyle', n: 4, every: 0.4, path: 'stop', pos: 0.15, step: 0.23, stop: 0.85, wait: 3 },
    { t: 76, spawn: 'seraph', n: 12, every: 0.2, path: 'sine', pos: 0.5, amp: 75, freq: 0.4, speed: 110 },
    { t: 80, spawn: 'templar', path: 'stop', pos: 0.3, stop: 0.78, wait: 9 },
    { t: 82, spawn: 'gargoyle', n: 2, every: 0.5, path: 'stop', pos: [0.7, 0.85], stop: 0.86, wait: 5 },
    { t: 87, spawn: 'seraph', n: 12, every: 0.15, path: 'linear', from: 'left', pos: 0.2, speed: 130 },
    { t: 88, spawn: 'seraph', n: 12, every: 0.15, path: 'linear', from: 'left', pos: 0.8, speed: 130 },
    { t: 92, spawn: 'lancer', n: 3, every: 0.4, path: 'stop', from: 'top', pos: 0.5, step: 0.12, stop: 0.2, wait: 3.5 },
    { t: 95, spawn: 'templar', n: 2, every: 1, path: 'stop', pos: [0.25, 0.75], stop: 0.8, wait: 9 },
    { t: 98, spawn: 'mite_shooter', n: 12, every: 0.18, path: 'sine', pos: 0.5, amp: 80, freq: 0.35, speed: 110 },
    { t: 102, spawn: 'gargoyle', n: 5, every: 0.35, path: 'arc', pos: 0.1, amp: 30, speed: 80 },
    { t: 103, spawn: 'gargoyle', n: 5, every: 0.35, path: 'arc', pos: 0.9, amp: -30, speed: 80 },
    { t: 108, spawn: 'bulwark', path: 'stop', pos: 0.5, stop: 0.74, wait: 8 },
    { t: 110, spawn: 'seraph', n: 14, every: 0.15, path: 'sine', pos: 0.3, amp: 40, freq: 0.8, speed: 125 },
    { t: 110.5, spawn: 'seraph', n: 14, every: 0.15, path: 'sine', pos: 0.7, amp: 40, freq: 0.8, speed: 125 },
    { t: 115, spawn: 'templar', path: 'stop', pos: 0.5, stop: 0.72, wait: 8 },
    { t: 116, spawn: 'gargoyle', n: 3, every: 0.4, path: 'stop', from: 'bottom', pos: 0.3, step: 0.2, stop: 0.8, wait: 4 },
    { t: 121, spawn: 'seraph', n: 14, every: 0.15, path: 'chase', pos: 0.5, amp: 35, speed: 110 },
    { t: 124, spawn: 'lancer', n: 2, every: 0.5, path: 'stop', pos: [0.2, 0.8], stop: 0.86, wait: 4 },
    { t: 128, spawn: 'seraph', n: 16, every: 0.12, path: 'sine', pos: 0.5, amp: 85, freq: 0.3, speed: 120 },

    // Calm before the storm, then the warning
    { t: 136, music: 'none' },
    { t: 139, warning: 'WARNUNG · Der Archon tritt vor den Altar' },
    { t: 139, music: 'boss4' },
    { t: 143, boss: 'archon', blocking: true },
    { t: 144, end: true },
  ],
};
