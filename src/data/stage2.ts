import type { StageDef } from '../sim/defs';

// Stage 2 – debris field of a fallen fleet. New: wraiths (fast swarm), lancers (thin streams), bulwarks (tanks).
export const STAGE2: StageDef = {
  id: 's2',
  name: 'stage.s2.name',
  bg: 'wreckfield',
  music: 'stage2',
  events: [
    // Background set pieces (render only)
    { t: 6, scenery: 'wreck', y: 0.3 }, { t: 40, scenery: 'wreck', y: 0.72 }, { t: 88, scenery: 'convoy', y: 0.25 }, { t: 118, scenery: 'wreck', y: 0.45 },
    { t: 24, scenery: 'ribs', y: 0.62 }, { t: 98, scenery: 'ribs', y: 0.34 },
    // Intro: wraiths drift in without firing
    { t: 2, spawn: 'wraith', n: 8, every: 0.2, path: 'linear', pos: 0.3, speed: 120, emitters: [] },
    { t: 4.5, spawn: 'wraith', n: 8, every: 0.2, path: 'linear', pos: 0.7, speed: 120, emitters: [] },
    { t: 7, spawn: 'wraith', n: 10, every: 0.18, path: 'sine', pos: 0.5, amp: 50, freq: 0.6, speed: 110, emitters: [] },
    { t: 10, spawn: 'wraith', n: 6, every: 0.25, path: 'arc', from: 'top', pos: 0.3, amp: 40, speed: 100, emitters: [] },
    { t: 10.5, spawn: 'wraith', n: 6, every: 0.25, path: 'arc', from: 'bottom', pos: 0.7, amp: -40, speed: 100, emitters: [] },

    // Wraiths start shooting
    { t: 14, spawn: 'wraith', n: 8, every: 0.25, path: 'sine', pos: 0.35, amp: 40, freq: 0.5, speed: 105 },
    // First shrines, alone: shots glance off until the lid opens
    { t: 17.5, spawn: 'casket', n: 2, every: 1.4, path: 'linear', pos: [0.62, 0.4], speed: 55 },
    // Lancers alone
    { t: 22, spawn: 'lancer', path: 'stop', pos: 0.3, stop: 0.8, wait: 4.5 },
    { t: 24, spawn: 'lancer', path: 'stop', pos: 0.7, stop: 0.75, wait: 4.5 },
    // Boarding pods dive in from the edges
    { t: 28, spawn: 'harpy', n: 3, every: 0.4, path: 'stop', from: 'top', pos: 0.45, step: 0.15, stop: 0.22, wait: 2.5, leave: 'up' },
    { t: 29.5, spawn: 'harpy', n: 3, every: 0.4, path: 'stop', from: 'bottom', pos: 0.5, step: 0.15, stop: 0.78, wait: 2.5, leave: 'down' },
    { t: 33, spawn: 'lancer', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.3, stop: 0.82, wait: 3.5 },
    { t: 35, spawn: 'wraith', n: 10, every: 0.2, path: 'chase', pos: 0.5, amp: 30, speed: 105 },

    // First mines: two alone, so the player learns what shooting them does
    { t: 37.5, spawn: 'mine', n: 2, every: 0.9, path: 'linear', pos: [0.3, 0.7], speed: 55 },
    // First bulwark alone
    { t: 40, spawn: 'bulwark', path: 'stop', pos: 0.5, stop: 0.76, wait: 9 },
    // Drifting derelicts block the lanes
    { t: 45, banner: 'banner.s2.1' },
    { t: 46, spawn: 'husk', n: 3, every: 2.2, path: 'linear', pos: [0.25, 0.75, 0.5], speed: 34 },
    { t: 52, spawn: 'wraith', n: 12, every: 0.18, path: 'sine', pos: 0.3, amp: 30, freq: 0.9, speed: 120 },
    { t: 52.5, spawn: 'mine', n: 4, every: 0.7, path: 'sine', pos: [0.62, 0.8, 0.68, 0.86], amp: 12, freq: 0.4, speed: 65 },
    { t: 55, spawn: 'lancer', n: 2, every: 0.5, path: 'stop', pos: [0.25, 0.75], stop: 0.7, wait: 4 },
    { t: 59, spawn: 'mine', n: 5, every: 0.45, path: 'linear', pos: [0.15, 0.5, 0.85, 0.32, 0.68], speed: 60 },
    { t: 59.5, spawn: 'casket', n: 2, every: 1, path: 'linear', pos: [0.78, 0.22], speed: 60 },

    // Mid-boss (timeline waits)
    { t: 65, banner: 'banner.s2.2' },
    { t: 65, music: 'midboss' },
    { t: 68, boss: 'frigate', blocking: true },

    // Breather + landmark: the wreck's glowing core
    { t: 70, bg: 'wreck_core' },
    { t: 70.5, banner: 'banner.s2.3' },
    { t: 70.5, music: 'stage2' },
    // Stage moment: the flagship's broadside (the stage clock waits)
    { t: 72.5, moment: 'broadside' },
    { t: 73, spawn: 'mite', n: 8, every: 0.25, path: 'linear', pos: 0.3, speed: 95 },
    { t: 75, spawn: 'mite', n: 8, every: 0.25, path: 'linear', pos: 0.7, speed: 95 },

    // Escalation
    { t: 79, spawn: 'lancer', n: 4, every: 0.4, path: 'stop', pos: 0.15, step: 0.23, stop: 0.85, wait: 3 },
    { t: 81, spawn: 'casket', n: 4, every: 0.7, path: 'sine', pos: [0.3, 0.7, 0.45, 0.58], amp: 24, freq: 0.3, speed: 60 },
    { t: 85, spawn: 'bulwark', path: 'stop', pos: 0.3, stop: 0.78, wait: 8 },
    { t: 87, spawn: 'chorister', path: 'stop', pos: 0.75, stop: 0.84, wait: 5 },
    { t: 89, spawn: 'gunner', n: 3, every: 0.5, path: 'stop', pos: 0.3, step: 0.2, stop: 0.82, wait: 3 },
    { t: 92, spawn: 'wraith', n: 10, every: 0.18, path: 'linear', from: 'left', pos: 0.2, speed: 130 },
    { t: 93, spawn: 'mine', n: 5, every: 0.5, path: 'linear', pos: [0.8, 0.6, 0.86, 0.5, 0.72], speed: 62 },
    { t: 94, spawn: 'harpy', n: 3, every: 0.4, path: 'stop', from: 'top', pos: 0.6, step: 0.15, stop: 0.22, wait: 2.5, leave: 'up' },
    { t: 96, spawn: 'lancer', n: 3, every: 0.5, path: 'stop', from: 'top', pos: 0.5, step: 0.12, stop: 0.2, wait: 3.5 },
    { t: 100, spawn: 'harpy', n: 4, every: 0.35, path: 'stop', from: 'top', pos: 0.35, step: 0.15, stop: 0.2, wait: 2.5, leave: 'up' },
    { t: 100.5, spawn: 'harpy', n: 4, every: 0.35, path: 'stop', from: 'bottom', pos: 0.4, step: 0.15, stop: 0.8, wait: 2.5, leave: 'down' },
    { t: 102, spawn: 'husk', path: 'linear', pos: 0.5, speed: 40 },
    { t: 104, spawn: 'bulwark', n: 2, every: 1, path: 'stop', pos: [0.25, 0.75], stop: 0.8, wait: 8 },
    { t: 106, spawn: 'gunner', n: 3, every: 0.5, path: 'stop', pos: 0.2, step: 0.25, stop: 0.84, wait: 3 },
    { t: 107, spawn: 'mine', n: 6, every: 0.5, path: 'sine', pos: [0.2, 0.7, 0.35, 0.85, 0.5, 0.15], amp: 20, freq: 0.35, speed: 58 },
    { t: 113, spawn: 'lancer', n: 2, every: 0.4, path: 'stop', from: 'bottom', pos: 0.6, step: 0.15, stop: 0.8, wait: 3.5 },
    { t: 114, spawn: 'gunner', n: 3, every: 0.5, path: 'stop', pos: 0.25, step: 0.25, stop: 0.84, wait: 3 },
    { t: 116, spawn: 'lancer', n: 3, every: 0.4, path: 'stop', from: 'top', pos: 0.3, step: 0.2, stop: 0.2, wait: 3 },
    { t: 118, spawn: 'casket', n: 5, every: 0.5, path: 'linear', pos: [0.15, 0.7, 0.4, 0.85, 0.28], speed: 65 },
    { t: 122, spawn: 'bulwark', path: 'stop', pos: 0.5, stop: 0.72, wait: 7 },
    { t: 123, spawn: 'lancer', n: 2, every: 0.5, path: 'stop', pos: [0.2, 0.8], stop: 0.86, wait: 4 },
    { t: 125, spawn: 'husk', n: 2, every: 1.2, path: 'linear', pos: [0.3, 0.7], speed: 48 },
    { t: 127, spawn: 'mine', n: 8, every: 0.35, path: 'linear', pos: [0.12, 0.62, 0.37, 0.87, 0.25, 0.75, 0.5, 0.4], speed: 70 },

    // Radio lines in quiet phases (the UI sorts them by time, the sim ignores them)
    { t: 24, say: 's2.radio1' },
    { t: 107, say: 's2.radio2' },
    // Calm before the storm, then the warning
    { t: 134, music: 'none' },
    { t: 134.5, say: 's2.choir1' },
    { t: 137, warning: 'warn.s2' },
    { t: 137, music: 'boss2' },
    { t: 141, boss: 'battlecruiser', blocking: true },
    { t: 142, end: true },
  ],
};
