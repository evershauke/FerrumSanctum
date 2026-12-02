import type { StageDef } from '../sim/defs';

// Stage 3 – asteroid fortress. New: rocks (drifting fodder), turrets (wall guns), sentinels (ring tanks), borers (drill rams).
export const STAGE3: StageDef = {
  id: 's3',
  name: 'stage.s3.name',
  bg: 'asteroids',
  music: 'stage3',
  events: [
    // Background set pieces (render only)
    { t: 5, scenery: 'rock', y: 0.3 }, { t: 32, scenery: 'rock', y: 0.75 }, { t: 60, scenery: 'convoy', y: 0.3 }, { t: 76, scenery: 'rock', y: 0.5 },
    { t: 20, scenery: 'battery', y: 0.18 }, { t: 65, scenery: 'battery', y: 0.82 },
    // Intro: rocks and mites, no shots
    { t: 2, spawn: 'rock', n: 6, every: 0.3, path: 'linear', pos: 0.25, speed: 90 },
    { t: 4.5, spawn: 'rock', n: 6, every: 0.3, path: 'linear', pos: 0.75, speed: 90 },
    { t: 7, spawn: 'mite', n: 10, every: 0.18, path: 'sine', pos: 0.5, amp: 55, freq: 0.6, speed: 110 },
    // Boulders break apart when shot
    { t: 10, spawn: 'boulder', n: 3, every: 0.9, path: 'linear', pos: [0.3, 0.7, 0.5], speed: 55 },

    // Turrets alone: wall guns from the top and bottom edge
    { t: 13.5, spawn: 'turret', n: 3, every: 0.6, path: 'stop', from: 'top', pos: 0.4, step: 0.15, stop: 0.12, wait: 6, leave: 'up' },
    { t: 15, spawn: 'turret', n: 3, every: 0.6, path: 'stop', from: 'bottom', pos: 0.5, step: 0.15, stop: 0.12, wait: 6, leave: 'down' },
    { t: 17, spawn: 'mite_shooter', n: 8, every: 0.22, path: 'sine', pos: 0.3, amp: 50, freq: 0.5, speed: 100 },
    // Mortars on the rim lay slow mines
    { t: 20, spawn: 'mortar', n: 2, every: 0.6, path: 'stop', from: 'top', pos: [0.5, 0.68], stop: 0.1, wait: 6, leave: 'up' },
    { t: 21, spawn: 'mortar', n: 2, every: 0.6, path: 'stop', from: 'bottom', pos: [0.7, 0.95], stop: 0.9, wait: 6, leave: 'down' },
    { t: 24, spawn: 'rock', n: 8, every: 0.25, path: 'linear', pos: 0.5, speed: 85 },
    // Blasting charges drift after the ship; shot up close they burst into shrapnel stars
    { t: 25, spawn: 'charge', n: 5, every: 0.5, path: 'chase', pos: [0.2, 0.8, 0.5, 0.35, 0.65], amp: 30, speed: 55 },
    // Ore crusher crawls along the top edge pouring gravel down: slip between the streams
    { t: 27.5, spawn: 'crusher', path: 'linear', pos: 0.06, speed: 46 },

    // First sentinel alone
    { t: 31, spawn: 'sentinel', path: 'stop', pos: 0.5, stop: 0.74, wait: 10 },
    { t: 34, spawn: 'mite', n: 10, every: 0.2, path: 'chase', pos: 0.2, amp: 25, speed: 95 },
    { t: 35.5, spawn: 'mite', n: 10, every: 0.2, path: 'chase', pos: 0.8, amp: 25, speed: 95 },
    { t: 38, spawn: 'turret', n: 4, every: 0.5, path: 'stop', from: 'top', pos: 0.3, step: 0.13, stop: 0.12, wait: 6, leave: 'up' },
    { t: 39, spawn: 'rock', n: 10, every: 0.2, path: 'linear', pos: 0.6, speed: 100 },
    { t: 40, spawn: 'borer', n: 3, every: 0.8, path: 'ram', pos: [0.3, 0.7, 0.5], stop: 0.82, speed: 130 },

    // Mid-boss (timeline waits)
    { t: 42, banner: 'banner.s3.1' },
    { t: 42, music: 'midboss3' },
    { t: 45, boss: 'siege', blocking: true },

    // Breather + landmark: the fortress walls
    { t: 47, bg: 'fortress' },
    { t: 47.5, banner: 'banner.s3.2' },
    { t: 47.5, music: 'stage3' },
    // Stage moment: the closing fortress tunnel (the stage clock waits)
    { t: 49, moment: 'tunnel' },
    { t: 50, spawn: 'rock', n: 8, every: 0.25, path: 'arc', pos: 0.15, amp: 40, speed: 90 },
    { t: 51.5, spawn: 'mite', n: 8, every: 0.2, path: 'arc', pos: 0.85, amp: -40, speed: 95 },

    // Escalation
    { t: 54, spawn: 'turret', n: 3, every: 0.5, path: 'stop', from: 'top', pos: 0.45, step: 0.15, stop: 0.12, wait: 6, leave: 'up' },
    { t: 54.5, spawn: 'turret', n: 3, every: 0.5, path: 'stop', from: 'bottom', pos: 0.35, step: 0.15, stop: 0.12, wait: 6, leave: 'down' },
    { t: 57, spawn: 'charge', n: 6, every: 0.4, path: 'chase', pos: [0.15, 0.85, 0.3, 0.7, 0.45, 0.55], amp: 35, speed: 60 },
    { t: 59, spawn: 'sentinel', path: 'stop', pos: 0.3, stop: 0.78, wait: 9 },
    { t: 60, spawn: 'crusher', path: 'linear', pos: 0.06, speed: 50 },
    { t: 61.5, spawn: 'crusher_up', path: 'linear', pos: 0.94, speed: 50 },
    { t: 62, spawn: 'mite_shooter', n: 10, every: 0.2, path: 'sine', pos: 0.6, amp: 60, freq: 0.5, speed: 105 },
    { t: 64, spawn: 'mite', n: 12, every: 0.15, path: 'linear', from: 'left', pos: 0.2, speed: 130 },
    { t: 65, spawn: 'mite', n: 12, every: 0.15, path: 'linear', from: 'left', pos: 0.8, speed: 130 },
    { t: 66, spawn: 'borer', n: 3, every: 0.5, path: 'ram', from: 'top', pos: [0.6, 0.72, 0.84], stop: 0.16, speed: 130 },
    { t: 66.5, spawn: 'borer', n: 3, every: 0.5, path: 'ram', from: 'bottom', pos: [0.6, 0.72, 0.84], stop: 0.84, speed: 130 },
    { t: 68, spawn: 'sentinel', n: 2, every: 1, path: 'stop', pos: [0.25, 0.75], stop: 0.8, wait: 9 },
    // Meteor storm
    { t: 71, banner: 'banner.s3.3' },
    { t: 72, spawn: 'boulder', n: 6, every: 0.55, path: 'linear', pos: [0.2, 0.6, 0.4, 0.8, 0.3, 0.7], speed: 70 },
    { t: 73, spawn: 'rock', n: 8, every: 0.3, path: 'linear', from: 'top', pos: 0.45, step: 0.07, speed: 95 },
    { t: 74, spawn: 'mortar', n: 2, every: 0.6, path: 'stop', from: 'top', pos: [0.55, 0.8], stop: 0.1, wait: 5, leave: 'up' },
    { t: 76, spawn: 'bulwark', path: 'stop', pos: 0.5, stop: 0.74, wait: 7 },
    { t: 77, spawn: 'chorister', n: 2, every: 0.4, path: 'stop', pos: [0.2, 0.8], stop: 0.86, wait: 5 },
    { t: 79, spawn: 'wraith', n: 14, every: 0.15, path: 'sine', pos: 0.3, amp: 40, freq: 0.8, speed: 125 },
    { t: 79.5, spawn: 'wraith', n: 14, every: 0.15, path: 'sine', pos: 0.7, amp: 40, freq: 0.8, speed: 125 },
    { t: 81, spawn: 'mite', n: 14, every: 0.15, path: 'chase', pos: 0.5, amp: 35, speed: 110 },

    // Radio lines in quiet phases (the UI sorts them by time, the sim ignores them)
    { t: 23, say: 's3.radio1' },
    { t: 57, say: 's3.radio2' },
    // Calm before the storm, then the warning
    { t: 84, music: 'none' },
    { t: 84.5, say: 's3.choir1' },
    { t: 87, warning: 'warn.s3' },
    { t: 87, music: 'boss3' },
    { t: 91, boss: 'core', blocking: true },
    { t: 92, end: true },
  ],
};
