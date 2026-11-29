import type { Script } from '../types';

// Placeholder lines (docs/story.md), not final text. A slot plays the common lines first, then the class's own.
export const COMMON: Script = {
  's1.mid.pre': [{ who: 'boss', text: 'Freighter Ferrovia. I carry ore from the ashes of Calyx. You will not pass.' }],
  's1.mid.post': [{ who: 'boss', text: 'The cargo … it still whispers. Can you not hear it?' }],
  's1.end.pre': [{ who: 'boss', text: 'Another one sent to the Vigil? Turn back. The Rite does not end where they say.' }],
  's1.end.post': [{ who: 'boss', text: 'Then fly on. I did warn you.' }],
  's2.choir1': [{ who: 'choir', text: '…we remember you…' }],
  's2.mid.pre': [{ who: 'boss', text: 'Frigate Mortifera holding position. No one relieved us. No one will.' }],
  's2.mid.post': [{ who: 'choir', text: '…one more name … yours is already written down…' }],
  's2.end.pre': [{ who: 'boss', text: 'The wreck wakes. We lay here waiting, penitent.' }],
  's2.end.post': [{ who: 'boss', text: 'Quiet at last … No. The iron will not let us go.' }],
  's3.choir1': [{ who: 'choir', text: 'Your guilt is sweet. Bring it closer.' }],
  's3.mid.pre': [{ who: 'boss', text: 'I was a penitent like you. Now I am a wall. Walls let no one through.' }],
  's3.mid.post': [{ who: 'boss', text: 'The wall falls. Why does it feel like mercy?' }],
  's3.end.pre': [{ who: 'boss', text: 'This is the heart of the fortress. Here the iron is stored. Here it waits for you.' }],
  's3.end.post': [{ who: 'choir', text: 'Closer. Only one step left. The Vigil has already opened its gates.' }],
  's4.choir1': [{ who: 'choir', text: 'We are all here. Every one they ever sent.' }],
  's4.mid.pre': [{ who: 'boss', text: 'I was the last one they sent. I knelt. Do not kneel.' }],
  's4.mid.post': [{ who: 'boss', text: 'You still stand. Good. Or terrible. He waits for one who stays standing.' }],
  's4.end.pre': [
    { who: 'boss', text: 'Come closer. You have flown far, and I have waited long.' },
    { who: 'boss', text: 'There is no forgiveness at the end of the Rite. There is only a throne, and it is never empty for long.' },
  ],
  's4.end.post': [
    { who: 'boss', text: 'I was a penitent. I killed the one who sat here before me. As you have now.' },
    { who: 'boss', text: 'The Rite seeks no one pure. It seeks the next one. Thank you.' },
    { who: 'choir', text: 'The iron receives you. Your vow is fulfilled.' },
  ],
  'choir.graze': [{ who: 'choir', text: '…so close … you let our teeth brush you. We like that.' }],
  'choir.bomb': [{ who: 'choir', text: '…you burn it all. What are you afraid to hear?' }],
  'choir.continue': [{ who: 'choir', text: '…again you rise. We are patient. We have your measure.' }],
  'choir.clean': [{ who: 'choir', text: '…not one scratch. We have waited long for such a vessel.' }],
  'choir.wreck0': [{ who: 'choir', text: '…Pilgrim … you fell here before. We kept what was left.' }],
  'choir.wreck1': [{ who: 'choir', text: '…Zealot … that is your hull. We remember your fire.' }],
  'choir.wreck2': [{ who: 'choir', text: '…Bastion … here you broke. Your walls drift with us.' }],
  'end.choir': [
    { who: 'choir', text: 'I ran when the fleet fell.' },
    { who: 'choir', text: 'I burned Calyx because I was told to.' },
    { who: 'choir', text: 'I opened the gates to save my own.' },
    { who: 'choir', text: 'Now we are the iron. Send us the next one.' },
  ],
};
