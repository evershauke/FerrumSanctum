# T1 – Textvorschlag „Story verständlich machen“

Zur Freigabe. Noch ist nichts im Spiel geändert.

## 1 · Erste Funkzeilen in Stage 1

Je Klasse bleiben es drei Slots mit je einer Zeile, jede neue Zeile ersetzt eine alte. `start` nennt die Lage und den Befehl, `radio1` (t = 31 s) den Lohn und den Ort, `radio2` (t = 99 s) behält die persönliche Note. Alle Zeilen haben höchstens 12 Wörter.

### Pilger · Mother Ysolde

| Slot | Alt DE | Neu DE | Alt EN | Neu EN |
|---|---|---|---|---|
| s1.start | Die Synode schenkt dir den Bußflug. Gnade wird nur wenigen zuteil, Kind. | Das Eisen ist erwacht, Kind. Seine Schiffe töteten ihre Besatzungen. | The Synod has granted you the Long Rite. Few are offered mercy, child. | The iron has woken, child. Its ships have killed their crews. |
| s1.radio1 | Du musst nicht antworten. Dein Schweigen genügt mir. | Reinige sie mit Feuer, bis zur Vigil. Dort wartet Vergebung. | You need not answer. Your silence is enough for me. | Cleanse them with fire, up to the Vigil. Forgiveness waits there. |
| s1.radio2 | Unter dir brennt Calyx. Sieh nicht zu lange hin. | Niemand lebt mehr an Bord. Du darfst schießen, Kind. | Calyx burns below you. Do not look too long. | No one aboard is alive. You may fire, child. |

### Zelot · Lord Confessor Hask

| Slot | Alt DE | Neu DE | Alt EN | Neu EN |
|---|---|---|---|---|
| s1.start | Du hast diesen Scheiterhaufen entzündet, Büßer. Jetzt flieg durch seinen Rauch. | Das Eisen ist erwacht, Büßer. Diese Schiffe töteten ihre Besatzungen. | You lit this pyre, penitent. Now fly through its smoke. | The iron has woken, penitent. Those ships killed their crews. |
| s1.radio1 | Du hast auf Befehl gehandelt. Das macht dich nicht rein. | Verbrenne sie. Reinige jede Station bis zur Vigil, dann wird vergeben. | You acted on orders. That does not make you clean. | Burn them clean, every station to the Vigil. Then, forgiveness. |
| s1.radio2 | Sieh dir die Gießereien an. Dein Werk. | Du hast Calyx schon einmal verbrannt. Du kannst es. | Look at the foundries. Your work. | You have burned Calyx once. You know how. |

### Bastion · Castellan Oren

| Slot | Alt DE | Neu DE | Alt EN | Neu EN |
|---|---|---|---|---|
| s1.start | Dir gaben sie ein Schiff. Meinen Männern eine Mauer und ein Erschießungskommando. | Das Eisen ist wach. Seine Schiffe haben ihre eigenen Leute getötet. | They gave you a ship. They gave my men a wall and a firing squad. | The iron is awake. Its ships have killed their own crews. |
| s1.radio1 | Ja, ich lebe. Hat dir das keiner gesagt? | Verbrenn sie alle bis zur Vigil. Dafür will man dir vergeben. | Yes, I am alive. Did no one tell you? | Burn them all, up to the Vigil. For that, they'll forgive you. |
| s1.radio2 | Schweig nur. Ich habe genug für uns beide zu sagen. | Dir gaben sie ein Schiff. Meinen Männern ein Erschießungskommando. | Stay silent. I have enough to say for both of us. | They gave you a ship. They gave my men a firing squad. |

Dabei entfallen Orens „Ja, ich lebe. Hat dir das keiner gesagt?“ und Ysoldes „Dein Schweigen genügt mir.“ Das Schweigen und Orens Überleben erklärt dann der Prolog.

## 2 · Name und Rolle beim ersten Auftritt

Die Namen bleiben wie in `who.*` und `boss.*.name`. Neu ist nur der Rollenzusatz nach „ · “. Danach steht wieder nur der Name da.

