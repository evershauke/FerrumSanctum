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
];

export const PACKAGES: readonly PackageDef[] = [
  { id: 'martyr', name: 'pack.martyr', parts: ['rate', 'life'] },
  { id: 'watch', name: 'pack.watch', parts: ['shield', 'drones'], guard: true },
  { id: 'blessing', name: 'pack.blessing', parts: ['spread', 'bombs'] },
  { id: 'judgement', name: 'pack.judgement', parts: ['lance', 'shield'], guard: true },
  { id: 'choir', name: 'pack.choir', parts: ['drones', 'drones'] },
  { id: 'rites', name: 'pack.rites', parts: ['life', 'life', 'bombs'], guard: true },
  { id: 'storm', name: 'pack.storm', parts: ['spread', 'rate'] },
  { id: 'pyre', name: 'pack.pyre', parts: ['lance', 'lance'] },
  { id: 'censer', name: 'pack.censer', parts: ['spread', 'drones'] },
  { id: 'ward', name: 'pack.ward', parts: ['shield', 'shield'], guard: true },
  { id: 'penance', name: 'pack.penance', parts: ['lance', 'bombs'], guard: true },
];

/** Whether every part still fits on a ship that already took `have`. */
export function fits(have: Partial<Record<UpgradeId, number>>, parts: readonly UpgradeId[]): boolean {
  return parts.every((id) => (have[id] ?? 0) + parts.filter((x) => x === id).length <= UPGRADES.find((u) => u.id === id)!.max);
}
