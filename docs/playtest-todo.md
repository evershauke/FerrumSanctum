# Playtest-Liste (nur Mensch)

Punkte, die ein Agent nicht beurteilen kann. Wer spielt, hakt ab und notiert kurz das Ergebnis.
Neue Punkte kommen aus den Bewertungsrunden (`docs/review-criteria.md`).

## Story verständlich (T1)
- Funkzeile im Gefecht (`?stage=1`): ohne Rahmen, durchscheinend, nur so hoch wie nötig. Bleibt der Text beim Spielen gut lesbar, und stört der Kasten weniger? Boss-Dialoge sehen unverändert aus.
- [ ] Hauptmenü (neu): Fünf Einträge zeigen unten eine Erklärung. Sind die Namen damit verständlich, und fehlt beim Wandern durchs Menü der Tastenhinweis?

- [ ] **Prolog** (Menü „PROLOG“, oder neuer Browser-Speicher und „Spiel starten“): Versteht jemand ohne Vorwissen danach, wer man ist, was der Auftrag ist und wer funkt? Tragen die Standbilder, besonders das fast schwarze zweite Bild bei Zelot und Bastion? Überspringen auch per Touch (oben antippen) und Gamepad prüfen.
- [ ] **Erste Minute** (`?stage=1&t=0&cls=0`): Reichen Titelkarte, Rollenzusatz und die drei neuen Funkzeilen? Sind Name und Rolle im Vorbeifliegen lesbar?
- [ ] Englische Fassung einmal ansehen (Texte sind nur per Test auf Länge geprüft, nicht im Bild).

## Spielgefühl & Schwierigkeit

- [ ] **Angeschlagene Gegner qualmen** (neu): `?stage=1&boss=1&cls=1` (Boss unter 40 % je Phase), große Gegner in `?stage=2&t=40&cls=1`. Zähe Gegner stoßen unter 40 % Leben Rauch und Funken aus. Merkst du daran, dass sich Dranbleiben lohnt? Verdeckt der Qualm im Bosskampf irgendetwas Wichtiges?

- [ ] **Abschüsse zerreißen die Silhouette** (neu): `?stage=1&t=20&cls=1`. Beim Abschuss bläht sich der Umriss des Gegners kurz hell auf. Wirkt der Abschuss dadurch satter? Stört es bei vielen gleichzeitigen Abschüssen (Bombe) die Übersicht? Mit „Blitze reduzieren“ deutlich schwächer?

- [ ] **Einschlag-Stern und Metallsplitter** (neu): `?stage=1&boss=1&cls=1`, alle drei Klassen (`cls=0..2`). Wirken die Einschläge kraftvoll? Bleiben Gegner-Kugeln direkt am Einschlagpunkt gut lesbar, oder ist es an dicken Zielen zu viel Geflimmer?

- [ ] **Gegner zucken bei Treffern** (neu): `?stage=1&t=20&cls=1`, Bosse `?stage=1&boss=1&cls=1`. Getroffene Gegner springen kurz nach hinten und stauchen sich. Spürst du den Treffer, oder wirkt es unter Dauerfeuer wie Zittern? Ist der Ausschlag bei Bossen (viel kleiner) richtig?

- Beim Überholen des Highscores erscheint einmal „NEUER REKORD!“ und die Rekordzeile wird golden (normaler Lauf mit vorhandenem Highscore): Bemerkt man es im Gefecht? Fehlt ein eigener Klang?