| Figur | DE (erster Auftritt) | EN (erster Auftritt) |
|---|---|---|
| Ysolde | MOTHER YSOLDE · DEINE BEICHTMUTTER | MOTHER YSOLDE · YOUR CONFESSOR |
| Hask | LORD CONFESSOR HASK · DEIN BEICHTVATER | LORD CONFESSOR HASK · YOUR CONFESSOR |
| Oren | CASTELLAN OREN · DEIN ANKLÄGER | CASTELLAN OREN · YOUR ACCUSER |
| Chor | CHOR DES EISENS · STIMME IM ERZ | THE IRON CHOIR · VOICE IN THE ORE |
| Bosse (allgemein) | *Bossname* · BESESSEN | *boss name* · POSSESSED |
| Pontifex | Der Pontifex „Cinis Aeterna“ · HERR DER VIGIL | The Pontifex “Cinis Aeterna” · LORD OF THE VIGIL |

„BESESSEN“ ist absichtlich kurz: Bossname und Rolle müssen in eine Zeile der Funkbox passen (ca. 49 Zeichen). Auch die Pontifex-Zeile passt gerade noch (45 bzw. 48 Zeichen).

## 3 · Stage-Titelkarte

### Auftrag (neue Schlüssel)

| Schlüssel | DE | EN |
|---|---|---|
| stage.s1.task | Reinige die Gießereien von Calyx | Cleanse the foundries of Calyx |
| stage.s2.task | Bring die tote Flotte zum Schweigen | Silence the dead fleet |
| stage.s3.task | Brich das erwachte Eisen in der Festung | Break the woken iron in the fortress |
| stage.s4.task | Dring bis ins Herz der Vigil vor | Reach the heart of the Vigil |

### Calyx statt Ignis Prime (geänderte Schlüssel)

| Schlüssel | DE neu | EN neu |
|---|---|---|
| stage.s1.name | I · Orbit über Calyx | I · Orbit above Calyx |
| banner.s1.2 | Raffinerie von Calyx | Refinery of Calyx |

`boss.platform.name` („Bastion Ignis“) bleibt. Weitere `stage.*`- oder `banner.*`-Texte mit „Ignis“ gibt es in `de.ts` und `en.ts` nicht.

## 4 · Prolog je Klasse

Je 5 Standbilder. Die Bildzeilen nutzen nur Vorhandenes: Hintergründe (`parallax.ts`), das Kulissenstück `cathedral`, Schiffs-, Gegner- und Bosssprites, die vier Porträts, Explosionen und Partikel. Abdunkeln, Tönen und Kippen geschieht im Code. Menschenfiguren gibt es keine.

### Pilger

| # | Bild | DE | EN |
|---|---|---|---|
| 1 | `wreckfield`, das Pilgerschiff fliegt nach links, weg von Explosionen. | Du warst Leutnant der Flotte. Als die Schlacht kippte, bist du geflohen. | You were a lieutenant of the fleet. When the battle turned, you ran. |
| 2 | `wreckfield` abgedunkelt, `battlecruiser` gekippt und dunkel getönt. | Die Linie hielt ohne dich. Dann fiel sie. Dein Flaggschiff fiel mit ihr. | The line held without you. Then it fell, and your flagship with it. |
| 3 | `cathedral_nave`, Pilgerschiff klein in der Mitte, zwei `shackle` daneben. | Die Synode des Ambosses sprach ihr Urteil: Schweige. Und geh den Bußflug. | The Synod of the Anvil passed judgment: Be silent. And fly the Long Rite. |
| 4 | `forge`, `freighter` rot getönt (glühendes Eisen). | Nun ist das heilige Eisen erwacht. Seine Schiffe töten, wer sie bemannt. | Now the holy iron has woken. Its ships kill those who crew them. |
| 5 | `forge`, Pilgerschiff fliegt nach rechts, Porträt Ysolde. | Reinige sie bis zur Vigil, und dir wird vergeben. Mother Ysolde begleitet dich. | Cleanse them up to the Vigil and be forgiven. Mother Ysolde goes with you. |

