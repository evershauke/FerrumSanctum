import type { Script } from '../types';

// Pilger · Funkpartnerin Mother Ysolde · Schuld: Stage 2 (Platzhalter).
export const PILGRIM: Script = {
  's1.start': [{ who: 'ysolde', text: 'Die Synode schenkt dir den Bußflug. Gnade wird nur wenigen zuteil, Kind.' }],
  's2.end.pre': [{ who: 'boss', text: 'Du bist geflohen, Leutnant. Wir hielten die Linie. Sieh, was aus ihr geworden ist.' }],
  's4.end.post': [{ who: 'ysolde', text: 'Es tut mir leid, Kind. Ich habe dir Ruhe versprochen. Die gibt es. Auf ihre Art.' }],
};