- Game Over zeigt jetzt z. B. „STAGE 1 · END-BOSS: NOCH 75 %“ (`?stage=1&boss=2&cls=1`, sterben): Motiviert das zum nächsten Versuch oder ist es egal?
- Nahkampf (`?stage=1&t=20`): Zahl erscheint über, „NAHKAMPF“ unter dem Schiff. Verdeckt dort noch etwas das Schiff, und ordnest du die Zahl trotzdem dem Abschuss zu?
- [ ] **Eigene Boss-Eröffnungen** (neu, Replay v19): Phase 1 der Endbosse S1, S2 und S4 ist neu, ohne rote Dreiergruppen. S1 `?stage=1&boss=2&phase=1` (langsame Granaten-Breitseite, oben und unten im Wechsel, dazu eine violette gezielte Granate), S2 `?stage=2&boss=2&phase=1` (nur Wrackteile: zwei Sicheln werfen, hängen, schließen sich auf dem Schiff), S4 `?stage=4&boss=2&phase=1` (zwei geflochtene Weihrauchbänder, die auf und ab schwingen, dazu rote schwingende Fächer). S3 `?stage=3&boss=2&phase=1` ist unverändert (Kapseln, Querschläger, violetter Ring). Fragen: Erkennt man jeden Boss nach wenigen Sekunden? Verlangt S1 Abwarten und Durchschlüpfen, S2 Warten und einen langen Ausbruch, S4 Mitgleiten? Sind S1 und S2 als Eröffnung zu leer oder zu leicht? Bleibt in den S4-Bändern immer eine Lücke, auch wenn der rote Fächer dazukommt? Sind die kleinen violetten Splitter in S1 gut sichtbar? Bot-Werte: Ausweichprobe (`VITE_DODGE=15`, ein Seed) Fehler S1–S4 2/2/1/0, 0 Continues (vorher 2/0/0/0). Kurve (24 Seeds, Zelot, Fehler/Bomben): S1 1,08/0,29 (vorher 1,33/0,54) · S2 0,83/0,50 (vorher 0,33/0,75) · S3 1,13/0,71 (unverändert) · S4 0,46/0,17 (vorher 0,50/0,33). In keiner Eröffnung macht der Bot in der Kurve einen Fehler; der Anstieg in S2 liegt in den unveränderten Phasen 2 und 3.
- [ ] **Text weicht dem Schiff** (neu): Punktzahlen, GRAZE/KETTE/NAH und NAHKAMPF ×3 werden blass, sobald sie über dem Schiff liegen (`?stage=1&t=20&cls=1`, dicht an Gegnern abschießen). Prüfen: Ist das Schiff im Getümmel jetzt immer zu sehen, und bleibt der Zuruf trotzdem bemerkbar?
- [ ] **Multiplikator-Verlust** (neu): `?stage=1&t=20&cls=1`, hochspielen, dann Treffer einstecken oder bomben. Prüfen: Bemerkt man den Verlust (orange, Ruck, fallende Zahl), ohne vom Ausweichen abgelenkt zu werden? Ist er nach einer Bombe zu streng inszeniert?

