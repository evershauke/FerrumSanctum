import type { UpgradeDef } from '../sim/defs';

export const UPGRADES: UpgradeDef[] = [
  { id: 'spread', name: 'Fächer der Buße', desc: 'Normalschuss +2 Ströme, breiter', max: 2 },
  { id: 'rate', name: 'Eiserne Litanei', desc: 'Feuerrate +33 %', max: 1 },
  { id: 'lance', name: 'Lanze des Zorns', desc: 'Fokusschuss +1 Bahn', max: 2 },
  { id: 'drones', name: 'Reliquien-Türmchen', desc: '+1 Begleitgeschütz', max: 2 },
  { id: 'bombs', name: 'Zweites Purgatio', desc: '+1 Bombe pro Leben', max: 2 },
  { id: 'shield', name: 'Gesegnete Panzerung', desc: 'Schild fängt 1 Treffer pro Leben ab', max: 1 },
  { id: 'life', name: 'Votivkerze', desc: '+1 Leben', max: 9 },
];
