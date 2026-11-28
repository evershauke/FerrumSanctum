import type { EnemyDef } from '../sim/defs';

// Enemy and boss registry. Stage timelines refer to these ids; sprite ids are drawn by render/atlas.ts.
const list: EnemyDef[] = [
  // --- Popcorn: one or two hits, come in swarms ---
  { id: 'mite', hp: 2, radius: 5, sprite: 'mite', score: 100, popcorn: true, emitters: [] },
  {
    id: 'mite_shooter', hp: 3, radius: 5, sprite: 'mite', score: 150, popcorn: true,
    emitters: [{ pattern: 'aimed', every: 2.2, delay: 0.6, speed: 75, size: 0 }],
  },
  // --- Pressure: aimed bursts ---
  {
    id: 'gunner', hp: 18, radius: 8, sprite: 'gunner', score: 600, drops: 2,
    emitters: [{ pattern: 'aimed', every: 1.5, burst: 3, burstGap: 0.1, count: 3, spread: 16, speed: 95, size: 0 }],
  },
  // --- Space blockers: fans and waves ---
  {
    id: 'censer', hp: 26, radius: 9, sprite: 'censer', score: 800, drops: 3,
    emitters: [{ pattern: 'fan', every: 1.7, aim: true, count: 7, spread: 70, speed: 68 }],
  },
  {
    id: 'chorister', hp: 14, radius: 7, sprite: 'chorister', score: 500, drops: 2,
    emitters: [{ pattern: 'wave', every: 0.14, count: 2, spread: 80, freq: 0.28, speed: 80, size: 0 }],
  },
  // --- Challenge: tanky, strong telegraphed attacks ---
  {
    id: 'reliquary', hp: 110, radius: 13, sprite: 'reliquary', score: 3000, drops: 8,
    emitters: [
      { pattern: 'wall', every: 3.2, delay: 1, count: 22, gap: 4, aim: true, speed: 55, telegraph: 0.5, size: 1 },
      { pattern: 'ring', every: 2.4, delay: 2.2, count: 18, gap: 3, speed: 48, rot: 7, size: 2 },
    ],
  },

  // --- Stage 1 mid-boss: armed freighter ---
  {
    id: 'freighter', hp: 0, radius: 22, sprite: 'freighter', score: 30000, drops: 20, emitters: [],
    boss: {
      name: 'Frachter „Ferrovia“',
      phases: [
        {
          hp: 320, time: 28, y: 0.5, ampY: 55, freqY: 0.12,
          emitters: [
            { pattern: 'fan', every: 1.3, aim: true, count: 9, spread: 80, speed: 72 },
            { pattern: 'stream', every: 2.6, delay: 1.5, burst: 6, burstGap: 0.07, speed: 130, size: 0, telegraph: 0.4 },
          ],
        },
        {
          hp: 420, time: 32, y: 0.5, ampY: 70, freqY: 0.09, name: 'Ladungssturz',
          emitters: [
            { pattern: 'wave', every: 0.1, count: 3, spread: 110, freq: 0.22, speed: 78, size: 0, oy: -10 },
            { pattern: 'wall', every: 3.4, delay: 1.5, count: 22, gap: 4, aim: true, speed: 60, telegraph: 0.5 },
          ],
        },
      ],
    },
  },

  // --- Stage 1 boss: great gun platform ---
  {
    id: 'platform', hp: 0, radius: 28, sprite: 'platform', score: 100000, drops: 40, emitters: [],
    boss: {
      name: 'Geschützplattform „Bastion Ignis“',
      phases: [
        {
          hp: 520, time: 35, x: 0.8, y: 0.5, ampY: 50, freqY: 0.1, name: 'Vorhut-Batterien',
          emitters: [
            { pattern: 'aimed', every: 1.1, burst: 3, burstGap: 0.12, count: 5, spread: 30, speed: 100, size: 0, oy: -18 },
            { pattern: 'aimed', every: 1.1, delay: 0.95, burst: 3, burstGap: 0.12, count: 5, spread: 30, speed: 100, size: 0, oy: 18 },
            { pattern: 'fan', every: 2.2, delay: 1.2, angle: 180, count: 13, spread: 120, speed: 55, size: 2 },
          ],
        },
        {
          hp: 640, time: 40, x: 0.75, y: 0.5, ampY: 70, freqY: 0.08, name: 'Glutregen',
          emitters: [
            { pattern: 'ring', every: 0.22, count: 10, rot: 11, speed: 62, size: 1, color: 1 },
            { pattern: 'stream', every: 2.0, delay: 1, burst: 8, burstGap: 0.06, speed: 140, size: 0, telegraph: 0.35 },
          ],
        },
        {
          hp: 800, time: 50, x: 0.78, y: 0.5, ampY: 80, ampX: 20, freqY: 0.13, freqX: 0.07, name: 'Letzte Liturgie',
          emitters: [
            { pattern: 'wall', every: 2.6, count: 24, gap: 4, aim: true, speed: 62, telegraph: 0.45 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 120, freq: 0.3, speed: 85, size: 0, oy: -20 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 120, freq: -0.3, speed: 85, size: 0, oy: 20 },
            { pattern: 'fan', every: 1.8, delay: 0.9, aim: true, count: 5, spread: 24, speed: 120, color: 0, size: 2, acc: -30 },
          ],
        },
      ],
    },
  },
];

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(list.map((e) => [e.id, e]));