- [ ] **Gekürzter Lauf** (Z1): Dauert ein echter Lauf 10–15 Minuten? Wirken die Stages dicht statt gehetzt, besonders die Welle vor dem Boss in Stage 1 (`?stage=1&t=70`)? Fühlen sich die Bosse (Mid 2, End 3 Phasen) noch wie Höhepunkte an oder zu kurz? Passen die kürzeren Übergänge (Stage-Ende, Ergebnis-Zeilen, Dialog-Nachlauf 0,9 s)? Passen die neuen Rang-Schwellen (Multiplikator 6/8, Graze 25/60)? Ist der Erfolg „500 Grazes“ noch erreichbar?
- [ ] **Upgrade-Pakete** (B2): Ist jede Karte in irgendeiner Lage die beste Wahl? Besonders Weiter Segen (Bot kann den Streuschuss nicht messen), Letzte Ölung und die Schutzpakete.
- [ ] **Der Vorgänger** (neu): `?stage=4&boss=2&phase=4&heir` (ohne gespeicherten Sieg fliegt ein Ersatzweg). Erst nach einem echten Sieg im nächsten Lauf beurteilbar: Erkennt man den eigenen Weg wieder? Ist er als Bossbewegung fair und spannend, oder zu ruhig bzw. zu zappelig? Der Vorgänger übernimmt jetzt einen Teil der letzten Pontifex-Phase (`HEIR_SHARE`): Wirkt der Wechsel als Höhepunkt, oder die letzte Litanei zu kurz? Ist klar, dass das das eigene frühere Schiff ist (gespiegelt, 1,5-fach, aschfarben)? **Texte bitte freigeben oder ändern:** „Der Vorgänger“, „Dein eigener Weg“, „Das Eisen erinnert sich an dich“. Bot (ein Seed, Ersatzweg): Stage 4 ohne Fehler geschafft.
- [ ] **Stage-Momente** (neu): Je Stage ein großes Ereignis. `?stage=1&t=47` (Gießerei), `?stage=2&t=48` (Breitseite), `?stage=3&t=48` (Festungsschlund), `?stage=4&t=84.5` (Vigil). Prüfen: Wirkt es wie ein Höhepunkt? Versteht man aus Banner und Marken rechtzeitig, wohin man muss (besonders beim Einfahren der Wände von rechts)? Ist die freie Bahn bzw. das freie Feld klar genug? Sind Breitseite und Vigil-Blick zu grell, auch mit „Blitze reduzieren“? Auch mit Bastion und per Touch schaffbar? Passen Länge (17 bis 22 s) und Wiederholung beim zehnten Lauf?
- [ ] **Bosssprache je Stage** (neu): `?stage=1&boss=1&phase=1`, `?stage=2&boss=2&phase=1`, `?stage=3&boss=1&phase=2`, `?stage=4&boss=2&phase=2`. Prüfen: Erkennt man die vier Sprachen wieder? Ist das Platzen der Granaten und das Erwachen der Wrackteile (Pulsieren, Farbwechsel) lesbar? Sind Querschläger und schwingende Bahnen fair? Die Wände mit Lücke bleiben, die Sprach-Salven kommen halb so oft dazwischen. Ohne Wände waren die Bosse laut Bot fast fehlerfrei; mit beidem liegt die Bot-Kurve (Fehler S1–S4: 0,71/0,96/1,21/0,88, vorher 0,88/0,54/1,21/0,50) wieder nah am alten Stand. Bleibt die Lücke frei, wenn eine Sprach-Salve dazukommt, besonders in Stage 2 und 4?
- [ ] Schwierigkeitskurve: Fühlt sich Stage 3 schwerer an als Stage 2, und ist Stage 4 ein fairer Höhepunkt oder eine Wand? Besonders: Wände mit gezielter Lücke (Belagerungspanzer P2, Festungskern P2, Excubitor P2, Pontifex P2–P3).
  - Aktuelle Bot-Messung (2026-11-29, Kettenzwillinge und Reliquienschreine, Replay v:13; Vorausblick 0,6 s, Zelot, 24 Seeds, Fehler/Bomben): S1 0,88/0,13 · S2 0,58/0,50 · S3 1,42/0,42 · S4 0,79/0,08. Die Kurve steigt für den Bot nicht (Spitze in S3); das ist keine menschliche Fairnessbewertung.
  - Ausweichprobe (gleicher Stand, `VITE_DODGE=15`): alle Stages geschafft, Fehler 2/1/1/0, 0 Continues (ein Seed; Stage 1 vorher 0 Fehler, bitte die Ketten dort auf Fairness prüfen). Ersetzt keinen menschlichen Playtest.
  - Stage 2 wurde früher verschärft (dichtere Fregatten-Phase 1). Bitte den Mittelteil und die Fregatte auf Fairness prüfen, bevor Stage 2 weiter verschärft wird.
