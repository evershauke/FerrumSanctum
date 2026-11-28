import { ARMOR_START, BOMBS_PER_LIFE, FOCUS_SHOT_DMG, PLAYER_FOCUS_SPEED, PLAYER_SPEED, SHOT_DMG, SHOT_EVERY_TICKS, SHOT_EVERY_TICKS_FAST } from '../sim/tuning';

// Starting ship classes. Index 1 (Inquisitor) is the original ship and the balance baseline of the probes.
// Same upgrades for all; classes differ only in the start: speed, shot pattern, damage, armor and bombs.

export interface ShipClass {
  name: string;
  /** Three short lines for the selection card. */
  desc: string[];
  speed: number;
  focusSpeed: number;
  /** Normal-shot streams before spread upgrades (each upgrade adds 2). */
  streams: number;
  /** Ticks between volleys, without / with the fire-rate upgrade. */
  every: number;
  everyFast: number;
  shotDmg: number;
  focusDmg: number;
  /** Thick, slow-cadence shots with a bigger hitbox. */
  heavy: boolean;
  armor: number;
  bombs: number;
}

export const SHIP_CLASSES: ShipClass[] = [
  {
    name: 'PILGER', desc: ['1 SCHNELLER STRAHL', 'SEHR WENDIG', '3 BOMBEN'],
    speed: 180, focusSpeed: 115, streams: 1, every: 3, everyFast: 2, shotDmg: 1.5, focusDmg: 1.1, heavy: false, armor: 2, bombs: 3,
  },
  {
    name: 'INQUISITOR', desc: ['3ER-FÄCHER', 'AUSGEWOGEN', '2 BOMBEN'],
    speed: PLAYER_SPEED, focusSpeed: PLAYER_FOCUS_SPEED, streams: 3, every: SHOT_EVERY_TICKS, everyFast: SHOT_EVERY_TICKS_FAST,
    shotDmg: SHOT_DMG, focusDmg: FOCUS_SHOT_DMG, heavy: false, armor: ARMOR_START, bombs: BOMBS_PER_LIFE,
  },
  {
    name: 'BASTION', desc: ['SCHWERE GESCHOSSE', 'LANGSAM', '+1 PANZERUNG'],
    speed: 140, focusSpeed: 95, streams: 1, every: 6, everyFast: 5, shotDmg: 3.5, focusDmg: 2.25, heavy: true, armor: 3, bombs: 2,
  },
];
