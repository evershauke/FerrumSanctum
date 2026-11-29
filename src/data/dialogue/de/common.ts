import type { Script } from '../types';

// Placeholder lines (docs/story.md), German version written on its own, not translated word for word.
export const COMMON: Script = {
  's1.end.pre': [{ who: 'boss', text: 'Noch einer für die Vigil? Kehr um. Der Ritus endet nicht dort, wo sie es dir sagen.' }],
  's2.choir1': [{ who: 'choir', text: '…wir erinnern uns an dich…' }],
  's3.choir1': [{ who: 'choir', text: 'Deine Schuld schmeckt süß. Bring sie näher.' }],
  's4.mid.pre': [{ who: 'boss', text: 'Ich war der Letzte, den sie schickten. Ich bin niedergekniet. Knie nicht.' }],
  's4.end.pre': [{ who: 'boss', text: 'Am Ende des Ritus wartet keine Vergebung. Nur ein Thron. Und er bleibt nie lange leer.' }],
  // Hidden ending (all three classes finished): the three penitents as voices in the choir.
  'end.choir': [
    { who: 'choir', text: 'Ich bin geflohen, als die Flotte fiel.' },
    { who: 'choir', text: 'Ich habe Calyx verbrannt, weil man es mir befahl.' },
    { who: 'choir', text: 'Ich habe die Tore geöffnet, um die Meinen zu retten.' },
    { who: 'choir', text: 'Nun sind wir das Eisen. Schickt uns den Nächsten.' },
  ],
};