- [ ] **Geschützkapseln und Lichtkreuz** (neu): Festungskern P1 (`?stage=3&boss=2&phase=1`, zwei kreisende Kapseln mit gezielten Salven), Festungskern P3 (`phase=3`, vier Kapseln als Windrad, dazu die Lanzen) und Pontifex P2 (`?stage=4&boss=2&phase=2`, vier Lanzen als drehendes Kreuz, abwechselnd in beide Richtungen). Prüfen: Fühlen sich die späten Phasen jetzt unterschiedlich an? Ist klar, dass die Kapseln beim Berühren treffen? Kann man dem Kreuz immer ausweichen, ohne eingeklemmt zu werden? Ist Festungskern P3 mit Windrad plus Lanzen zu voll?
- [ ] **Prüfung der Wächter** (neu, Boss-Rush im Hauptmenü): alle 8 Bosse in Folge, nach je zwei eine Weihe, Bomben und Panzerung wieder voll, Leben bleiben, kein Continue, keine Dialoge. Eigene Bestwerte je Klasse (meiste Wächter, schnellste vollständige Prüfung; Zeit ohne Pause, Hitstop und Menüs). Prüfen: Ist die Prüfung mit jeder Klasse schaffbar, aber nicht geschenkt? Reichen 3 Leben und höchstens 3 Weihen (der erste Boss kommt ohne Upgrade, die Bosse sind auf Kampagnen-Ausbaustufen abgestimmt)? Sind die rund 5 s Ruhe zwischen zwei Bossen zu kurz oder zu lang, und schafft man es, das Reparatur-Kreuz zu holen? Lohnt sich ein zweiter Versuch für die Bestzeit? Ist „R“ (Neustart aus Pause oder Ergebnis) genug? Passen Name und Menüplatz?
- [ ] Übung: Bossphase wählbar. Hilft das beim gezielten Üben? (Ab Phase 2 wird das Phase-1-Intro übersprungen; Neustart behält die gewählte Phase.)
- [ ] Touch auf dem Handy testen: Menüeinträge antippen (erstes Tippen wählt, zweites bestätigt; implementiert in `src/ui/ui.ts`), Wischen und Steuerung im Spiel; nach einem Sprachwechsel im Menü müssen Fokus- und Bombenknopf die neue Sprache zeigen; auf iPhone Safari müssen Touch-Knöpfe auch ohne Vollbild-API funktionieren.
- [ ] **Boss-Lanzen** (neu): Debug `?stage=2&boss=2&phase=3`, `?stage=3&boss=2&phase=3`, `?stage=4&boss=2&phase=3` (auch Stage 1 Plattform Phase 3, Excubitor Phase 2, Pontifex Phase 2). Reicht die Warnlinie (1,0–1,2 s)? Ist die Trefferfläche glaubwürdig (schmaler als der Strahl)? Passt der Klang beim Zünden? Der Boss hält während der Lanze still: wirkt das wie Aufladen oder wie Hängen?
  - Lanzen ersetzen in diesen Phasen die Wände bzw. Speichen. Bot-Kurve (Fehler S1–S4): 1,13/1,00/1,42/1,50 → 0,83/1,00/1,42/0,88. Der Bot hatte vor allem mit den Wänden Probleme; ob Stage 4 für Menschen leichter geworden ist, bitte prüfen. Das Balancing wurde deshalb nicht nachgezogen.
- [ ] Steuerung allgemein: Fühlt sich das Schiff gut an, war ich „im Tunnel“? Wollte ich direkt noch einen Versuch?
- [ ] Bestenlisten: Mit Hoch/Runter Gesamtwertung und Schiffsklassen wechseln; prüfen, ob ein neuer Eintrag in beiden passenden Listen erscheint und markiert wird.
- [ ] Tastenbelegung auf echtem Handy und mit Gamepad: Belegung öffnen, Zeile wählen, dann erneut tippen bzw. A drücken – bricht das Warten sauber ab? (nur per Test geprüft)
- [ ] Optionales Gamepad: Während einer gehaltenen Aktion Tab wechseln oder Controller trennen und erneut verbinden; keine Aktion darf danach hängen bleiben.
- [ ] Frust-Momente, bei denen unklar war, was getroffen hat?
- [ ] 60-Hz-Monitor: gleiches Tempo, kein Ruckeln.
- [ ] Risiko-Belohnung: Lohnt sich bewusstes Grazing und das Vorrücken für Nahkampf-Kills spürbar, ohne dass Bomben zum Punkte-Werkzeug werden?

- [ ] **Gefahr zuerst** (neu): Eigene Schüsse liegen jetzt halb durchsichtig ohne additives Leuchten (vorher additiv), rote Rauten sind 1 px größer gezeichnet (Hitbox unverändert). In Graustufen sind Gegnerkugeln deutlich heller als eigene Schüsse (`?stage=1&t=56&cls=1`). Prüfen: Wirkt das eigene Feuer noch kräftig? Sind kleine rote Rauten in Stage 4 gut sichtbar (`?stage=4&boss=2&phase=2`)? Stellschraube: `shots.layer.alpha` in `render/renderer.ts`.

