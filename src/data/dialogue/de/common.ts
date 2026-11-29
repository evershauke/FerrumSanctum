import type { Script } from '../types';

// Platzhalter (docs/story.md), kein finaler Text; deutsche Fassung eigens geschrieben. Je Slot erst COMMON, dann die Klasse.
export const COMMON: Script = {
  's1.mid.pre': [{ who: 'boss', text: 'Frachter Ferrovia. Ich trage Erz aus der Asche von Calyx. Du kommst nicht vorbei.' }],
  's1.mid.post': [{ who: 'boss', text: 'Die Fracht … sie flüstert noch. Hörst du sie nicht?' }],
  's1.end.pre': [{ who: 'boss', text: 'Noch einer für die Vigil? Kehr um. Der Ritus endet nicht dort, wo sie es dir sagen.' }],
  's1.end.post': [{ who: 'boss', text: 'Dann flieg weiter. Ich habe dich gewarnt.' }],
  's2.choir1': [{ who: 'choir', text: '…wir erinnern uns an dich…' }],
  's2.mid.pre': [{ who: 'boss', text: 'Fregatte Mortifera hält Position. Niemand hat uns abgelöst. Niemand wird es.' }],
  's2.mid.post': [{ who: 'choir', text: '…ein Name mehr … deiner ist schon vorgemerkt…' }],
  's2.end.pre': [{ who: 'boss', text: 'Das Wrack erwacht. Wir lagen hier und haben gewartet, Büßer.' }],
  's2.end.post': [{ who: 'boss', text: 'Endlich still … Nein. Das Eisen lässt uns nicht gehen.' }],
  's3.choir1': [{ who: 'choir', text: 'Deine Schuld schmeckt süß. Bring sie näher.' }],
  's3.mid.pre': [{ who: 'boss', text: 'Ich war Büßer wie du. Jetzt bin ich eine Mauer. Mauern lassen niemanden durch.' }],
  's3.mid.post': [{ who: 'boss', text: 'Die Mauer fällt. Warum fühlt es sich wie Gnade an?' }],
  's3.end.pre': [{ who: 'boss', text: 'Dies ist das Herz der Festung. Hier lagert das Eisen. Hier wartet es auf dich.' }],
  's3.end.post': [{ who: 'choir', text: 'Näher. Nur noch ein Schritt. Die Vigil hat die Tore schon geöffnet.' }],
  's4.choir1': [{ who: 'choir', text: 'Wir sind alle hier. Jeder, den sie je geschickt haben.' }],
  's4.mid.pre': [{ who: 'boss', text: 'Ich war der Letzte, den sie schickten. Ich bin niedergekniet. Knie nicht.' }],
  's4.mid.post': [{ who: 'boss', text: 'Du stehst noch. Gut. Oder schlimm. Er wartet auf einen, der stehen bleibt.' }],
  's4.end.pre': [
    { who: 'boss', text: 'Komm näher. Du bist weit geflogen, und ich habe lange gewartet.' },
    { who: 'boss', text: 'Am Ende des Ritus wartet keine Vergebung. Nur ein Thron. Und er bleibt nie lange leer.' },
  ],
  's4.end.post': [
    { who: 'boss', text: 'Ich war ein Büßer. Ich tötete den, der vor mir hier saß. So wie du jetzt.' },
    { who: 'boss', text: 'Der Ritus sucht keinen Reinen. Er sucht den Nächsten. Danke.' },
    { who: 'choir', text: 'Das Eisen nimmt dich an. Dein Gelübde ist erfüllt.' },
  ],
  'choir.graze': [{ who: 'choir', text: '…so nah … du lässt dich von uns streifen. Wir mögen das.' }],
  'choir.bomb': [{ who: 'choir', text: '…du brennst alles nieder. Was willst du nicht hören?' }],
  'choir.continue': [{ who: 'choir', text: '…wieder stehst du auf. Wir haben Geduld. Wir kennen dein Maß.' }],
  'choir.clean': [{ who: 'choir', text: '…kein Kratzer. Auf ein solches Gefäß warten wir lange.' }],
  'choir.wreck0': [{ who: 'choir', text: '…Pilger … hier bist du schon gefallen. Wir behielten den Rest.' }],
  'choir.wreck1': [{ who: 'choir', text: '…Zelot … das ist dein Rumpf. Dein Feuer haben wir behalten.' }],
  'choir.wreck2': [{ who: 'choir', text: '…Bastion … hier bist du zerbrochen. Deine Mauern treiben bei uns.' }],
  'end.choir': [
    { who: 'choir', text: 'Ich bin geflohen, als die Flotte fiel.' },
    { who: 'choir', text: 'Ich habe Calyx verbrannt, weil man es mir befahl.' },
    { who: 'choir', text: 'Ich habe die Tore geöffnet, um die Meinen zu retten.' },
    { who: 'choir', text: 'Nun sind wir das Eisen. Schickt uns den Nächsten.' },
  ],
};
