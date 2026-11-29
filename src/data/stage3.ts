import type { StageDef } from '../sim/defs';

// Stage 3 – asteroid fortress. New: rocks (drifting fodder), turrets (wall guns), sentinels (ring tanks).
export const STAGE3: StageDef = {
  id: 's3',
  name: 'stage.s3.name',
  bg: 'asteroids',
  music: 'stage3',
  events: [
    // Background set pieces (render only)
    { t: 5, scenery: 'rock', y: 0.3 }, { t: 45, scenery: 'rock', y: 0.75 }, { t: 92, scenery: 'convoy', y: 0.3 }, { t: 120, scenery: 'rock', y: 0.5 },
    { t: 30, scenery: 'battery', y: 0.18 }, { t: 100, scenery: 'battery', y: 0.82 },
    // Intro: rocks and mites, no shots
    { t: 2, spawn: 'rock', n: 6, every: 0.3, path: 'linear', pos: 0.25, speed: 90 },
    { t: 4.5, spawn: 'rock', n: 6, every: 0.3, path: 'linear', pos: 0.75, speed: 90 },
    { t: 7, spawn: 'mite', n: 10, every: 0.18, path: 'sine', pos: 0.5, amp: 55, freq: 0.6, speed: 110 },
    // Boulders break apart when shot
    { t: 10, spawn: 'boulder', n: 3, every: 0.9, path: 'linear', pos: [0.3, 0.7, 0.5], speed: 55 },

    // Turrets alone: wall guns from the top and bottom edge
    { t: 15, spawn: 'turret', n: 3, every: 0.6, path: 'stop', from: 'top', pos: 0.4, step: 0.15, stop: 0.12, wait: 6, leave: 'up' },
    { t: 17, spawn: 'turret', n: 3, every: 0.6, path: 'stop', from: 'bottom', pos: 0.5, step: 0.15, stop: 0.12, wait: 6, leave: 'down' },
    { t: 20, spawn: 'mite_shooter', n: 8, every: 0.22, path: 'sine', pos: 0.3, amp: 50, freq: 0.5, speed: 100 },
    // Mortars on the rim lay slow mines
    { t: 24, spawn: 'mortar', n: 2, every: 0.6, path: 'stop', from: 'top', pos: [0.5, 0.68], stop: 0.1, wait: 6, leave: 'up' },
    { t: 25, spawn: 'mortar', n: 2, every: 0.6, path: 'stop', from: 'bottom', pos: [0.7, 0.95], stop: 0.9, wait: 6, leave: 'down' },
    { t: 28, spawn: 'rock', n: 8, every: 0.25, path: 'linear', pos: 0.5, speed: 85 },
    { t: 29, spawn: 'wraith', n: 8, every: 0.25, path: 'sine', pos: 0.4, amp: 40, freq: 0.5, speed: 105 },
    { t: 33, spawn: 'gunner', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.3, stop: 0.8, wait: 3.5 },

    // First sentinel alone
    { t: 39, spawn: 'sentinel', path: 'stop', pos: 0.5, stop: 0.74, wait: 10 },
    { t: 43, spawn: 'mite', n: 10, every: 0.2, path: 'chase', pos: 0.2, amp: 25, speed: 95 },
    { t: 45, spawn: 'mite', n: 10, every: 0.2, path: 'chase', pos: 0.8, amp: 25, speed: 95 },
    { t: 47, spawn: 'gunner', n: 2, every: 0.6, path: 'stop', pos: [0.25, 0.75], stop: 0.85, wait: 3.5 },
    { t: 52, spawn: 'turret', n: 4, every: 0.5, path: 'stop', from: 'top', pos: 0.3, step: 0.13, stop: 0.12, wait: 6, leave: 'up' },
    { t: 53, spawn: 'rock', n: 10, every: 0.2, path: 'linear', pos: 0.6, speed: 100 },
    { t: 58, spawn: 'lancer', n: 2, every: 0.5, path: 'stop', pos: [0.25, 0.75], stop: 0.8, wait: 4 },
    { t: 56, spawn: 'gunner', n: 2, every: 0.6, path: 'stop', from: 'top', pos: 0.6, step: 0.2, stop: 0.2, wait: 3.5 },
    { t: 60, spawn: 'mite_shooter', n: 10, every: 0.2, path: 'sine', pos: 0.5, amp: 70, freq: 0.4, speed: 100 },

    // Mid-boss (timeline waits)
    { t: 66, banner: 'banner.s3.1' },
    { t: 66, music: 'midboss' },
    { t: 69, boss: 'siege', blocking: true },

    // Breather + landmark: the fortress walls
    { t: 71, bg: 'fortress' },
    { t: 71.5, banner: 'banner.s3.2' },
    { t: 71.5, music: 'stage3' },
    // Stage moment: the closing fortress tunnel (the stage clock waits)
    { t: 73, moment: 'tunnel' },
    { t: 74, spawn: 'rock', n: 8, every: 0.25, path: 'arc', pos: 0.15, amp: 40, speed: 90 },
    { t: 76, spawn: 'mite', n: 8, every: 0.2, path: 'arc', pos: 0.85, amp: -40, speed: 95 },

    // Escalation
    { t: 80, spawn: 'turret', n: 3, every: 0.5, path: 'stop', from: 'top', pos: 0.45, step: 0.15, stop: 0.12, wait: 6, leave: 'up' },
    { t: 80.5, spawn: 'turret', n: 3, every: 0.5, path: 'stop', from: 'bottom', pos: 0.35, step: 0.15, stop: 0.12, wait: 6, leave: 'down' },
    { t: 84, spawn: 'wraith', n: 10, every: 0.2, path: 'sine', pos: 0.5, amp: 70, freq: 0.4, speed: 115 },
    { t: 88, spawn: 'sentinel', path: 'stop', pos: 0.3, stop: 0.78, wait: 9 },
    { t: 90, spawn: 'gunner', n: 2, every: 0.5, path: 'stop', pos: [0.7, 0.85], stop: 0.84, wait: 5 },
    { t: 92, spawn: 'mite_shooter', n: 10, every: 0.2, path: 'sine', pos: 0.6, amp: 60, freq: 0.5, speed: 105 },
    { t: 95, spawn: 'mite', n: 12, every: 0.15, path: 'linear', from: 'left', pos: 0.2, speed: 130 },
    { t: 96, spawn: 'mite', n: 12, every: 0.15, path: 'linear', from: 'left', pos: 0.8, speed: 130 },
    { t: 99, spawn: 'lancer', n: 3, every: 0.4, path: 'stop', from: 'top', pos: 0.5, step: 0.12, stop: 0.2, wait: 3.5 },
    { t: 103, spawn: 'sentinel', n: 2, every: 1, path: 'stop', pos: [0.25, 0.75], stop: 0.8, wait: 9 },
    { t: 105, spawn: 'turret', n: 4, every: 0.4, path: 'stop', from: 'top', pos: 0.2, step: 0.2, stop: 0.12, wait: 6, leave: 'up' },
    // Meteor storm
    { t: 107, banner: 'banner.s3.3' },
    { t: 108, spawn: 'boulder', n: 6, every: 0.55, path: 'linear', pos: [0.2, 0.6, 0.4, 0.8, 0.3, 0.7], speed: 70 },
    { t: 109, spawn: 'rock', n: 8, every: 0.3, path: 'linear', from: 'top', pos: 0.45, step: 0.07, speed: 95 },
    { t: 110, spawn: 'mortar', n: 2, every: 0.6, path: 'stop', from: 'top', pos: [0.55, 0.8], stop: 0.1, wait: 5, leave: 'up' },
    { t: 113, spawn: 'bulwark', path: 'stop', pos: 0.5, stop: 0.74, wait: 7 },
    { t: 115, spawn: 'chorister', n: 2, every: 0.4, path: 'stop', pos: [0.2, 0.8], stop: 0.86, wait: 5 },
    { t: 119, spawn: 'wraith', n: 14, every: 0.15, path: 'sine', pos: 0.3, amp: 40, freq: 0.8, speed: 125 },
    { t: 119.5, spawn: 'wraith', n: 14, every: 0.15, path: 'sine', pos: 0.7, amp: 40, freq: 0.8, speed: 125 },
    { t: 124, spawn: 'sentinel', path: 'stop', pos: 0.5, stop: 0.7, wait: 8 },
    { t: 127, spawn: 'mite_shooter', n: 10, every: 0.2, path: 'sine', pos: 0.35, amp: 60, freq: 0.5, speed: 105 },
    { t: 125, spawn: 'mortar', n: 3, every: 0.4, path: 'stop', from: 'bottom', pos: 0.3, step: 0.25, stop: 0.9, wait: 5, leave: 'down' },
    { t: 129, spawn: 'mite', n: 14, every: 0.15, path: 'chase', pos: 0.5, amp: 35, speed: 110 },

    // Radio lines in quiet phases (the UI sorts them by time, the sim ignores them)
    { t: 33, say: 's3.radio1' },
    { t: 84, say: 's3.radio2' },
    // Calm before the storm, then the warning
    { t: 136, music: 'none' },
    { t: 136.5, say: 's3.choir1' },
    { t: 139, warning: 'warn.s3' },
    { t: 139, music: 'boss3' },
    { t: 143, boss: 'core', blocking: true },
    { t: 144, end: true },
  ],
};
