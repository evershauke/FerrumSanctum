import type { Script } from '../types';

// Platzhalter (docs/story.md), kein finaler Text; deutsche Fassung eigens geschrieben. Je Slot erst COMMON, dann die Klasse.
export const COMMON: Script = {
  's1.mid.pre': [{ who: 'boss', text: 'Frachter Ferrovia. Voll Calyx-Asche. Du kommst nicht vorbei.' }],
  's1.mid.post': [{ who: 'boss', text: 'Die Fracht … sie flüstert immer noch. Hörst du das nicht?' }],
  's1.end.pre': [{ who: 'boss', text: 'Noch einer für die Vigil? Kehr um. Der Ritus endet nicht dort, wo sie es dir sagen.' }],
  's1.end.post': [{ who: 'boss', text: 'Dann flieg weiter. Ich habe dich gewarnt.' }],
  's2.choir1': [{ who: 'choir', text: '…wir erinnern uns an dich…' }],
  's2.mid.pre': [{ who: 'boss', text: 'Fregatte Mortifera auf Posten. Keine Ablösung. Es kommt auch keine.' }],
  's2.mid.post': [{ who: 'choir', text: '…ein Name mehr … deiner steht schon auf der Liste…' }],
  's2.end.pre': [{ who: 'boss', text: 'Das Wrack erwacht. Wir haben hier gewartet, Büßer. Lange.' }],
  's2.end.post': [{ who: 'boss', text: 'Endlich Ruhe … nein. Das Eisen lässt uns nicht los.' }],
  's3.choir1': [{ who: 'choir', text: 'Deine Schuld schmeckt süß. Bring sie näher.' }],
  's3.mid.pre': [{ who: 'boss', text: 'Ich war Büßer wie du. Jetzt bin ich Mauer. Mauern öffnen nicht.' }],
  's3.mid.post': [{ who: 'boss', text: 'Die Mauer fällt. Warum fühlt sich das wie Gnade an?' }],
  's3.end.pre': [{ who: 'boss', text: 'Das Herz der Festung. Das Eisen lagert hier und wartet auf dich.' }],
  's3.end.post': [{ who: 'choir', text: 'Näher. Ein Schritt noch. Die Vigil hat die Tore längst geöffnet.' }],
  's4.choir1': [{ who: 'choir', text: 'Wir sind alle hier. Jeder, den sie je geschickt haben.' }],
  's4.mid.pre': [{ who: 'boss', text: 'Ich war der Letzte, den sie schickten. Ich bin niedergekniet. Knie nicht.' }],
  's4.mid.post': [{ who: 'boss', text: 'Du stehst noch. Gut? Schlimm? Er wartet auf den, der stehen bleibt.' }],
  's4.end.pre': [
    { who: 'boss', text: 'Komm näher. Du bist weit geflogen. Ich habe lange gewartet.' },
    { who: 'boss', text: 'Am Ende des Ritus wartet keine Vergebung. Nur ein Thron. Und er bleibt nie lange leer.' },
  ],
  's4.end.post': [
    { who: 'boss', text: 'Ich war ein Büßer. Ich tötete den, der vor mir hier saß. So wie du jetzt.' },
    { who: 'boss', text: 'Der Ritus sucht keinen Reinen. Er sucht den Nächsten. Danke.' },
    { who: 'choir', text: 'Das Eisen nimmt dich an. Dein Gelübde ist erfüllt.' },
  ],
  'choir.graze': [{ who: 'choir', text: '…so nah … du lässt uns streifen. Wir mögen das.' }],
  'choir.bomb': [{ who: 'choir', text: '…du brennst alles nieder. Was willst du nicht hören?' }],
  'choir.continue': [{ who: 'choir', text: '…du stehst wieder auf. Wir sind geduldig. Wir kennen dein Maß.' }],
  'choir.clean': [{ who: 'choir', text: '…nicht ein Kratzer. Auf so ein Gefäß warten wir gern.' }],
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