- [ ] **Kleine rote Rauten** (neu): Die kleinsten Rauten sind jetzt 9 px statt 7 px groß, mit breitem blassem Kern, rotem Ring und dunklem Rand; die Hitbox ist gleich (`?stage=3&t=59&cls=1`). Mit emulierter Rot-Grün-Schwäche sahen sie vorher wie gelbe Funken aus. Prüfen: Wirken sie jetzt wie Geschosse? Wirken sie größer, als sie treffen? Sind dichte Fächer noch lesbar?

- [ ] Start im echten Browser (Produktionsstand, Seite neu laden): Hängt etwas spürbar, bevor der Titel erscheint? Headless gemessen: eine Aufgabe von rund 340 ms, davon der Großteil für den ersten WebGL-Kontext, danach zwei von 60–125 ms beim ersten Bildaufbau (Shader, Puffer; Zuordnung aus dem Profil geschlossen). Vor dem ersten Tastendruck; im Code nicht geändert.
- [ ] `?stage=1&t=63.5` Funkbox: Sie wird jetzt durchsichtig, wenn ein Gegner dahinter fliegt. Reicht das, und bleibt der Funktext lesbar genug?

- [ ] `?stage=1&boss=2&phase=3`, Boss besiegen: Läuft die Explosion hinter dem Dialog jetzt sauber aus (kein Standbild, kein stehender Blitz)? Stört es, dass der Hintergrund während Boss-Dialogen weiterzieht, während Schüsse stillstehen?

- [ ] **Beute-Strom** (neu, S1): `?stage=1&boss=1` oder `?stage=1&t=50`, große Gegner und eine Bossphase brechen. Prüfen: Spürt man das als Belohnung (Strom zum Schiff, steigende Töne)? Lenken Schweife und Items von echten Kugeln ab? Ist die Tonfolge angenehm oder bei häufigen Wiederholungen nervig?
- [ ] **Sühnepuls** (neu, S2): `?stage=2&t=34`, Kugeln knapp streifen, Leiste unten links. Prüfen: Wird die Leiste bemerkt? Ist der Puls spürbar und klar angekündigt (Blinken ab 80 %, steigende Graze-Tonhöhe)? Sind 30 Grazes zu viel oder zu wenig, ist der Radius (64 px) richtig, und macht er das Spiel zu leicht (`GRAZE_CHARGE_FULL`, `PULSE_R`)? Der Ton ist aus vorhandenen Klängen gemischt und headless ungehört.
- [ ] **Nahkampf ×3** (neu, S3): `?stage=1&t=20`, dicht an Gegnern abschießen. Prüfen: Lockt der Zuruf zum Vorrücken? Bleibt er im Schwarm lesbar oder flackert er zu oft (`POINT_BLANK_GAP`)?
- [ ] **Gelübde** (neu, M3): Schiffswahl, Pfeil runter (auf Touch: wischen, tippen schaltet um, hoch wischen und tippen startet); direkt: `?stage=1&t=20&vows=7`. Prüfen: Wird die Zeile gefunden? Sind die Faktoren (+25 % ohne Bombe, +50 % ohne Panzer, +25 % nur Fokus) dem Verzicht angemessen? Reicht das Buchstaben-Siegel in der Bestenliste?

## Audio

- [ ] **Saftigere Treffer- und Abschussklänge** (neu): `?stage=1&t=20&cls=1` und `?stage=1&boss=1&cls=1`, auch über kleine Lautsprecher. Klingen Treffer saftig statt matschig oder nervig? Erkennst du das helle „Abprallen“ an unverwundbaren Zielen? Hörst du den Größenunterschied der Explosionen, gefällt das Ansteigen der Tonhöhe bei schnellen Abschüssen, und bleiben Gefahrensignale hörbar?

