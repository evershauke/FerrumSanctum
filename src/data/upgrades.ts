import type { UpgradeDef } from '../sim/defs';

export const UPGRADES: UpgradeDef[] = [
  { id: 'spread', name: 'upgrade.spread.name', desc: 'upgrade.spread.desc', max: 2 },
  { id: 'rate', name: 'upgrade.rate.name', desc: 'upgrade.rate.desc', max: 1 },
  { id: 'lance', name: 'upgrade.lance.name', desc: 'upgrade.lance.desc', max: 2 },
  { id: 'drones', name: 'upgrade.drones.name', desc: 'upgrade.drones.desc', max: 2 },
  { id: 'bombs', name: 'upgrade.bombs.name', desc: 'upgrade.bombs.desc', max: 2 },
  { id: 'shield', name: 'upgrade.shield.name', desc: 'upgrade.shield.desc', max: 1 },
  { id: 'life', name: 'upgrade.life.name', desc: 'upgrade.life.desc', max: 9 },
];
