import type { PackageDef, UpgradeDef, UpgradeId } from '../sim/defs';

/** Building blocks; the player only ever picks them as packages. */
export const UPGRADES: UpgradeDef[] = [
  { id: 'spread', desc: 'upgrade.spread.desc', max: 2 },
  { id: 'rate', desc: 'upgrade.rate.desc', max: 1 },
  { id: 'lance', desc: 'upgrade.lance.desc', desc2: 'upgrade.lance.desc2', max: 2 },
  { id: 'drones', desc: 'upgrade.drones.desc', desc2: 'upgrade.drones.desc2', max: 2 },
  { id: 'bombs', desc: 'upgrade.bombs.desc', max: 2 },
  { id: 'shield', desc: 'upgrade.shield.desc', desc2: 'upgrade.shield.desc2', max: 2 },
  { id: 'life', desc: 'upgrade.life.desc', desc2: 'upgrade.life.desc2', max: 9 },
  // Parts that change how the ship attacks, not how hard.
  { id: 'pierce', desc: 'upgrade.pierce.desc', desc2: 'upgrade.pierce.desc2', max: 2 },
  { id: 'seek', desc: 'upgrade.seek.desc', desc2: 'upgrade.seek.desc2', max: 2 },
  { id: 'flank', desc: 'upgrade.flank.desc', max: 1 },
  { id: 'laser', desc: 'upgrade.laser.desc', desc2: 'upgrade.laser.desc2', max: 2 },
];

// Every guard also carries some attack, so taking defence never feels like a lost pick.
export const PACKAGES: readonly PackageDef[] = [
  { id: 'martyr', name: 'pack.martyr', parts: ['rate', 'life'] },
  { id: 'watch', name: 'pack.watch', parts: ['shield', 'drones'], guard: true },
  { id: 'blessing', name: 'pack.blessing', parts: ['spread', 'bombs'] },
  { id: 'judgement', name: 'pack.judgement', parts: ['lance', 'shield'], guard: true },
  { id: 'choir', name: 'pack.choir', parts: ['drones', 'drones'] },
  { id: 'rites', name: 'pack.rites', parts: ['life', 'life', 'seek'], guard: true },
  { id: 'storm', name: 'pack.storm', parts: ['spread', 'rate'] },
  { id: 'pyre', name: 'pack.pyre', parts: ['lance', 'lance'] },
  { id: 'censer', name: 'pack.censer', parts: ['spread', 'drones'] },
  { id: 'ward', name: 'pack.ward', parts: ['shield', 'pierce'], guard: true },
  { id: 'penance', name: 'pack.penance', parts: ['flank', 'bombs'], guard: true },
  { id: 'swarm', name: 'pack.swarm', parts: ['seek', 'drones'] },
  { id: 'thorn', name: 'pack.thorn', parts: ['pierce', 'spread'] },
  { id: 'cross', name: 'pack.cross', parts: ['flank', 'rate'] },
  { id: 'sunbeam', name: 'pack.sunbeam', parts: ['laser', 'laser'] },
  { id: 'vigil', name: 'pack.vigil', parts: ['laser', 'shield'], guard: true },
];

/** Whether every part still fits on a ship that already took `have`. */
export function fits(have: Partial<Record<UpgradeId, number>>, parts: readonly UpgradeId[]): boolean {
  return parts.every((id) => (have[id] ?? 0) + parts.filter((x) => x === id).length <= UPGRADES.find((u) => u.id === id)!.max);
}