- [ ] Klarheit: Schuss, Treffer, Explosion, eigener Tod, Boss-Warnung unterscheidbar.
- [ ] Mix: Musik übertönt keine wichtigen Effekte.
- [ ] Soundtrack: Stage- und Boss-Tracks, Übergänge.
- [ ] **Längere Stücke** (neu): Stage-Tracks dauern jetzt rund 100–125 s statt 55–70 s, Boss-Tracks 70–80 s statt 45–50 s, jeweils mit neuen Teilen (Bridge, Ausdünnen, Aufbau, eigene Grooves); in der Schleife entfällt das Intro. Eine ganze Stage plus Bosskampf hören, auch mehrmals hintereinander: Ermüdet die Musik weniger? Sind die vier Stages am Klang unterscheidbar (Hämmer, halbes Tempo, Marsch, Prozession)? Wirkt ein leiser Teil wie Absicht oder wie ein Aussetzer, treiben die Boss-Stücke durchgehend, klingt irgendwo ein Ton schief, und kommen Schüsse, Explosionen und Todes-Sound weiter durch?
- [ ] Dialog-Tippton je Figur unterscheidbar? Klingt der Funkfilter gut (braucht eine echte Sprachaufnahme)?

## Das Eisen erinnert sich

- [ ] **Wracks früherer Läufe** (`?stage=2&t=1&wreck=8`, `?stage=1&t=1&wreck=10&cls=2`; echt: mehrmals normal sterben, dann neuer Lauf): Ist das Wrack als eigenes Schiff erkennbar, wirkt es nie wie Gegner, Item oder Kugel (auch bei dichtem Feuer und mit gedimmtem Hintergrund)? Ist das Echo beim Vorbeiflug schön oder störend? Passt der Funkspruch ab Stage 2 (Texte DE/EN freigeben)?
- [ ] **Der Chor reagiert auf deine Spielweise** (`?stage=2&t=0`, `?stage=3&boss=1` für eine makellose Phase): viel grazen (60 in einer Stage), 3 Bomben in einer Stage, 2 Continues, eine Bossphase ohne Treffer und Bombe. Kommt der Spruch zeitnah genug, um als Antwort zu wirken, stört er nie, ist er selten genug? Stimmen die Schwellen? Texte DE/EN in `data/dialogue/<sprache>/common.ts` (`choir.*`) freigeben; „Gefäß“ im Phasenlob deutet das Ende an: zu früh?

## Story & Text (Entscheidungen des Nutzers)

- [x] Englische Pontifex-Zeile: „always empty for long“ → in `never empty for long` korrigiert (`src/data/dialogue/en/common.ts`).
- [ ] Finale Dialogtexte (außer Prolog und den ersten Funkzeilen in Stage 1 sind alle Zeilen Platzhalter), Autorenzeile im Abspann.
- [ ] Seit 2026-11-29 deutlich mehr Dialogzeilen (alle neu und Platzhalter, auch Boss-Zeilen und die Worte des Pontifex): Passen Stimmen und Story? Stören bis zu vier Boss-Dialoge pro Stage den Spielfluss?
- [ ] Bossdialog am unteren Spielfeldrand: Das Schiff bleibt im Headless-Chrome-Test sichtbar, wenn der Kasten beim Öffnen nach oben springt. Im menschlichen Spiel prüfen, ob der Positionswechsel gut lesbar und angenehm wirkt.
- [ ] Langsameres Spieltempo als Hilfe (Zugänglichkeit I3)? Widerspricht evtl. der Entscheidung „ein Schwierigkeitsgrad“.

## Grafik
- [ ] Abgeschossene Gegner zerbrechen in die vier Viertel ihres eigenen Sprites (`?stage=1&t=4&cls=1`, größere ab `?stage=2&t=30&cls=1`, Boss-Tod): Sieht man das im Getümmel, und werden Trümmer je für Gegner, Kugeln oder Items gehalten?
- [ ] Schiffe tragen Klassenfarben und Beschläge, die mit jeder Ausbaustufe zunehmen (Schiffswahl; `?stage=4&t=20&cls=2`): Erkennt man die Klassen und den Zuwachs im Spiel? Findet das Auge das Schiff so schnell wie vorher (Streifen machen es etwas weniger hell)?
- [ ] Gegner leben: flackernde Triebwerksflammen und pulsende Kerne (`?stage=1&t=4&cls=1` Popcorn, `?stage=3&boss=2&cls=1` Festungskern, `?stage=4&boss=2&cls=1` Pontifex). Werden die kleinen orangen Flammen hinter Popcorn je mit Schüssen verwechselt? Ist das Pulsen zu unruhig? `?stress` unverändert 6,07 ms im Mittel.
- [ ] Drei neue Boss-Silhouetten (`?stage=2&boss=2&cls=1` Wrack mit Bruchstelle, `?stage=4&boss=1&cls=1` Wächter aus drei Teilen, `?stage=4&boss=2&cls=1` Pontifex mit Orgelpfeifen): Sind die drei sofort auseinanderzuhalten? Fühlen sich Treffer an den Lücken (Bruch im Wrack, Spalt beim Wächter) fair an? Die Trefferfläche ist unverändert ein Kreis.

