import type { StageDef } from '../sim/defs';

// Stage 1 – orbit around a burning foundry world Calyx. Stage clock in seconds (pauses during blocking bosses).
export const STAGE1: StageDef = {
  id: 's1',
  name: 'stage.s1.name',
  bg: 'forge',
  music: 'stage1',
  events: [
    // Background set pieces (render only)
    { t: 27, scenery: 'convoy', y: 0.28 }, { t: 58, scenery: 'cathedral', y: 0.32 }, { t: 112, scenery: 'convoy', y: 0.7 }, { t: 128, scenery: 'cathedral', y: 0.68 },
    { t: 9, scenery: 'foundry', y: 0.66 }, { t: 84, scenery: 'foundry', y: 0.3 },
    // Intro: popcorn only, feel the controls
    { t: 2, spawn: 'mite', n: 6, every: 0.25, path: 'linear', pos: 0.3, speed: 95 },
    { t: 4.5, spawn: 'mite', n: 6, every: 0.25, path: 'linear', pos: 0.7, speed: 95 },
    { t: 7, spawn: 'mite', n: 8, every: 0.2, path: 'sine', pos: 0.5, amp: 40, freq: 0.6, speed: 85 },
    // First chain twins, alone: the chain arms visibly, shooting one end snaps it
    { t: 9.5, spawn: 'shackle', n: 2, every: 0, path: 'linear', pos: [0.36, 0.64], speed: 60 },

    // First shooters
    { t: 13, spawn: 'mite_shooter', n: 8, every: 0.3, path: 'sine', pos: 0.4, amp: 30, freq: 0.5, speed: 80 },
    { t: 16, spawn: 'gunner', path: 'stop', pos: 0.3, stop: 0.78, wait: 3.5 },
    { t: 17.5, spawn: 'gunner', path: 'stop', pos: 0.7, stop: 0.72, wait: 3.5 },
    // Fire drones home in: keep moving
    { t: 20, spawn: 'ember', n: 8, every: 0.15, path: 'chase', pos: 0.15, amp: 35, speed: 105 },
    { t: 21.5, spawn: 'ember', n: 8, every: 0.15, path: 'chase', pos: 0.85, amp: 35, speed: 105 },
    { t: 24, spawn: 'censer', path: 'stop', pos: 0.5, stop: 0.75, wait: 4.5 },
    { t: 26, spawn: 'mite_shooter', n: 6, every: 0.3, path: 'arc', pos: 0.9, amp: -50, speed: 95 },
    { t: 30, spawn: 'gunner', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.3, stop: 0.8, wait: 3 },
    { t: 31, spawn: 'shackle', n: 2, every: 0, path: 'sine', pos: [0.32, 0.62], amp: 30, freq: 0.25, speed: 65 },

    // Choristers introduced alone, then combined
    { t: 35, spawn: 'chorister', path: 'stop', pos: 0.25, stop: 0.82, wait: 4 },
    { t: 37, spawn: 'chorister', path: 'stop', pos: 0.75, stop: 0.82, wait: 4 },
    // First smelter: crawls across, bursts into embers
    { t: 41, spawn: 'smelter', path: 'linear', pos: 0.5, speed: 40 },
    { t: 43, spawn: 'mite', n: 8, every: 0.2, path: 'arc', pos: 0.1, amp: 40, speed: 110 },
    { t: 45, spawn: 'censer', n: 2, every: 0.6, path: 'stop', pos: [0.3, 0.7], stop: 0.7, wait: 4 },
    { t: 49, spawn: 'mite_shooter', n: 6, every: 0.35, path: 'linear', from: 'top', pos: 0.4, speed: 75 },
    { t: 49.5, spawn: 'mite_shooter', n: 6, every: 0.35, path: 'linear', from: 'bottom', pos: 0.6, speed: 75 },

    // First reliquary alone (challenge)
    { t: 54, spawn: 'reliquary', path: 'stop', pos: 0.5, stop: 0.76, wait: 8 },
    { t: 58, spawn: 'mite', n: 6, every: 0.3, path: 'chase', pos: 0.15, amp: 25, speed: 90 },
    { t: 60, spawn: 'mite', n: 6, every: 0.3, path: 'chase', pos: 0.85, amp: 25, speed: 90 },

    // Mid-boss (timeline waits)
    { t: 66, banner: 'banner.s1.1' },
    { t: 66, music: 'midboss' },
    { t: 69, boss: 'freighter', blocking: true },

    // Breather + landmark: the burning refinery
    { t: 71, bg: 'refinery' },
    { t: 71.5, banner: 'banner.s1.2' },
    { t: 71.5, music: 'stage1' },
    // Stage moment: the tipping foundry (the stage clock waits)
    { t: 73.5, moment: 'foundry' },
    { t: 74, spawn: 'mite', n: 8, every: 0.25, path: 'arc', pos: 0.1, amp: 35, speed: 90 },
    { t: 76, spawn: 'shackle', n: 4, every: 0, path: 'linear', pos: [0.58, 0.86, 0.14, 0.42], speed: 55 },

    // Escalation
    { t: 80, spawn: 'gunner', n: 4, every: 0.4, path: 'stop', pos: 0.15, step: 0.23, stop: 0.85, wait: 2.5 },
    { t: 82, spawn: 'mite_shooter', n: 10, every: 0.22, path: 'sine', pos: 0.5, amp: 70, freq: 0.35, speed: 95 },
    { t: 86, spawn: 'chorister', n: 2, every: 0.3, path: 'stop', pos: [0.2, 0.8], stop: 0.8, wait: 4 },
    { t: 87, spawn: 'censer', path: 'stop', pos: 0.5, stop: 0.65, wait: 4 },
    // Smelting convoy
    { t: 90, banner: 'banner.s1.3' },
    { t: 91, spawn: 'smelter', n: 2, every: 1.5, path: 'linear', pos: [0.28, 0.72], speed: 42 },
    { t: 93, spawn: 'ember', n: 10, every: 0.15, path: 'chase', from: 'left', pos: 0.5, amp: 30, speed: 110 },
    { t: 96, spawn: 'reliquary', path: 'stop', pos: 0.3, stop: 0.8, wait: 7 },
    { t: 98, spawn: 'gunner', n: 3, every: 0.5, path: 'stop', from: 'top', pos: 0.55, step: 0.12, stop: 0.2, wait: 3 },
    { t: 104, spawn: 'mite_shooter', n: 12, every: 0.2, path: 'sine', pos: 0.3, amp: 25, freq: 0.7, speed: 115 },
    { t: 104.5, spawn: 'shackle', n: 2, every: 0, path: 'sine', pos: [0.58, 0.86], amp: 20, freq: 0.4, speed: 70 },
    { t: 109, spawn: 'censer', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.3, stop: 0.78, wait: 4 },
    { t: 110, spawn: 'chorister', path: 'stop', pos: 0.5, stop: 0.9, wait: 5 },
    { t: 116, spawn: 'reliquary', n: 2, every: 1, path: 'stop', pos: [0.25, 0.75], stop: 0.78, wait: 7 },
    { t: 118, spawn: 'mite', n: 10, every: 0.25, path: 'chase', pos: 0.5, amp: 30, speed: 100 },
    { t: 124, spawn: 'gunner', n: 4, every: 0.35, path: 'arc', pos: 0.1, amp: 30, speed: 70 },
    { t: 125, spawn: 'gunner', n: 4, every: 0.35, path: 'arc', pos: 0.9, amp: -30, speed: 70 },
    { t: 128, spawn: 'ember', n: 12, every: 0.14, path: 'chase', from: 'top', pos: 0.65, amp: 40, speed: 95 },
    { t: 129, spawn: 'ember', n: 12, every: 0.14, path: 'chase', from: 'bottom', pos: 0.45, amp: 40, speed: 95 },

    // Radio lines in quiet phases (the UI sorts them by time, the sim ignores them)
    { t: 31, say: 's1.radio1' },
    { t: 99, say: 's1.radio2' },
    // Calm before the storm, then the warning
    { t: 136, music: 'none' },
    { t: 139, warning: 'warn.s1' },
    { t: 139, music: 'boss1' },
    { t: 143, boss: 'platform', blocking: true },
    { t: 144, end: true },
  ],
};
