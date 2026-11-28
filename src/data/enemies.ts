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

  // Fire drones: one hit, home in on the player, never shoot (pure movement pressure).
  { id: 'ember', hp: 1, radius: 4, sprite: 'ember', score: 60, popcorn: true, emitters: [] },
  // Crucible hauler: crawls across, sweeps a pink wave and bursts into embers when it dies.
  {
    id: 'smelter', hp: 55, radius: 11, sprite: 'smelter', score: 1800, drops: 5,
    split: { spawn: 'ember', n: 6, speed: 70 },
    emitters: [{ pattern: 'wave', every: 0.3, delay: 0.6, count: 2, spread: 90, freq: 0.25, speed: 66, size: 1 }],
  },

  // --- Stage 1 mid-boss: armed freighter ---
  {
    id: 'freighter', hp: 0, radius: 22, sprite: 'freighter', score: 30000, drops: 20, emitters: [],
    boss: {
      name: 'Frachter „Ferrovia“',
      phases: [
        {
          hp: 545, time: 32, y: 0.5, ampY: 55, freqY: 0.12,
          emitters: [
            { pattern: 'fan', every: 1.3, aim: true, count: 9, spread: 80, speed: 72 },
            { pattern: 'stream', every: 2.6, delay: 1.5, burst: 6, burstGap: 0.07, speed: 130, size: 0, telegraph: 0.4 },
          ],
        },
        {
          hp: 715, time: 36, y: 0.5, ampY: 70, freqY: 0.09, name: 'Ladungssturz',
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
          hp: 885, time: 38, x: 0.8, y: 0.5, ampY: 50, freqY: 0.1, name: 'Vorhut-Batterien',
          emitters: [
            { pattern: 'aimed', every: 1.1, burst: 3, burstGap: 0.12, count: 5, spread: 30, speed: 100, size: 0, oy: -18 },
            { pattern: 'aimed', every: 1.1, delay: 0.95, burst: 3, burstGap: 0.12, count: 5, spread: 30, speed: 100, size: 0, oy: 18 },
            { pattern: 'fan', every: 2.2, delay: 1.2, angle: 180, count: 13, spread: 120, speed: 55, size: 2 },
          ],
        },
        {
          hp: 1090, time: 44, x: 0.75, y: 0.5, ampY: 70, freqY: 0.08, name: 'Glutregen',
          emitters: [
            { pattern: 'ring', every: 0.22, count: 10, rot: 11, speed: 62, size: 1, color: 1 },
            { pattern: 'stream', every: 2.0, delay: 1, burst: 8, burstGap: 0.06, speed: 140, size: 0, telegraph: 0.35 },
          ],
        },
        {
          hp: 1360, time: 55, x: 0.78, y: 0.5, ampY: 80, ampX: 20, freqY: 0.13, freqX: 0.07, name: 'Letzte Liturgie',
          emitters: [
            { pattern: 'wall', every: 2.6, count: 24, gap: 5, aim: true, speed: 62, telegraph: 0.45 },
            { pattern: 'wave', every: 0.14, count: 2, spread: 120, freq: 0.3, speed: 85, size: 0, oy: -20 },
            { pattern: 'wave', every: 0.14, count: 2, spread: 120, freq: -0.3, speed: 85, size: 0, oy: 20 },
            { pattern: 'fan', every: 2.6, delay: 1.3, aim: true, count: 5, spread: 24, speed: 120, color: 0, size: 2, acc: -30 },
          ],
        },
      ],
    },
  },
  // ===== Stage 2: wreck field =====
  { id: 'wraith', hp: 3, radius: 6, sprite: 'wraith', score: 120, popcorn: true,
    emitters: [{ pattern: 'aimed', every: 2.6, delay: 0.8, speed: 85, size: 0 }] },
  // Fast and thin: a stream of single red bullets after a short glow.
  {
    id: 'lancer', hp: 14, radius: 8, sprite: 'lancer', score: 600, drops: 2,
    emitters: [{ pattern: 'stream', every: 2.4, delay: 0.8, burst: 5, burstGap: 0.08, speed: 135, size: 0, telegraph: 0.4 }],
  },
  // Drifting derelict: soaks shots, blocks space with slow violet half rings, sheds dead wraiths.
  {
    id: 'husk', hp: 45, radius: 12, sprite: 'husk', score: 1500, drops: 4,
    split: { spawn: 'wraith', n: 4, speed: 60, arc: 120 },
    emitters: [{ pattern: 'ring', every: 2.6, delay: 1.2, count: 12, arc: 180, gap: 3, rot: 15, speed: 40, size: 1 }],
  },
  // Boarding pod: dives in from an edge, snaps a short pink claw fan, leaves.
  {
    id: 'harpy', hp: 10, radius: 7, sprite: 'harpy', score: 450, drops: 1,
    emitters: [{ pattern: 'fan', every: 1.6, delay: 0.5, aim: true, count: 3, spread: 24, speed: 105, size: 0, telegraph: 0.25 }],
  },
  {
    id: 'bulwark', hp: 100, radius: 13, sprite: 'bulwark', score: 3000, drops: 8,
    emitters: [
      { pattern: 'wall', every: 3.4, delay: 1, count: 22, gap: 4, aim: true, speed: 55, telegraph: 0.5, size: 1 },
      { pattern: 'fan', every: 2.0, delay: 2, aim: true, count: 5, spread: 36, speed: 80, size: 2 },
    ],
  },
  {
    id: 'frigate', hp: 0, radius: 22, sprite: 'frigate', score: 40000, drops: 24, emitters: [],
    boss: {
      name: 'Fregatte „Mortifera“',
      phases: [
        {
          hp: 800, time: 36, x: 0.8, y: 0.5, ampY: 60, freqY: 0.1, name: 'Breitseite',
          emitters: [
            { pattern: 'fan', every: 1.5, aim: true, count: 9, spread: 90, speed: 68, size: 1 },
            { pattern: 'aimed', every: 2.2, delay: 1.1, burst: 4, burstGap: 0.1, count: 3, spread: 14, speed: 105, size: 0, telegraph: 0.35, oy: -12 },
          ],
        },
        {
          hp: 1000, time: 40, x: 0.78, y: 0.5, ampY: 70, freqY: 0.08, name: 'Rammbock',
          emitters: [
            { pattern: 'wall', every: 3.3, delay: 1.2, count: 22, gap: 4, aim: true, speed: 60, telegraph: 0.5, size: 1 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 100, freq: 0.24, speed: 78, size: 0, oy: -14 },
            { pattern: 'stream', every: 2.6, delay: 2, burst: 6, burstGap: 0.07, speed: 130, size: 0, telegraph: 0.4 },
          ],
        },
      ],
    },
  },
  {
    id: 'battlecruiser', hp: 0, radius: 30, sprite: 'battlecruiser', score: 120000, drops: 44, emitters: [],
    boss: {
      name: 'Schlachtkreuzer „Resurrectio“',
      phases: [
        {
          hp: 1100, time: 42, x: 0.8, y: 0.5, ampY: 55, freqY: 0.1, name: 'Erwachen',
          emitters: [
            { pattern: 'fan', every: 1.7, aim: true, count: 11, spread: 100, speed: 62, size: 2 },
            { pattern: 'aimed', every: 1.3, burst: 3, burstGap: 0.12, count: 5, spread: 30, speed: 100, size: 0, oy: -20 },
            { pattern: 'aimed', every: 1.3, delay: 0.65, burst: 3, burstGap: 0.12, count: 5, spread: 30, speed: 100, size: 0, oy: 20 },
          ],
        },
        {
          hp: 1300, time: 48, x: 0.76, y: 0.5, ampY: 75, freqY: 0.08, name: 'Kielholen',
          emitters: [
            { pattern: 'wall', every: 2.8, count: 24, gap: 4, aim: true, speed: 62, telegraph: 0.45 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 120, freq: 0.28, speed: 82, size: 0, oy: -22 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 120, freq: -0.28, speed: 82, size: 0, oy: 22 },
            { pattern: 'stream', every: 2.4, delay: 1.2, burst: 8, burstGap: 0.06, speed: 140, size: 0, telegraph: 0.35 },
            { pattern: 'ring', every: 0.9, delay: 0.5, count: 16, gap: 3, rot: 6, speed: 46, size: 1, color: 0 },
          ],
        },
        {
          hp: 1500, time: 55, x: 0.78, y: 0.5, ampY: 80, ampX: 18, freqY: 0.12, freqX: 0.07, name: 'Letzter Atem',
          emitters: [
            { pattern: 'ring', every: 0.38, count: 20, gap: 3, rot: 9, speed: 50, size: 2, telegraph: 0.3 },
            { pattern: 'ring', every: 0.38, delay: 0.19, count: 20, gap: 3, rot: -9, speed: 56, size: 1, color: 1 },
            { pattern: 'fan', every: 1.6, delay: 0.8, aim: true, count: 7, spread: 40, speed: 110, color: 0, size: 1, acc: -30 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 130, freq: 0.3, speed: 85, size: 0, color: 0, oy: -24 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 130, freq: -0.3, speed: 85, size: 0, color: 0, oy: 24 },
          ],
        },
      ],
    },
  },

  // ===== Stage 3: asteroid fortress =====
  { id: 'rock', hp: 4, radius: 8, sprite: 'rock', score: 80, popcorn: true, emitters: [] },
  {
    id: 'turret', hp: 20, radius: 8, sprite: 'turret', score: 700, drops: 2,
    emitters: [{ pattern: 'aimed', every: 1.4, burst: 2, burstGap: 0.12, count: 3, spread: 20, speed: 100, size: 0 }],
  },
  // Big rock: breaks into three small ones that fan out to the left.
  { id: 'boulder', hp: 26, radius: 12, sprite: 'boulder', score: 900, drops: 3, emitters: [],
    split: { spawn: 'rock', n: 3, speed: 72, arc: 80 } },
  // Mortar bunker on the rim: lobs big violet shells that slow down into drifting mines.
  {
    id: 'mortar', hp: 22, radius: 9, sprite: 'mortar', score: 800, drops: 2,
    emitters: [{ pattern: 'fan', every: 2.3, delay: 0.8, aim: true, count: 3, spread: 40, speed: 120, acc: -90, size: 2, color: 2, telegraph: 0.4 }],
  },
  {
    id: 'sentinel', hp: 130, radius: 13, sprite: 'sentinel', score: 3500, drops: 9,
    emitters: [
      { pattern: 'ring', every: 2.1, delay: 1, count: 14, gap: 3, rot: 8, speed: 46, size: 2 },
      { pattern: 'stream', every: 2.8, delay: 1.8, burst: 4, burstGap: 0.08, speed: 125, size: 0, telegraph: 0.35 },
    ],
  },
  {
    id: 'siege', hp: 0, radius: 24, sprite: 'siege', score: 50000, drops: 26, emitters: [],
    boss: {
      name: 'Belagerungspanzer „Murus Ferri“',
      phases: [
        {
          hp: 1000, time: 42, x: 0.8, y: 0.5, ampY: 60, freqY: 0.09, name: 'Mörserfeuer',
          emitters: [
            { pattern: 'fan', every: 1.3, aim: true, count: 7, spread: 60, speed: 75, size: 1 },
            { pattern: 'aimed', every: 2.0, delay: 1, burst: 4, burstGap: 0.1, count: 3, spread: 16, speed: 105, size: 0, telegraph: 0.35, oy: 14 },
            { pattern: 'ring', every: 2.6, delay: 1.6, count: 14, gap: 3, rot: 12, speed: 46, size: 2, oy: -10 },
          ],
        },
        {
          hp: 1200, time: 46, x: 0.78, y: 0.5, ampY: 70, ampX: 30, freqY: 0.08, freqX: 0.07, name: 'Walzenmarsch',
          emitters: [
            { pattern: 'wall', every: 2.6, count: 24, gap: 4, aim: true, speed: 62, telegraph: 0.45 },
            { pattern: 'wave', every: 0.11, count: 3, spread: 120, freq: 0.26, speed: 80, size: 0, oy: -16 },
            { pattern: 'stream', every: 2.4, delay: 1.2, burst: 7, burstGap: 0.07, speed: 135, size: 0, telegraph: 0.35, oy: 16 },
            { pattern: 'ring', every: 1.2, delay: 0.6, count: 16, gap: 3, rot: 8, speed: 46, size: 1, color: 1 },
          ],
        },
      ],
    },
  },
  {
    id: 'core', hp: 0, radius: 30, sprite: 'core', score: 150000, drops: 50, emitters: [],
    boss: {
      name: 'Festungskern „Cor Adamantis“',
      phases: [
        {
          hp: 1200, time: 44, x: 0.78, y: 0.5, ampY: 55, freqY: 0.09, name: 'Erster Ring',
          emitters: [
            { pattern: 'ring', every: 0.6, count: 18, gap: 3, rot: 10, speed: 48, size: 2, telegraph: 0.3 },
            { pattern: 'ring', every: 0.6, delay: 0.3, count: 18, gap: 3, rot: -10, speed: 56, size: 1, color: 1 },
            { pattern: 'stream', every: 2.4, delay: 1.5, burst: 6, burstGap: 0.07, speed: 135, size: 0, telegraph: 0.35 },
            { pattern: 'fan', every: 1.8, delay: 0.9, aim: true, count: 7, spread: 50, speed: 95, size: 1, color: 2, telegraph: 0.35 },
          ],
        },
        {
          hp: 1400, time: 50, x: 0.76, y: 0.5, ampY: 70, freqY: 0.08, name: 'Gegenläufig',
          emitters: [
            { pattern: 'ring', every: 0.5, count: 20, gap: 3, rot: 7, speed: 50, size: 2, oy: -16 },
            { pattern: 'ring', every: 0.5, delay: 0.25, count: 20, gap: 3, rot: -7, speed: 58, size: 1, color: 1, oy: 16 },
            { pattern: 'wall', every: 3.0, delay: 1, count: 24, gap: 5, aim: true, speed: 60, telegraph: 0.45, color: 0 },
          ],
        },
        {
          hp: 1600, time: 54, x: 0.78, y: 0.5, ampY: 75, ampX: 16, freqY: 0.11, freqX: 0.06, name: 'Geschützkranz',
          emitters: [
            { pattern: 'ring', every: 0.3, count: 20, gap: 3, rot: 8, speed: 46, size: 2 },
            { pattern: 'ring', every: 0.6, delay: 0.3, count: 16, gap: 3, rot: -12, speed: 60, size: 1, color: 1, oy: 14 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 120, freq: 0.3, speed: 84, size: 0, color: 0, oy: -22 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 120, freq: -0.3, speed: 84, size: 0, color: 0, oy: 22 },
            { pattern: 'fan', every: 1.6, delay: 0.8, aim: true, count: 7, spread: 36, speed: 105, color: 0, size: 1, telegraph: 0.35 },
          ],
        },
        {
          hp: 1800, time: 60, x: 0.8, y: 0.5, ampY: 80, ampX: 14, freqY: 0.12, freqX: 0.08, name: 'Kernschmelze',
          emitters: [
            { pattern: 'ring', every: 0.22, count: 24, gap: 4, rot: 9, speed: 46, size: 2, oy: -18 },
            { pattern: 'ring', every: 0.22, delay: 0.11, count: 24, gap: 4, rot: -9, speed: 52, size: 1, color: 1, oy: 18 },
            { pattern: 'wall', every: 2.6, delay: 0.8, count: 24, gap: 4, aim: true, speed: 62, telegraph: 0.45, color: 0 },
            { pattern: 'stream', every: 2.2, delay: 1.4, burst: 8, burstGap: 0.06, speed: 140, size: 0, telegraph: 0.35, color: 1 },
            { pattern: 'wave', every: 0.12, count: 2, spread: 140, freq: 0.3, speed: 80, size: 0, color: 0, oy: 0 },
          ],
        },
      ],
    },
  },

  // ===== Stage 4: cathedral ship =====
  { id: 'seraph', hp: 3, radius: 6, sprite: 'seraph', score: 150, popcorn: true,
    emitters: [{ pattern: 'aimed', every: 2.0, delay: 0.7, speed: 90, size: 0 }] },
  {
    id: 'gargoyle', hp: 18, radius: 8, sprite: 'gargoyle', score: 700, drops: 2,
    emitters: [
      { pattern: 'fan', every: 1.8, aim: true, count: 5, spread: 44, speed: 85, size: 1 },
      { pattern: 'aimed', every: 1.8, delay: 0.9, burst: 3, burstGap: 0.1, speed: 115, size: 0, telegraph: 0.3 },
    ],
  },
  // Hanging bell: every toll is a telegraphed double ring with one shared hole.
  {
    id: 'bell', hp: 70, radius: 11, sprite: 'bell', score: 2000, drops: 5,
    emitters: [
      { pattern: 'ring', every: 1.9, delay: 1, count: 20, gap: 4, rot: 11, speed: 52, size: 1, color: 1, telegraph: 0.45 },
      { pattern: 'ring', every: 1.9, delay: 1.2, count: 20, gap: 4, rot: 11, speed: 40, size: 0, color: 1 },
    ],
  },
  // Burning skull of a penitent: homes in fast and has to be shot down or dodged.
  { id: 'penitent', hp: 4, radius: 6, sprite: 'penitent', score: 200, popcorn: true, emitters: [] },
  {
    id: 'templar', hp: 150, radius: 13, sprite: 'templar', score: 4000, drops: 10,
    emitters: [
      { pattern: 'wall', every: 3.0, delay: 1, count: 24, gap: 4, aim: true, speed: 56, telegraph: 0.5, size: 1 },
      { pattern: 'ring', every: 1.2, delay: 2, count: 14, gap: 3, rot: 9, speed: 46, size: 2, color: 1 },
      { pattern: 'aimed', every: 1.6, delay: 1.5, count: 3, spread: 18, speed: 105, size: 0 },
    ],
  },
  {
    id: 'warden', hp: 0, radius: 26, sprite: 'warden', score: 60000, drops: 30, emitters: [],
    boss: {
      name: 'Wächter „Custos Aeternus“',
      phases: [
        {
          hp: 1000, time: 44, x: 0.8, y: 0.3, ampY: 40, freqY: 0.1, name: 'Obere Klinge',
          emitters: [
            { pattern: 'fan', every: 1.2, aim: true, count: 9, spread: 90, speed: 72, size: 1 },
            { pattern: 'wave', every: 0.1, count: 3, spread: 100, freq: 0.26, speed: 80, size: 0 },
            { pattern: 'stream', every: 2.4, delay: 1.2, burst: 6, burstGap: 0.07, speed: 135, size: 0, telegraph: 0.35, color: 2 },
          ],
        },
        {
          hp: 1200, time: 48, x: 0.8, y: 0.7, ampY: 40, freqY: 0.1, name: 'Untere Klinge',
          emitters: [
            { pattern: 'wall', every: 2.8, count: 24, gap: 4, aim: true, speed: 62, telegraph: 0.45 },
            { pattern: 'aimed', every: 1.0, burst: 3, burstGap: 0.1, count: 5, spread: 30, speed: 100, size: 0 },
            { pattern: 'ring', every: 0.8, delay: 0.4, count: 16, gap: 3, rot: 10, speed: 46, size: 2, color: 1 },
          ],
        },
        {
          hp: 1400, time: 52, x: 0.78, y: 0.5, ampY: 80, freqY: 0.09, name: 'Siegel des Wächters',
          emitters: [
            { pattern: 'ring', every: 0.38, count: 20, gap: 3, rot: 8, speed: 48, size: 2, oy: -18 },
            { pattern: 'ring', every: 0.38, delay: 0.19, count: 20, gap: 3, rot: -8, speed: 54, size: 1, color: 1, oy: 18 },
            { pattern: 'wall', every: 3.0, delay: 1, count: 24, gap: 4, aim: true, speed: 60, telegraph: 0.45, color: 0 },
          ],
        },
      ],
    },
  },
  {
    id: 'archon', hp: 0, radius: 32, sprite: 'archon', score: 250000, drops: 60, emitters: [],
    boss: {
      name: 'Archon „Imperator Cinerum“',
      phases: [
        {
          hp: 1400, time: 48, x: 0.8, y: 0.5, ampY: 60, freqY: 0.09, name: 'Erste Litanei',
          emitters: [
            { pattern: 'fan', every: 1.4, aim: true, count: 11, spread: 100, speed: 70, size: 1 },
            { pattern: 'aimed', every: 1.0, burst: 3, burstGap: 0.1, count: 5, spread: 30, speed: 100, size: 0, oy: -22 },
            { pattern: 'aimed', every: 1.0, delay: 0.5, burst: 3, burstGap: 0.1, count: 5, spread: 30, speed: 100, size: 0, oy: 22 },
            { pattern: 'ring', every: 0.9, delay: 0.5, count: 20, gap: 3, rot: 8, speed: 44, size: 2, color: 1 },
          ],
        },
        {
          hp: 1700, time: 54, x: 0.78, y: 0.5, ampY: 75, freqY: 0.08, name: 'Zweite Litanei',
          emitters: [
            { pattern: 'wall', every: 2.4, count: 24, gap: 4, aim: true, speed: 62, telegraph: 0.45 },
            { pattern: 'wave', every: 0.1, count: 3, spread: 130, freq: 0.28, speed: 82, size: 0, oy: -22 },
            { pattern: 'wave', every: 0.1, count: 3, spread: 130, freq: -0.28, speed: 82, size: 0, oy: 22 },
            { pattern: 'stream', every: 2.2, delay: 1.2, burst: 8, burstGap: 0.06, speed: 140, size: 0, telegraph: 0.35, color: 1 },
            { pattern: 'ring', every: 0.45, delay: 0.2, count: 20, gap: 3, rot: 9, speed: 44, size: 2, color: 1 },
          ],
        },
        {
          hp: 1900, time: 58, x: 0.78, y: 0.5, ampY: 80, ampX: 18, freqY: 0.11, freqX: 0.06, name: 'Dritte Litanei',
          emitters: [
            { pattern: 'ring', every: 0.22, count: 24, gap: 4, rot: 9, speed: 44, size: 2, oy: -18 },
            { pattern: 'ring', every: 0.22, delay: 0.11, count: 24, gap: 4, rot: -9, speed: 50, size: 1, color: 1, oy: 18 },
            { pattern: 'fan', every: 1.4, delay: 0.7, aim: true, count: 7, spread: 40, speed: 110, color: 0, size: 1, telegraph: 0.35 },
            { pattern: 'wall', every: 3.2, delay: 1.2, count: 24, gap: 4, aim: true, speed: 60, telegraph: 0.45, color: 0, size: 0 },
          ],
        },
        {
          hp: 2000, time: 62, x: 0.8, y: 0.5, ampY: 85, ampX: 14, freqY: 0.12, freqX: 0.08, name: 'Aschenes Requiem',
          emitters: [
            { pattern: 'ring', every: 0.18, count: 26, gap: 4, rot: 10, speed: 42, size: 2, oy: -20 },
            { pattern: 'ring', every: 0.18, delay: 0.09, count: 26, gap: 4, rot: -10, speed: 48, size: 1, color: 1, oy: 20 },
            { pattern: 'wave', every: 0.1, count: 3, spread: 140, freq: 0.3, speed: 84, size: 0, color: 0 },
            { pattern: 'wall', every: 2.4, delay: 0.8, count: 24, gap: 4, aim: true, speed: 62, telegraph: 0.45, color: 0 },
            { pattern: 'stream', every: 2.0, delay: 1.4, burst: 9, burstGap: 0.06, speed: 145, size: 0, telegraph: 0.35, color: 1 },
            { pattern: 'fan', every: 1.3, delay: 0.6, aim: true, count: 9, spread: 60, speed: 100, size: 1, color: 2, telegraph: 0.35 },
          ],
        },
      ],
    },
  },

];

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(list.map((e) => [e.id, e]));