- Banner im Kampf sind jetzt klein unter der Boss-Leiste (`?stage=1&boss=2&cls=1`, eine Phase fehlerfrei brechen): Fällt „MAKELLOS“ noch als Belohnung auf? Werden die Abschnittstitel noch wahrgenommen?

- Fliegende Gold-Items sind jetzt dünne Striche statt Ringe (`?stage=1&boss=2&cls=1`, Boss besiegen): Liest sich der Strom nach dem Boss-Tod als Belohnung und nicht als Bedrohung? Sind die Items noch als "einsammelbar" erkennbar?
- Menütexte heller (Schiffswahl, Upgrade-Karten, Hinweise, Ergebnis): Sind die nicht gewählten Karten jetzt gut vergleichbar, und bleibt die Auswahl trotzdem sofort erkennbar?
- Festung in Stage 3 neu (`?stage=3&t=55`, Boss `?stage=3&boss=2`): Felshöhle mit runden Panzertoren in Violettgrau statt rostroter Türme. Unterscheidet sie sich spürbar von Stage 1, und bleiben die Kugeln vor den Toren gut sichtbar?
- [ ] **Punkte-Items als Ringe** (neu): Punkte-Items sind jetzt hohle Goldringe statt kleiner Rauten, damit sie auch bei Rot-Grün-Schwäche nie wie die roten Rauten-Kugeln aussehen (`?stage=3&boss=2&phase=1`, Phase brechen). Prüfen: Liest sich der Ring sofort als Belohnung, wirkt der Item-Strom noch so befriedigend wie vorher?

