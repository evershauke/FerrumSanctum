import type { StageDef } from '../sim/defs';

// Stage 2 – debris field of a fallen fleet. New: wraiths (fast swarm), lancers (thin streams), bulwarks (tanks).
export const STAGE2: StageDef = {
  id: 's2',
  name: 'stage.s2.name',
  bg: 'wreckfield',
  music: 'stage2',
  events: [
    // Background set pieces (render only)
    { t: 6, scenery: 'wreck', y: 0.3 }, { t: 28, scenery: 'wreck', y: 0.72 }, { t: 57, scenery: 'convoy', y: 0.25 }, { t: 75, scenery: 'wreck', y: 0.45 },
    { t: 17, scenery: 'ribs', y: 0.62 }, { t: 64, scenery: 'ribs', y: 0.34 },
    // Intro: wraiths drift in without firing
    { t: 2, spawn: 'wraith', n: 8, every: 0.2, path: 'linear', pos: 0.3, speed: 120, emitters: [] },
    { t: 4.5, spawn: 'wraith', n: 8, every: 0.2, path: 'linear', pos: 0.7, speed: 120, emitters: [] },
    { t: 7, spawn: 'wraith', n: 10, every: 0.18, path: 'sine', pos: 0.5, amp: 50, freq: 0.6, speed: 110, emitters: [] },

    // Wraiths start shooting
    { t: 10, spawn: 'wraith', n: 8, every: 0.25, path: 'sine', pos: 0.35, amp: 40, freq: 0.5, speed: 105 },
    // First shrines, alone: shots glance off until the lid opens
    { t: 13, spawn: 'casket', n: 2, every: 1.4, path: 'linear', pos: [0.62, 0.4], speed: 55 },
    // Lancers alone
    { t: 17, spawn: 'lancer', path: 'stop', pos: 0.3, stop: 0.8, wait: 4.5 },
    { t: 18.5, spawn: 'lancer', path: 'stop', pos: 0.7, stop: 0.75, wait: 4.5 },
    // Boarding pods dive in from the edges
    { t: 21, spawn: 'harpy', n: 3, every: 0.4, path: 'stop', from: 'top', pos: 0.45, step: 0.15, stop: 0.22, wait: 2.5, leave: 'up' },
    { t: 22, spawn: 'harpy', n: 3, every: 0.4, path: 'stop', from: 'bottom', pos: 0.5, step: 0.15, stop: 0.78, wait: 2.5, leave: 'down' },

    // First mines: two alone, so the player learns what shooting them does
    { t: 25, spawn: 'mine', n: 2, every: 0.9, path: 'linear', pos: [0.3, 0.7], speed: 55 },
    // First bulwark alone
    { t: 28, spawn: 'bulwark', path: 'stop', pos: 0.5, stop: 0.76, wait: 9 },
    // Drifting derelicts block the lanes
    { t: 31, banner: 'banner.s2.1' },
    { t: 32, spawn: 'husk', n: 3, every: 2.2, path: 'linear', pos: [0.25, 0.75, 0.5], speed: 34 },
    { t: 35, spawn: 'wraith', n: 12, every: 0.18, path: 'sine', pos: 0.3, amp: 30, freq: 0.9, speed: 120 },
    { t: 35.5, spawn: 'mine', n: 4, every: 0.7, path: 'sine', pos: [0.62, 0.8, 0.68, 0.86], amp: 12, freq: 0.4, speed: 65 },
    { t: 38, spawn: 'lancer', n: 2, every: 0.5, path: 'stop', pos: [0.25, 0.75], stop: 0.7, wait: 4 },
    { t: 40, spawn: 'mine', n: 5, every: 0.45, path: 'linear', pos: [0.15, 0.5, 0.85, 0.32, 0.68], speed: 60 },
    { t: 40.5, spawn: 'casket', n: 2, every: 1, path: 'linear', pos: [0.78, 0.22], speed: 60 },

    // Mid-boss (timeline waits)
    { t: 42, banner: 'banner.s2.2' },
    { t: 42, music: 'midboss2' },
    { t: 45, boss: 'frigate', blocking: true },

    // Breather + landmark: the wreck's glowing core
    { t: 47, bg: 'wreck_core' },
    { t: 47.5, banner: 'banner.s2.3' },
    { t: 47.5, music: 'stage2' },
    // Stage moment: the flagship's broadside (the stage clock waits)
    { t: 49.5, moment: 'broadside' },
    { t: 50, spawn: 'mite', n: 8, every: 0.25, path: 'linear', pos: 0.3, speed: 95 },
    { t: 51, spawn: 'mite', n: 8, every: 0.25, path: 'linear', pos: 0.7, speed: 95 },

    // Escalation
    // Aegis bearer (first one in the stage): its shield line swallows your shots, so the lancers behind it are safe until it falls
    { t: 54, spawn: 'aegis', path: 'stop', pos: 0.35, stop: 0.6, wait: 6 },
    { t: 54.6, spawn: 'lancer', n: 2, every: 0.4, path: 'stop', pos: 0.28, step: 0.14, stop: 0.86, wait: 5 },
    { t: 56, spawn: 'casket', n: 4, every: 0.7, path: 'sine', pos: [0.3, 0.7, 0.45, 0.58], amp: 24, freq: 0.3, speed: 60 },
    { t: 59, spawn: 'bulwark', path: 'stop', pos: 0.3, stop: 0.78, wait: 8 },
    { t: 60, spawn: 'chorister', path: 'stop', pos: 0.75, stop: 0.84, wait: 5 },
    { t: 62, spawn: 'aegis', path: 'stop', pos: 0.55, stop: 0.6, wait: 6 },
    { t: 62.6, spawn: 'gunner', n: 2, every: 0.4, path: 'stop', pos: 0.48, step: 0.14, stop: 0.84, wait: 5 },
    { t: 64, spawn: 'wraith', n: 10, every: 0.18, path: 'linear', from: 'left', pos: 0.2, speed: 130 },
    { t: 64.5, spawn: 'mine', n: 5, every: 0.5, path: 'linear', pos: [0.8, 0.6, 0.86, 0.5, 0.72], speed: 62 },
    { t: 67, spawn: 'harpy', n: 4, every: 0.35, path: 'stop', from: 'top', pos: 0.35, step: 0.15, stop: 0.2, wait: 2.5, leave: 'up' },
    { t: 67.5, spawn: 'harpy', n: 4, every: 0.35, path: 'stop', from: 'bottom', pos: 0.4, step: 0.15, stop: 0.8, wait: 2.5, leave: 'down' },
    { t: 69, spawn: 'husk', path: 'linear', pos: 0.5, speed: 40 },
    { t: 70, spawn: 'aegis', path: 'stop', pos: 0.72, stop: 0.62, wait: 7 },
    { t: 70.6, spawn: 'bulwark', path: 'stop', pos: 0.72, stop: 0.84, wait: 8 },
    { t: 72, spawn: 'mine', n: 6, every: 0.5, path: 'sine', pos: [0.2, 0.7, 0.35, 0.85, 0.5, 0.15], amp: 20, freq: 0.35, speed: 58 },
    { t: 74, spawn: 'lancer', n: 3, every: 0.4, path: 'stop', from: 'top', pos: 0.3, step: 0.2, stop: 0.2, wait: 3 },
    { t: 74.5, spawn: 'lancer', n: 2, every: 0.4, path: 'stop', from: 'bottom', pos: 0.6, step: 0.15, stop: 0.8, wait: 3.5 },
    { t: 76, spawn: 'casket', n: 5, every: 0.5, path: 'linear', pos: [0.15, 0.7, 0.4, 0.85, 0.28], speed: 65 },
    { t: 77, spawn: 'husk', n: 2, every: 1.2, path: 'linear', pos: [0.3, 0.7], speed: 48 },
    { t: 79, spawn: 'mine', n: 8, every: 0.35, path: 'linear', pos: [0.12, 0.62, 0.37, 0.87, 0.25, 0.75, 0.5, 0.4], speed: 70 },

    // Radio lines in quiet phases (the UI sorts them by time, the sim ignores them)
    { t: 18, say: 's2.radio1' },
    { t: 65, say: 's2.radio2' },
    // Calm before the storm, then the warning
    { t: 83, music: 'none' },
    { t: 83.5, say: 's2.choir1' },
    { t: 86, warning: 'warn.s2' },
    { t: 86, music: 'boss2' },
    { t: 90, boss: 'battlecruiser', blocking: true },
    { t: 91, end: true },
  ],
};
