import type { Script } from '../types';

// Bastion · Funkpartner Castellan Oren · Schuld: Stage 3 (Platzhalter).
export const BASTION: Script = {
  's1.start': [{ who: 'oren', text: 'Dir gaben sie ein Schiff. Meinen Männern eine Mauer und ein Erschießungskommando.' }],
  's3.end.pre': [{ who: 'oren', text: 'Ich habe deine Mauern gehalten. Das einzige Versprechen, das einer von uns gehalten hat.' }],
  's4.end.post': [
    { who: 'oren', text: 'Ich vergebe dir. Hörst du mich noch?' },
    { who: 'oren', text: '…Hörst du mich?' },
  ],
};