- [ ] **Glutdrohne** (neu gezeichnet): vorher eine glühende orange Kugel, jetzt eine offene Zange aus Metall (`?stage=1&t=20`, auch die Splitter des Schmelzers). Prüfen: Liest sie sich im Schwarm sofort als Gegner und nicht als Geschoss? Ist sie noch gut zu sehen?
- [ ] Boss-Trefferfeedback: Der weiße Trefferblitz ist für Bosse gedämpft; unter Dauerfeuer prüfen, ob Treffer weiter klar lesbar sind und die Bosse ihre Farben behalten.
- [ ] HUD und Upgrade-Karten: Im Sichttest liegen Bossname und Lebensleiste getrennt, und auf der Upgrade-Karte „Zweite Purgatio“ verdeckt der Bombenring den Beschreibungstext nicht. Im menschlichen Spiel prüfen, ob die HUD-Anordnung lesbar bleibt.
- [ ] Finale Sprites statt prozeduraler Platzhalter.
- [ ] **Schiff und Hintergründe neu** (neu): Findet man das eigene Schiff in jedem Moment sofort, auch im eigenen Dauerfeuer, und sind die drei Klassen an der Silhouette unterscheidbar (`?stage=1&t=20&cls=0` bis `cls=2`)? Stört der dunkle Kern rund um den Hitbox-Punkt? Ist der abgeschwächte Schild-Schein noch zu bemerken? Wirken die neuen Hintergründe stimmungsvoll, ohne in Bewegung von den Kugeln abzulenken (besonders Kathedrale und Festung, `?stage=3&t=54`, `?stage=4&t=17` und `t=48`)?
- [ ] **Lesbare Bosskämpfe** (neu): Dichte Boss-Ringe starten jetzt außerhalb des Rumpfs, die schnellsten mit kleineren Kugeln; Pontifex P2/P3 haben dafür breitere gezielte Fächer. Bot-Fehler Stage 4: 0,88 → 0,63. Prüfen: Ist Stage 4 noch der Höhepunkt (`?stage=4&boss=2&phase=3`)? Im Nahkampf: Wirkt der Ring-Start am Rumpfrand fair? Boss-HUD: Reicht es, dass Boss- und Phasenname nach 3 s verschwinden?
- [ ] **Treibminen und Rammengel** (neu): Stage 2 bringt Minen, die beim Abschuss einen langsamen Ring mit Lücke Richtung Schiff werfen (`?stage=2&t=24`). Stage 4 bringt Rammengel, die kurz glühen und dann auf die Position des Schiffs stürzen (`?stage=4&t=12`, Schwarm: `t=59`). Prüfen: Ist beim ersten Treffen klar, was passiert? Reicht das Glühen (0,8 s) plus Warnton als Ankündigung? Ist der Ring bei Abschuss aus nächster Nähe fair?
- [ ] **Kettenzwillinge und Reliquienschreine** (neu): Stage 1 bringt Paare, zwischen denen nach 1 s Warnlinie eine tödliche Kette liegt; ein Abschuss reißt sie (`?stage=1&t=9`, vier auf einmal: `t=49`). Stage 2 bringt Schreine, die gepanzert schweigen, glühen, sich öffnen und nur dann verwundbar sind (`?stage=2&t=12`). Prüfen: Ist beim ersten Mal klar, dass die Kette trifft und der Schrein gerade nichts nimmt? Reicht die dünne Warnlinie? Wird der Schrein als Takt gelesen oder als zäher Gegner?
- [ ] **Eigene Treffer** (neu): Jeder Treffer hält das Spiel 0,15 s an; die treffende Kugel bleibt 0,9 s vergrößert mit Ring stehen. Prüfen: Erkennt man die Ursache? Fühlt sich der Stopp richtig an oder wie ein Ruckler (`HITSTOP_HIT` in `src/sim/tuning.ts`)? Die Bombe nach dem Treffer hat dadurch rund 0,28 s statt 0,13 s Reaktionszeit: zu leicht?
- [ ] **Finale (Stage 4)**: Die Zwischenbewertung c89799a gab für die Kurve nur 3 statt 4. Ursache: Lanzen statt Wände (Runde 1) und Ringstart am Rumpfrand (Runde 2) senkten die Bot-Fehler in Stage 4 von 1,50 auf 0,71, fast alles in den damaligen Pontifex-Phasen 2 und 3 (die zweite ist seit Z1 gestrichen). Wände sind vor allem für den Bot schwer. Als Ausgleich hat Pontifex P2 (damals P3) jetzt eine zusätzliche Streuwelle (Bot: 0,88, mehr Grazes). Bitte von Hand prüfen, ob Stage 4 der Höhepunkt ist (`?stage=4&boss=2&phase=2`).

## Paket B: Übung nach Game Over, Punkte-Etiketten, Geist, Tagesritus, Replay-Dateien

- [ ] **Übung nach Game Over** (neu): In `?stage=2&boss=2&phase=2` alle Leben verlieren. Findet man den Punkt „Üben“ sofort? Reichen außerhalb von Bosskämpfen 10 s Anlauf?
- [ ] Punkte-Etiketten: mit frischem Speicher spielen (http://localhost:5173/?stage=1&t=20 im privaten Fenster) - sind GRAZE/KETTE/NAH im Spiel lesbar, verständlich und nicht störend?
- [ ] Geist: einen Kampagnenlauf bis Game Over spielen, in den Einstellungen GEIST (BESTLAUF) einschalten und neu starten - wirkt der Geist je wie das eigene Schiff, ein Gegner oder eine Kugel? Hilft der Punktevergleich?
- [ ] Tagesritus: http://localhost:5173/?daily - ist die Tagesaufgabe (Stage, Schiff, Weihen) spannend und schaffbar, an zwei verschiedenen Tagen spürbar anders? Passt das Hauptmenü mit 8 Einträgen?
- [ ] Replay-Dateien: REKORDE - REPLAYS (nach einem vollen Lauf) - den Bestlauf speichern, in einem zweiten Browser per Enter und per Tippen laden: öffnet sich der echte Dateidialog, läuft das Replay vollständig und richtig bis zum Ende?