### Zelot

| # | Bild | DE | EN |
|---|---|---|---|
| 1 | `forge`, Zelotenschiff über der Welt, darunter Explosionen und Glut. | Auf Befehl hast du Calyx verbrannt, die Gießereiwelt des heiligen Eisens. | On orders you burned Calyx, the foundry world of the holy iron. |
| 2 | `refinery` abgedunkelt, nur Glutpartikel. | Der Befehl war gefälscht. Das Feuer war echt. Es war deine Hand. | The order was forged. The fire was real. The hand was yours. |
| 3 | `cathedral_nave`, Zelotenschiff klein in der Mitte, zwei `shackle` daneben. | Die Synode des Ambosses sprach ihr Urteil: Schweige. Und geh den Bußflug. | The Synod of the Anvil passed judgment: Be silent. And fly the Long Rite. |
| 4 | `forge`, `freighter` rot getönt (glühendes Eisen). | Nun ist das heilige Eisen erwacht. Seine Schiffe töten, wer sie bemannt. | Now the holy iron has woken. Its ships kill those who crew them. |
| 5 | `forge`, Zelotenschiff fliegt nach rechts, Porträt Hask. | Reinige sie bis zur Vigil, und dir wird vergeben. Lord Confessor Hask führt dich. | Cleanse them up to the Vigil and be forgiven. Lord Confessor Hask will lead you. |

### Bastion

| # | Bild | DE | EN |
|---|---|---|---|
| 1 | `fortress`, Bastionschiff ruht vor den Mauern, keine Schüsse. | Die Asteroidenfestung war deine. Du hast sie kampflos übergeben, um deine Leute zu retten. | The asteroid fortress was yours. You gave it up without a fight to save your people. |
| 2 | `fortress` stark abgedunkelt, sonst nichts. | Die Synode ließ sie trotzdem hinrichten. | The Synod had them executed anyway. |
| 3 | `cathedral_nave`, Bastionschiff klein in der Mitte, zwei `shackle` daneben. | Dann richtete die Synode des Ambosses dich: Schweige. Und geh den Bußflug. | Then the Synod of the Anvil judged you: Be silent. And fly the Long Rite. |
| 4 | `forge`, `freighter` rot getönt (glühendes Eisen). | Nun ist das heilige Eisen erwacht. Seine Schiffe töten, wer sie bemannt. | Now the holy iron has woken. Its ships kill those who crew them. |
| 5 | `forge`, Bastionschiff fliegt nach rechts, Porträt Oren. | Reinige sie bis zur Vigil, und dir wird vergeben. Im Funk: Oren, dein Leutnant. Er lebt und klagt dich an. | Cleanse them up to the Vigil and be forgiven. On the radio: Oren, your lieutenant. He lives, and he accuses you. |

## Offene Fragen

1. Zelot, Bild 2: „Der Befehl war gefälscht“ verrät, dass es eine Fälschung gab, aber nicht, dass Hask dahintersteckt. Die Bibel sagt „auf einen gefälschten Befehl“ und „später zeigt sich: Hask selbst“. Soll die Fälschung schon im Prolog fallen? Vorschlag ohne sie: „Du hast nicht gefragt. Das Feuer war echt. Es war deine Hand.“ / “You did not ask. The fire was real. The hand was yours.”
2. Bosse: Reicht „BESESSEN“? Die Alternative „FRÜHERER BÜSSER“ würde mehr vom Ende vorwegnehmen und ist für lange Bossnamen zu breit.
3. Bastion, `radio1`: Oren sagt „will man dir vergeben“ und distanziert sich so von der Synode. Ist dieser Zweifel schon in Stage 1 gewollt?
4. Beichtmutter oder Beichtvaterin? Der Vorschlag nutzt „Beichtmutter“ wie die vorhandene Zeile in `s3.mid.pre`; die Story-Bibel sagt „Beichtvaterin“.
