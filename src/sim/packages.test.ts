import { expect, it } from 'vitest';
import { PACKAGES } from '../data/upgrades';
import type { PackageId } from './defs';
import { partsOf, Vow, World } from './world';

const defends = (id: PackageId, vows: number): boolean =>
  partsOf(PACKAGES.find((x) => x.id === id)!, vows).some((p) => p === 'shield' || p === 'life' || p === 'bombs');

it('always offers three different packages that still fit, at least one of them defensive', () => {
  const lefts = new Set<number>();
  for (let vows = 0; vows < 8; vows++) {
    for (let seed = 1; seed <= 300; seed++) {
      const w = new World(seed);
      w.setVows(vows);
      const offer: PackageId[] = [];
      for (let pick = 0; pick < 3; pick++) {
        w.offerUpgrades(offer);
        expect(new Set(offer).size).toBe(3);
        expect(offer.some((id) => defends(id, vows))).toBe(true);
        // Without the "no armor" vow it is always one of the three guards.
        if (!(vows & Vow.NoArmor)) expect(offer.some((id) => PACKAGES.find((x) => x.id === id)!.guard)).toBe(true);
        lefts.add(offer.findIndex((id) => defends(id, vows)));
        const p = w.player;
        w.chooseUpgrade(offer[(seed + pick) % 3]);
        expect(p.level).toBe(pick + 1);
        expect(p.drones <= 2 && p.spread <= 2 && p.lance <= 2 && p.rate <= 1).toBe(true);
      }
    }
  }
  expect(lefts.size).toBe(3); // the sure guard is not tied to one slot
});
