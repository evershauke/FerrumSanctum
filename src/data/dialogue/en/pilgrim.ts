import type { Script } from '../types';

// Pilgrim · radio partner Mother Ysolde · guilt: stage 2 (placeholder).
export const PILGRIM: Script = {
  's1.start': [{ who: 'ysolde', text: 'The Synod has granted you the Long Rite. Few are offered mercy, child.' }],
  's2.end.pre': [{ who: 'boss', text: 'You ran, lieutenant. We held the line. Look what the line became.' }],
  's4.end.post': [{ who: 'ysolde', text: "I'm sorry, child. I told you there would be rest. There is, after a fashion." }],
};
