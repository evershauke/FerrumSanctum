import type { EnemyDef } from '../sim/defs';

// Enemy and boss registry. Stage timelines refer to these ids; sprite ids are drawn by render/atlas.ts.
const list: EnemyDef[] = [
  // --- Popcorn: one or two hits, come in swarms ---
  { id: 'mite', hp: 2, radius: 5, sprite: 'mite', score: 100, popcorn: true, emitters: [] },
  {
    id: 'mite_shooter', hp: 3, radius: 5, sprite: 'mite', score: 150, popcorn: true,
    emitters: [{ pattern: 'aimed', every: 1.6, delay: 0.6, speed: 75, size: 0 }],
  },
  // Chain twins: harmless alone, but the chain between a pair is lethal until one of them dies.
  { id: 'shackle', hp: 3, radius: 6, sprite: 'shackle', score: 150, popcorn: true, tether: true, emitters: [] },
  // --- Pressure: aimed bursts ---
  {
    id: 'gunner', hp: 26, radius: 8, sprite: 'gunner', score: 600, drops: 2,
    emitters: [{ pattern: 'aimed', every: 1.5, burst: 3, burstGap: 0.1, count: 3, spread: 16, speed: 95, size: 0 }],
  },
  // --- Space blockers: fans and waves ---
  {
    id: 'censer', hp: 36, radius: 9, sprite: 'censer', score: 800, drops: 3,
    emitters: [{ pattern: 'fan', every: 1.7, aim: true, count: 7, spread: 70, speed: 68 }],
  },
  {
    id: 'chorister', hp: 20, radius: 7, sprite: 'chorister', score: 500, drops: 2,
    emitters: [{ pattern: 'wave', every: 0.14, count: 2, spread: 80, freq: 0.28, speed: 80, size: 0 }],
  },
  // --- Challenge: tanky, strong telegraphed attacks ---
  {
    id: 'reliquary', hp: 140, radius: 13, sprite: 'reliquary', score: 3000, drops: 8,
    emitters: [
      { pattern: 'wall', every: 3.2, delay: 1, count: 22, gap: 4, aim: true, speed: 55, telegraph: 0.5, size: 1 },
      { pattern: 'ring', every: 2.4, delay: 2.2, count: 18, gap: 3, speed: 48, rot: 7, size: 2 },
    ],
  },

  // Fire drones: one hit, home in on the player, never shoot (pure movement pressure).
  { id: 'ember', hp: 1, radius: 4, sprite: 'ember', score: 60, popcorn: true, emitters: [] },
  // Crucible hauler: crawls across, sweeps a pink wave and bursts into embers when it dies.
  {
    id: 'smelter', hp: 70, radius: 11, sprite: 'smelter', score: 1800, drops: 5,
    split: { spawn: 'ember', n: 6, speed: 70 },
    emitters: [{ pattern: 'wave', every: 0.3, delay: 0.6, count: 2, spread: 90, freq: 0.25, speed: 66, size: 1 }],
  },

  // --- Stage 1 mid-boss: armed freighter ---
  {
    id: 'freighter', hp: 0, radius: 22, sprite: 'freighter', score: 30000, drops: 20, emitters: [],
    boss: {
      name: 'boss.freighter.name',
      phases: [
        {
          hp: 500, time: 24, y: 0.5, ampY: 55, freqY: 0.12,
          emitters: [
            // Forge language of the stage 1 bosses: slag shells that burst into three.
            { pattern: 'fan', every: 1.2, aim: true, count: 5, spread: 80, speed: 76, size: 2, trick: 'burst', fuse: 1.1 },
            { pattern: 'stream', every: 2.6, delay: 1.5, burst: 6, burstGap: 0.07, speed: 130, size: 0, telegraph: 0.4 },
          ],
        },
        {
          hp: 650, time: 28, y: 0.5, ampY: 70, freqY: 0.09, name: 'boss.freighter.p1',
          emitters: [
            { pattern: 'wave', every: 0.1, count: 3, spread: 110, freq: 0.22, speed: 78, size: 0, oy: -10 },
            { pattern: 'wall', every: 3.4, delay: 1.5, count: 22, gap: 4, aim: true, speed: 60, telegraph: 0.5 },
            { pattern: 'fan', every: 6.8, delay: 3.2, aim: true, count: 7, spread: 116, speed: 62, size: 2, color: 2, trick: 'burst', fuse: 1.4, telegraph: 0.5 },
          ],
        },
      ],
    },
  },

  // --- Stage 1 boss: great gun platform ---
  {
    id: 'platform', hp: 0, radius: 28, sprite: 'platform', score: 100000, drops: 40, emitters: [],
    boss: {
      name: 'boss.platform.name',
      phases: [
        {
          hp: 500, time: 28, x: 0.8, y: 0.5, ampY: 50, freqY: 0.1, name: 'boss.platform.p1',
          emitters: [
            // Opening: slag broadside. Only heavy shells in a slow boom-boom (upper muzzle, lower muzzle); the two fans
            // interleave, so wait for the burst and step through the splinters. The violet shell hunts the ship.
            { pattern: 'fan', every: 2.4, angle: 180, count: 6, spread: 125, speed: 66, size: 2, trick: 'burst', fuse: 1.5, telegraph: 0.4, oy: -18 },
            { pattern: 'fan', every: 2.4, delay: 1.6, angle: 180, count: 5, spread: 100, speed: 66, size: 2, trick: 'burst', fuse: 1.5, telegraph: 0.4, oy: 18 },
            { pattern: 'fan', every: 2.4, delay: 1.0, aim: true, count: 1, speed: 96, size: 2, color: 2, trick: 'burst', fuse: 0.9 },
          ],
        },
        {
          hp: 620, time: 32, x: 0.75, y: 0.5, ampY: 70, freqY: 0.08, name: 'boss.platform.p2',
          emitters: [
            { pattern: 'ring', every: 0.42, count: 12, rot: 8, speed: 55, size: 1, color: 1, start: 32 },
            { pattern: 'fan', every: 1.7, delay: 1, aim: true, count: 5, spread: 64, speed: 100, size: 2, color: 0, trick: 'burst', fuse: 0.9, telegraph: 0.35 },
          ],
        },
        {
          hp: 760, time: 38, x: 0.78, y: 0.5, ampY: 80, ampX: 20, freqY: 0.13, freqX: 0.07, name: 'boss.platform.p3',
          emitters: [
            { pattern: 'wall', every: 2.6, count: 24, gap: 6, aim: true, speed: 62, telegraph: 0.45 },
            { pattern: 'fan', every: 5.2, delay: 1.3, aim: true, count: 7, spread: 126, speed: 66, size: 2, color: 2, trick: 'burst', fuse: 1.5, telegraph: 0.45 },
            { pattern: 'wave', every: 0.16, count: 2, spread: 120, freq: 0.3, speed: 85, size: 0 },
            { pattern: 'beam', every: 4.2, delay: 2, aim: true, warn: 1.2, hold: 0.8, speed: 0 },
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
  // Aegis bearer: its shield line behind it swallows your shots; shoot the bearer first.
  {
    id: 'aegis', hp: 34, radius: 11, sprite: 'aegis', score: 1500, drops: 4, shield: true,
    emitters: [{ pattern: 'aimed', every: 2.2, delay: 1, count: 2, spread: 10, speed: 78, size: 1 }],
  },
  {
    id: 'bulwark', hp: 100, radius: 13, sprite: 'bulwark', score: 3000, drops: 8,
    emitters: [
      { pattern: 'wall', every: 3.4, delay: 1, count: 22, gap: 4, aim: true, speed: 55, telegraph: 0.5, size: 1 },
      { pattern: 'fan', every: 2.0, delay: 2, aim: true, count: 5, spread: 36, speed: 80, size: 2 },
    ],
  },
  // Derelict mine: harmless while it drifts, answers with a slow ring (hole towards the ship) when shot.
  {
    id: 'mine', hp: 7, radius: 7, sprite: 'mine', score: 260, popcorn: true, emitters: [],
    deathShot: { pattern: 'ring', every: 1, count: 12, gap: 3, speed: 52, size: 1 },
  },
  // Reliquary shrine: shots glance off the closed lid; it glows, opens, answers with one claw fan and shuts again.
  {
    id: 'casket', hp: 8, radius: 9, sprite: 'casket', score: 300, popcorn: true, drops: 1,
    shutter: { closed: 1.2, open: 1.6, sprite: 'casket_open' },
    // The cooldown only runs while open, so `every` = the open time gives exactly one volley per opening.
    emitters: [{ pattern: 'fan', every: 1.6, delay: 0.5, aim: true, count: 3, spread: 44, speed: 75, size: 1, telegraph: 0.35 }],
  },
  {
    id: 'frigate', hp: 0, radius: 22, sprite: 'frigate', score: 40000, drops: 24, emitters: [],
    boss: {
      name: 'boss.frigate.name',
      phases: [
        {
          hp: 650, time: 26, x: 0.8, y: 0.5, ampY: 60, freqY: 0.1, name: 'boss.frigate.p1',
          emitters: [
            // Language of the stage 2 bosses: dead metal that brakes, hangs, then wakes up and comes for the ship.
            { pattern: 'fan', every: 1.5, aim: true, count: 7, spread: 100, speed: 120, acc: -100, size: 1, color: 2, trick: 'wake', fuse: 1.1, wake: 80 },
            { pattern: 'aimed', every: 2.0, delay: 1.1, burst: 4, burstGap: 0.1, count: 3, spread: 14, speed: 105, size: 0, telegraph: 0.35, oy: -12 },
          ],
        },
        {
          hp: 800, time: 30, x: 0.78, y: 0.5, ampY: 70, freqY: 0.08, name: 'boss.frigate.p2',
          emitters: [
            { pattern: 'spokes', every: 1.5, delay: 0.8, count: 1, aim: true, len: 8, speed: 145, size: 1, color: 0, telegraph: 0.4 },
            { pattern: 'fan', every: 1.1, delay: 0.3, aim: true, count: 13, spread: 100, speed: 84, size: 1, oy: -12 },
            { pattern: 'ring', every: 2.0, delay: 0.7, count: 12, gap: 3, rot: 12, speed: 96, acc: -80, size: 2, trick: 'wake', fuse: 1.2, wake: 64, oy: 12 },
            { pattern: 'aimed', every: 1.6, delay: 1.0, burst: 4, burstGap: 0.08, count: 3, spread: 18, speed: 120, size: 0, oy: 10 },
          ],
        },
      ],
    },
  },
  {
    id: 'battlecruiser', hp: 0, radius: 30, sprite: 'battlecruiser', score: 120000, drops: 44, emitters: [],
    boss: {
      name: 'boss.battlecruiser.name',
      phases: [
        {
          hp: 750, time: 30, x: 0.8, y: 0.5, ampY: 55, freqY: 0.1, name: 'boss.battlecruiser.p1',
          emitters: [
            // Opening: dead fleet. Nothing but wreckage: a wide crescent is thrown, hangs, turns red and closes on the
            // ship; then a second, deeper one. Rhythm throw - hang - rush: wait, then break out in one long move.
            { pattern: 'fan', every: 2.8, angle: 180, count: 13, spread: 140, speed: 130, acc: -100, size: 1, color: 2, trick: 'wake', fuse: 1.3, wake: 74, telegraph: 0.4 },
            { pattern: 'fan', every: 2.8, delay: 1.8, angle: 180, count: 8, spread: 84, speed: 170, acc: -125, size: 2, color: 2, trick: 'wake', fuse: 1.35, wake: 74 },
          ],
        },
        {
          hp: 880, time: 34, x: 0.76, y: 0.5, ampY: 75, freqY: 0.08, name: 'boss.battlecruiser.p2',
          emitters: [
            { pattern: 'wall', every: 2.7, count: 24, gap: 4, aim: true, speed: 64, telegraph: 0.45 },
            { pattern: 'ring', every: 5.4, delay: 1.35, count: 12, speed: 110, acc: -90, size: 2, trick: 'wake', fuse: 1.2, wake: 70, telegraph: 0.45 },
            { pattern: 'wave', every: 0.13, count: 2, spread: 120, freq: 0.27, speed: 82, size: 0, oy: -22 },
            { pattern: 'stream', every: 2.2, delay: 1.1, burst: 7, burstGap: 0.06, speed: 140, size: 0, telegraph: 0.35, oy: 22 },
            { pattern: 'ring', every: 1.4, delay: 0.5, count: 16, gap: 3, rot: 8, speed: 46, size: 1, color: 1 },
          ],
        },
        {
          hp: 1000, time: 40, x: 0.78, y: 0.5, ampY: 80, ampX: 18, freqY: 0.12, freqX: 0.07, name: 'boss.battlecruiser.p3',
          emitters: [
            { pattern: 'ring', every: 0.38, count: 20, gap: 3, rot: 9, speed: 50, size: 1, telegraph: 0.3, start: 34 },
            { pattern: 'beam', every: 5.0, delay: 2, warn: 1.1, hold: 0.9, speed: 0, oy: -30 },
            { pattern: 'beam', every: 5.0, delay: 2, warn: 1.1, hold: 0.9, speed: 0, oy: 30 },
            { pattern: 'fan', every: 1.7, delay: 0.8, aim: true, count: 5, spread: 80, speed: 125, acc: -105, color: 2, size: 1, trick: 'wake', fuse: 1.1, wake: 105, telegraph: 0.35 },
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
  // Blasting charge: drifts after the ship without firing; shot, it bursts into a star of shrapnel arms (kill it early, at range).
  { id: 'charge', hp: 5, radius: 7, sprite: 'charge', score: 240, popcorn: true, emitters: [],
    deathShot: { pattern: 'spokes', every: 1, count: 6, len: 3, speed: 70, size: 1, color: 0 } },
  // Ore crusher: crawls along the top or bottom edge and dumps short pink gravel streams straight across the screen (slip between them).
  { id: 'crusher', hp: 18, radius: 8, sprite: 'crusher', score: 600, drops: 2,
    emitters: [{ pattern: 'stream', every: 0.6, delay: 0.4, burst: 5, burstGap: 0.07, aim: false, angle: 90, speed: 110, size: 1, color: 1 }] },
  { id: 'crusher_up', hp: 18, radius: 8, sprite: 'crusher', score: 600, drops: 2,
    emitters: [{ pattern: 'stream', every: 0.6, delay: 0.4, burst: 5, burstGap: 0.07, aim: false, angle: 270, speed: 110, size: 1, color: 1 }] },
  // Drill ram: takes position at the edge, glows, then bores along the line to where the ship was (never shoots).
  { id: 'borer', hp: 10, radius: 9, sprite: 'borer', score: 400, popcorn: true, drops: 1, emitters: [] },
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
      name: 'boss.siege.name',
      phases: [
        {
          hp: 950, time: 30, x: 0.8, y: 0.5, ampY: 60, freqY: 0.09, name: 'boss.siege.p1',
          emitters: [
            { pattern: 'fan', every: 1.1, aim: true, count: 9, spread: 70, speed: 75, size: 1 },
            { pattern: 'aimed', every: 2.0, delay: 1, burst: 4, burstGap: 0.1, count: 3, spread: 16, speed: 105, size: 0, telegraph: 0.35, oy: 14 },
            // Language of the stage 3 bosses: shots that ring off the fortress walls (top and bottom edge).
            { pattern: 'fan', every: 2.6, delay: 1.6, aim: true, angle: 140, count: 5, spread: 36, speed: 88, size: 1, color: 2, trick: 'ricochet' },
            { pattern: 'fan', every: 2.6, delay: 2.9, aim: true, angle: 220, count: 5, spread: 36, speed: 88, size: 1, color: 2, trick: 'ricochet' },
          ],
        },
        {
          hp: 1150, time: 34, x: 0.78, y: 0.5, ampY: 70, ampX: 30, freqY: 0.08, freqX: 0.07, name: 'boss.siege.p2',
          emitters: [
            { pattern: 'wall', every: 2.6, count: 24, gap: 4, aim: true, speed: 62, telegraph: 0.45 },
            { pattern: 'fan', every: 5.2, delay: 1.3, aim: true, angle: 140, count: 9, spread: 56, speed: 90, size: 1, color: 2, trick: 'ricochet', telegraph: 0.45 },
            { pattern: 'fan', every: 5.2, delay: 3.9, aim: true, angle: 220, count: 9, spread: 56, speed: 90, size: 1, color: 2, trick: 'ricochet', telegraph: 0.45 },
            { pattern: 'fan', every: 1.5, delay: 0.8, aim: true, count: 7, spread: 64, speed: 122, acc: -75, size: 2, color: 1, telegraph: 0.35, oy: -16 },
            { pattern: 'stream', every: 2.2, delay: 1.1, burst: 7, burstGap: 0.07, speed: 138, size: 0, telegraph: 0.35, oy: 16 },
            { pattern: 'ring', every: 1.15, delay: 0.5, count: 18, gap: 3, rot: 9, speed: 48, size: 1, color: 1 },
          ],
        },
      ],
    },
  },
  {
    id: 'core', hp: 0, radius: 30, sprite: 'core', score: 150000, drops: 50, emitters: [],
    boss: {
      name: 'boss.core.name',
      phases: [
        {
          hp: 1020, time: 32, x: 0.78, y: 0.5, ampY: 55, freqY: 0.09, name: 'boss.core.p1',
          emitters: [
            { pattern: 'ring', every: 0.7, count: 18, gap: 3, rot: 10, speed: 48, size: 2, telegraph: 0.3, start: 34 },
            // Two gun pods circle the core and snap aimed bursts from wherever they are.
            { pattern: 'aimed', every: 1.5, delay: 1, burst: 3, burstGap: 0.1, count: 3, spread: 18, speed: 100, size: 0, orbit: { r: 44, at: 90, speed: 40 } },
            { pattern: 'aimed', every: 1.5, delay: 1.75, burst: 3, burstGap: 0.1, count: 3, spread: 18, speed: 100, size: 0, orbit: { r: 44, at: 270, speed: 40 } },
            { pattern: 'fan', every: 3.6, delay: 0.9, aim: true, angle: 140, count: 7, spread: 40, speed: 104, size: 1, color: 1, trick: 'ricochet', telegraph: 0.35 },
            { pattern: 'fan', every: 3.6, delay: 2.7, aim: true, angle: 220, count: 7, spread: 40, speed: 104, size: 1, color: 1, trick: 'ricochet', telegraph: 0.35 },
          ],
        },
        {
          hp: 1150, time: 36, x: 0.76, y: 0.5, ampY: 70, freqY: 0.08, name: 'boss.core.p2',
          emitters: [
            { pattern: 'ring', every: 0.5, count: 20, gap: 3, rot: 7, speed: 50, size: 2, start: 34 },
            { pattern: 'spokes', every: 0.6, delay: 0.3, count: 4, len: 4, rot: -13, speed: 62, size: 1, color: 1, oy: 16 },
            { pattern: 'wall', every: 3.0, delay: 1, count: 24, gap: 5, aim: true, speed: 60, telegraph: 0.45, color: 0 },
            { pattern: 'fan', every: 6, delay: 2.5, aim: true, angle: 140, count: 7, spread: 46, speed: 86, size: 1, color: 0, trick: 'ricochet', telegraph: 0.45 },
            { pattern: 'fan', every: 6, delay: 5.5, aim: true, angle: 220, count: 7, spread: 46, speed: 86, size: 1, color: 0, trick: 'ricochet', telegraph: 0.45 },
          ],
        },
        {
          hp: 1250, time: 42, x: 0.8, y: 0.5, ampY: 45, ampX: 14, freqY: 0.12, freqX: 0.08, name: 'boss.core.p4',
          emitters: [
            // Pinwheel: four circling pods spray straight outward; move along with the arms.
            { pattern: 'fan', every: 0.2, delay: 1, count: 2, spread: 10, speed: 58, size: 1, color: 1, orbit: { r: 44, at: 0, speed: 28 } },
            { pattern: 'fan', every: 0.2, delay: 1, count: 2, spread: 10, speed: 58, size: 1, color: 2, orbit: { r: 44, at: 90, speed: 28 } },
            { pattern: 'fan', every: 0.2, delay: 1, count: 2, spread: 10, speed: 58, size: 1, color: 1, orbit: { r: 44, at: 180, speed: 28 } },
            { pattern: 'fan', every: 0.2, delay: 1, count: 2, spread: 10, speed: 58, size: 1, color: 2, orbit: { r: 44, at: 270, speed: 28 } },
            { pattern: 'beam', every: 4.0, delay: 1.5, aim: true, count: 3, spread: 52, warn: 1.1, hold: 0.9, speed: 0 },
            { pattern: 'stream', every: 2.2, delay: 1.4, burst: 8, burstGap: 0.06, speed: 140, size: 0, telegraph: 0.35, color: 1 },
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
  // Ram angel: takes position, glows, then charges where the ship was (use with path 'ram').
  { id: 'cherub', hp: 9, radius: 8, sprite: 'cherub', score: 350, popcorn: true, emitters: [] },
  // Acolyte: candle bearers in pairs near the top and bottom edge; their light chain is a curtain with a gap at one end.
  { id: 'acolyte', hp: 6, radius: 7, sprite: 'acolyte', score: 300, popcorn: true, drops: 1, tether: true, emitters: [] },
  {
    id: 'warden', hp: 0, radius: 26, sprite: 'warden', score: 60000, drops: 30, emitters: [],
    boss: {
      name: 'boss.warden.name',
      phases: [
        {
          hp: 800, time: 30, x: 0.8, y: 0.3, ampY: 40, freqY: 0.1, name: 'boss.warden.p1',
          emitters: [
            // Language of the stage 4 bosses: bullets that weave like swung incense; volleys braid.
            { pattern: 'fan', every: 1.15, aim: true, count: 9, spread: 90, speed: 80, size: 1, turn: 95, trick: 'sway', fuse: 0.8 },
            { pattern: 'wave', every: 0.13, count: 3, spread: 100, freq: 0.26, speed: 80, size: 0 },
            { pattern: 'stream', every: 1.9, delay: 1.2, burst: 6, burstGap: 0.07, speed: 145, size: 0, telegraph: 0.35, color: 2 },
          ],
        },
        {
          hp: 1120, time: 36, x: 0.78, y: 0.5, ampY: 80, freqY: 0.09, name: 'boss.warden.p3',
          emitters: [
            { pattern: 'ring', every: 0.48, count: 20, gap: 3, rot: 8, speed: 48, size: 2, start: 30, turn: 95, trick: 'sway', fuse: 0.8 },
            { pattern: 'ring', every: 0.48, delay: 0.24, count: 20, gap: 3, rot: -8, speed: 54, size: 1, color: 1, start: 30, turn: 95, trick: 'sway', fuse: 0.8 },
            { pattern: 'beam', every: 3.6, delay: 1.5, aim: true, count: 2, spread: 34, warn: 1.1, hold: 1.2, speed: 0 },
          ],
        },
      ],
    },
  },
  {
    // Final guardian when an earlier victory is stored: drawn as that ship, flies its path (see sim/heir.ts).
    id: 'heir', hp: 0, radius: 15, sprite: 'pontifex', score: 300000, drops: 60, emitters: [],
    boss: {
      name: 'boss.heir.name',
      phases: [
        {
          hp: 640, time: 32, name: 'boss.heir.p1',
          emitters: [
            { pattern: 'fan', every: 1.1, aim: true, count: 7, spread: 70, speed: 78, size: 1 },
            { pattern: 'wall', every: 3.6, delay: 2, count: 24, gap: 5, aim: true, speed: 60, telegraph: 0.45 },
            { pattern: 'aimed', every: 2.0, delay: 1.2, burst: 3, burstGap: 0.1, count: 3, spread: 18, speed: 105, size: 0, color: 2 },
          ],
        },
      ],
    },
  },
  {
    id: 'pontifex', hp: 0, radius: 32, sprite: 'pontifex', score: 250000, drops: 60, emitters: [],
    boss: {
      name: 'boss.pontifex.name',
      phases: [
        {
          hp: 980, time: 34, x: 0.8, y: 0.5, ampY: 60, freqY: 0.09, name: 'boss.pontifex.p1',
          emitters: [
            // Opening: two swung censers. Unbroken braided ribbons that wag slowly up and down (glide along with them);
            // every toll adds a braided red arc aimed at the ship.
            { pattern: 'wave', every: 0.17, count: 1, spread: 80, freq: 0.19, speed: 68, size: 1, color: 1, turn: 80, trick: 'sway', fuse: 0.7, oy: -28 },
            { pattern: 'wave', every: 0.17, count: 1, spread: 80, freq: -0.19, speed: 68, size: 1, color: 2, turn: 80, trick: 'sway', fuse: 0.7, oy: 28 },
            { pattern: 'fan', every: 2.0, delay: 1.8, aim: true, count: 9, spread: 100, speed: 80, size: 2, color: 0, turn: 95, trick: 'sway', fuse: 0.8, telegraph: 0.45 },
            { pattern: 'aimed', every: 1.7, delay: 2.6, burst: 3, burstGap: 0.09, speed: 125, size: 0, color: 0, telegraph: 0.35 },
          ],
        },
        {
          hp: 1300, time: 40, x: 0.78, y: 0.5, ampY: 20, ampX: 0, freqY: 0.11, freqX: 0.06, name: 'boss.pontifex.p2',
          emitters: [
            { pattern: 'ring', every: 0.4, count: 24, gap: 4, rot: 9, speed: 44, size: 1, start: 36, turn: 95, trick: 'sway', fuse: 0.8 },
            { pattern: 'fan', every: 0.95, delay: 0.7, aim: true, count: 9, spread: 56, speed: 122, color: 0, size: 1, telegraph: 0.35 },
            // The final verdict: walls whose gap sits where the ship was, on top of the cross and the braids.
            { pattern: 'wall', every: 4.6, delay: 3, count: 24, gap: 5, aim: true, speed: 62, size: 1, color: 2, telegraph: 0.5 },
            // Cross of light: four lances that turn together, one way and then back.
            { pattern: 'beam', every: 9, delay: 2, angle: 207, count: 4, spread: 270, turn: 10, warn: 1.4, hold: 3, speed: 0 },
            { pattern: 'beam', every: 9, delay: 6.5, angle: 153, count: 4, spread: 270, turn: -10, warn: 1.4, hold: 3, speed: 0 },
            // The ring holes point at the ship; this sweeping spray makes the player weave inside them.
            { pattern: 'wave', every: 0.16, count: 2, spread: 90, freq: 0.3, speed: 82, size: 0, color: 0 },
          ],
        },
        {
          hp: 1550, time: 44, x: 0.8, y: 0.5, ampY: 85, ampX: 14, freqY: 0.12, freqX: 0.08, name: 'boss.pontifex.p4',
          emitters: [
            { pattern: 'ring', every: 0.18, count: 26, gap: 4, rot: 10, speed: 42, size: 1, start: 36, turn: 50, trick: 'sway', fuse: 0.8 },
            { pattern: 'ring', every: 0.18, delay: 0.09, count: 26, gap: 4, rot: -10, speed: 48, size: 1, color: 1, start: 36 },
            { pattern: 'wave', every: 0.1, count: 3, spread: 140, freq: 0.3, speed: 84, size: 0, color: 0 },
            { pattern: 'beam', every: 4.4, delay: 2, angle: 145, turn: 8, warn: 1.2, hold: 2.0, speed: 0 },
            { pattern: 'beam', every: 4.4, delay: 2, angle: 215, turn: -8, warn: 1.2, hold: 2.0, speed: 0 },
            { pattern: 'fan', every: 0.9, delay: 0.6, aim: true, count: 11, spread: 74, speed: 112, size: 1, color: 2, telegraph: 0.35 },
            { pattern: 'wall', every: 3.4, delay: 2.6, count: 24, gap: 5, aim: true, speed: 66, size: 1, color: 2, telegraph: 0.5 },
          ],
        },
      ],
    },
  },

];

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(list.map((e) => [e.id, e]));
