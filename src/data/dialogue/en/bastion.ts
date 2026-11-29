import type { Script } from '../types';

// Bastion · radio partner Castellan Oren · guilt: stage 3 (placeholder).
export const BASTION: Script = {
  's1.start': [{ who: 'oren', text: 'They gave you a ship. They gave my men a wall and a firing squad.' }],
  's3.end.pre': [{ who: 'oren', text: "I kept your walls standing. It's the only promise either of us kept." }],
  's4.end.post': [
    { who: 'oren', text: 'I forgive you. Can you still hear me?' },
    { who: 'oren', text: '…Can you?' },
  ],
};
