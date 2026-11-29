import type { Script } from '../types';

// Placeholder lines (docs/story.md).
export const COMMON: Script = {
  's1.end.pre': [{ who: 'boss', text: 'Another one sent to the Vigil? Turn back. The Rite does not end where they say.' }],
  's2.choir1': [{ who: 'choir', text: '…we remember you…' }],
  's3.choir1': [{ who: 'choir', text: 'Your guilt is sweet. Bring it closer.' }],
  's4.mid.pre': [{ who: 'boss', text: 'I was the last one they sent. I knelt. Do not kneel.' }],
  's4.end.pre': [{ who: 'boss', text: 'There is no forgiveness at the end of the Rite. There is only a throne, and it is always empty for long.' }],
  // Hidden ending (all three classes finished): the three penitents as voices in the choir.
  'end.choir': [
    { who: 'choir', text: 'I ran when the fleet fell.' },
    { who: 'choir', text: 'I burned Calyx because I was told to.' },
    { who: 'choir', text: 'I opened the gates to save my own.' },
    { who: 'choir', text: 'Now we are the iron. Send us the next one.' },
  ],
};
