import type { StageDef } from '../sim/defs';

// Stage 1 – orbit around a burning foundry world Calyx. Stage clock in seconds (pauses during blocking bosses).
export const STAGE1: StageDef = {
  id: 's1',
  name: 'stage.s1.name',
  bg: 'forge',
  music: 'stage1',
  events: [
    // Background set pieces (render only)
    { t: 18, scenery: 'convoy', y: 0.28 }, { t: 33, scenery: 'cathedral', y: 0.32 }, { t: 63, scenery: 'convoy', y: 0.7 }, { t: 75, scenery: 'cathedral', y: 0.68 },
    { t: 9, scenery: 'foundry', y: 0.66 }, { t: 52, scenery: 'foundry', y: 0.3 },
    // Intro: popcorn only, feel the controls
    { t: 1.2, spawn: 'mite', n: 6, every: 0.25, path: 'linear', pos: 0.5, speed: 95 },
    { t: 4.5, spawn: 'mite', n: 6, every: 0.25, path: 'linear', pos: 0.7, speed: 95 },
    { t: 7, spawn: 'mite', n: 8, every: 0.2, path: 'sine', pos: 0.5, amp: 40, freq: 0.6, speed: 85 },
    // First chain twins, alone: the chain arms visibly, shooting one end snaps it
    { t: 9.5, spawn: 'shackle', n: 2, every: 0, path: 'linear', pos: [0.36, 0.64], speed: 60 },

    // First shooters
    { t: 12, spawn: 'mite_shooter', n: 8, every: 0.3, path: 'sine', pos: 0.4, amp: 30, freq: 0.5, speed: 80 },
    { t: 14, spawn: 'gunner', path: 'stop', pos: 0.3, stop: 0.78, wait: 3.5 },
    { t: 15.5, spawn: 'gunner', path: 'stop', pos: 0.7, stop: 0.72, wait: 3.5 },
    // Fire drones home in: keep moving
    { t: 18, spawn: 'ember', n: 8, every: 0.15, path: 'chase', pos: 0.15, amp: 35, speed: 105 },
    { t: 19, spawn: 'ember', n: 8, every: 0.15, path: 'chase', pos: 0.85, amp: 35, speed: 105 },
    { t: 21, spawn: 'censer', path: 'stop', pos: 0.5, stop: 0.75, wait: 4.5 },
    { t: 24, spawn: 'gunner', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.3, stop: 0.8, wait: 3 },
    { t: 24.5, spawn: 'shackle', n: 2, every: 0, path: 'sine', pos: [0.32, 0.62], amp: 30, freq: 0.25, speed: 65 },

    // Choristers introduced alone
    { t: 27, spawn: 'chorister', path: 'stop', pos: 0.25, stop: 0.82, wait: 4 },
    { t: 28.5, spawn: 'chorister', path: 'stop', pos: 0.75, stop: 0.82, wait: 4 },
    // First smelter: crawls across, bursts into embers
    { t: 31, spawn: 'smelter', path: 'linear', pos: 0.5, speed: 40 },
    { t: 33, spawn: 'mite_shooter', n: 6, every: 0.35, path: 'linear', from: 'top', pos: 0.4, speed: 75 },
    { t: 33.5, spawn: 'mite_shooter', n: 6, every: 0.35, path: 'linear', from: 'bottom', pos: 0.6, speed: 75 },

    // First reliquary alone (challenge)
    { t: 36, spawn: 'reliquary', path: 'stop', pos: 0.5, stop: 0.76, wait: 8 },
    { t: 38.5, spawn: 'mite', n: 6, every: 0.3, path: 'chase', pos: 0.15, amp: 25, speed: 90 },
    { t: 39.5, spawn: 'mite', n: 6, every: 0.3, path: 'chase', pos: 0.85, amp: 25, speed: 90 },

    // Mid-boss (timeline waits)
    { t: 41, banner: 'banner.s1.1' },
    { t: 41, music: 'midboss1' },
    { t: 44, boss: 'freighter', blocking: true },

    // Breather + landmark: the burning refinery
    { t: 46, bg: 'refinery' },
    { t: 46.5, banner: 'banner.s1.2' },
    { t: 46.5, music: 'stage1' },
    // Stage moment: the tipping foundry (the stage clock waits)
    { t: 48.5, moment: 'foundry' },
    { t: 49, spawn: 'mite', n: 8, every: 0.25, path: 'arc', pos: 0.1, amp: 35, speed: 90 },
    { t: 50, spawn: 'shackle', n: 4, every: 0, path: 'linear', pos: [0.58, 0.86, 0.14, 0.42], speed: 55 },

    // Escalation
    { t: 53, spawn: 'gunner', n: 4, every: 0.4, path: 'stop', pos: 0.15, step: 0.23, stop: 0.85, wait: 2.5 },
    { t: 56, spawn: 'chorister', n: 2, every: 0.3, path: 'stop', pos: [0.2, 0.8], stop: 0.8, wait: 4 },
    // Smelting convoy
    { t: 58, banner: 'banner.s1.3' },
    { t: 59, spawn: 'smelter', n: 2, every: 1.5, path: 'linear', pos: [0.28, 0.72], speed: 42 },
    { t: 61, spawn: 'ember', n: 10, every: 0.15, path: 'chase', from: 'left', pos: 0.5, amp: 30, speed: 110 },
    { t: 63, spawn: 'gunner', n: 3, every: 0.5, path: 'stop', from: 'top', pos: 0.55, step: 0.12, stop: 0.2, wait: 3 },
    { t: 66, spawn: 'censer', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.3, stop: 0.78, wait: 4 },
    { t: 66.5, spawn: 'shackle', n: 2, every: 0, path: 'sine', pos: [0.58, 0.86], amp: 20, freq: 0.4, speed: 70 },
    { t: 70, spawn: 'reliquary', n: 2, every: 1, path: 'stop', pos: [0.25, 0.75], stop: 0.78, wait: 7 },
    { t: 73, spawn: 'gunner', n: 4, every: 0.35, path: 'arc', pos: 0.1, amp: 30, speed: 70 },
    { t: 74, spawn: 'gunner', n: 4, every: 0.35, path: 'arc', pos: 0.9, amp: -30, speed: 70 },
    { t: 78, spawn: 'ember', n: 8, every: 0.2, path: 'chase', from: 'top', pos: 0.65, amp: 40, speed: 95 },
    { t: 79.5, spawn: 'ember', n: 8, every: 0.2, path: 'chase', from: 'bottom', pos: 0.45, amp: 40, speed: 95 },

    // Radio lines in quiet phases (the UI sorts them by time, the sim ignores them)
    { t: 22, say: 's1.radio1' },
    { t: 64, say: 's1.radio2' },
    // Calm before the storm, then the warning
    { t: 82, music: 'none' },
    { t: 85, warning: 'warn.s1' },
    { t: 85, music: 'boss1' },
    { t: 89, boss: 'platform', blocking: true },
    { t: 90, end: true },
  ],
};
