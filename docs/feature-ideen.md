# Feature-Ideen: Was Ferrum Sanctum besonders machen könnte

Stand 2026-11-29. Zum Einschätzen und Abarbeiten. Alle 14 sind als erste spielbare Fassung umgesetzt; offene Prüffragen stehen in `docs/playtest-todo.md`. Die Texte unten beschreiben den Stand vor dem Bau. **2026-11-29: Alle 14 Ideen hat der Nutzer zur Umsetzung freigegeben (auch die mit ⚠).**

## So benutzt du die Datei

- In der Spalte **Urteil** eintragen: `ja`, `nein` oder `später`.
- Umgesetzt wird nur, was `ja` hat, eine Idee nach der anderen. Danach **Status** auf `erledigt (Commit)` setzen.
- Wirkung und Aufwand sind meine Schätzung, nicht gemessen. Aufwand: **S** = eine Runde, **M** = 2–4 Runden, **L** = größeres Paket.
- ⚠ = berührt eine Entscheidung von dir (eine Signatur-Mechanik: nein, ein Schwierigkeitsgrad) oder die Story. Ohne dein `ja` fasse ich das nicht an.

## Kurzfazit

Das Spiel hat das Übliche eines guten Shmups schon: Graze, Multiplikator, Klassen, Upgrades, Übung, Replays, Boss-Rush, Erfolge. Mehr davon macht es nicht besonders. Das Eigene ist die Story: **Das Eisen erinnert sich, und jeder Sieger wird der nächste Pontifex.** Das erzählt bisher nur der Text. Am meisten Potenzial sehe ich darin, es spielbar zu machen (E1–E3). Das ist meine Einschätzung; keine Quelle belegt, dass gerade diese Ideen gut ankommen.

## Übersicht

| Nr | Idee | Wirkung | Aufwand | ⚠ | Urteil | Status |
|----|------|---------|---------|---|--------|--------|
| E1 | Dein Vorgänger ist der Endgegner | hoch | L | ⚠ | ja | erledigt (d873dc7) |
| E2 | Wracks früherer Läufe | mittel–hoch | M | ⚠ | ja | erledigt (77ffb90) |
| E3 | Der Chor reagiert auf deine Spielweise | mittel | M | ⚠ | ja | erledigt (639efd1) |
| S1 | Cancel als Belohnung ausbauen | hoch | S–M | | ja | erledigt (773c778) |
| S2 | Graze lädt etwas Spürbares auf | mittel–hoch | M | ⚠ | ja | erledigt (a00276b) |
| S3 | Nähe-Bonus (Point Blank) | mittel | S | | ja | erledigt (1d24c92) |
| M1 | Ghost: gegen den eigenen Bestlauf fliegen | mittel | M | | ja | erledigt (4211708) |
| M2 | Tagesritus (Lauf des Tages) | mittel | M | | ja | erledigt (55bf8dc) |
| M3 | Gelübde: freiwillige Erschwernisse | mittel | S–M | ⚠ | ja | erledigt (970ffa8) |
| M4 | Replay als Datei teilen | niedrig–mittel | S | | ja | erledigt (3504a55) |
| L1 | Übungsangebot nach dem Game Over | mittel | S | | ja | erledigt (f9ce24e) |
| L2 | Punkte-Aufschlüsselung während des Laufs | niedrig–mittel | S | | ja | erledigt (f0d231b) |
| P1 | Ein unvergesslicher Moment je Stage | hoch | L | | ja | erledigt (5ed2b94) |
| P2 | Eigene Bosssprache je Stage | mittel–hoch | M | | ja | erledigt (c1eb335, 9a60c1c) |
| Z1 | Leitlinie: ein Lauf dauert 10–15 Minuten | hoch | S–M | ⚠ | ja | erledigt (Commit „Z1“), Playtest offen |
| B1 | Boss-Flucht verständlich machen | hoch | S | | ja | erledigt (Commit „B1“) |
| B2 | Upgrade-Wahl ausbalancieren (Kombi-Pakete) | hoch | M | ⚠ | ja | erledigt (Commit „B2“), Playtest offen |
| B3 | „NAH“-Etikett wirkt wie NaN | mittel | S | | ja | erledigt (Commit „B3“) |
| T1 | Story verständlich machen: Prolog, Funkpartner vorstellen, Auftrag | hoch | M | ⚠ | ja | Texte zur Freigabe in `t1-texte.md`, noch nicht gebaut |
| N1 | Kopierbare Scorecard | mittel | S | | ja | erledigt (Commit „N1“; PNG-Karte war optional, nicht gebaut) |
| N2 | Gemeinsame Online-Bestenliste | hoch | L | ⚠ | später, erst Machbarkeitsprobe | Machbarkeitsprobe erledigt (machbar, siehe status.md); Server nicht gebaut |

## E · Eigenes aus der Story

### E1 · Dein Vorgänger ist der Endgegner ⚠
Nach einem Sieg wird dein Schiff gespeichert (Klasse, Upgrades, Bewegungen aus dem Bosskampf). Im nächsten Lauf fliegt der Pontifex in einer neuen Schlussphase als genau dieses Schiff und bewegt sich nach deinen Eingaben.
- **Warum:** Die Story-Bibel sagt das schon („du wirst der neue Pontifex“). Replays mit Eingaben pro Tick gibt es.
- **Offene Punkte:** Dein Pfad entstand als Antwort auf andere Kugeln; ob er als Bossbewegung gut spielbar ist, muss ein Prototyp zeigen. Der Boss braucht eigene faire Patterns, nur die Bewegung kommt von dir. Der gespeicherte Pfad muss Teil des Replays werden, sonst sind Replays nicht mehr deterministisch. Ändert das Finale.
- **Erster Schritt:** Prototyp hinter einem Debug-Sprung, nur Bewegung, ein Pattern.

### E2 · Wracks früherer Läufe ⚠
Wo du in früheren Läufen gestorben bist, treibt in derselben Stage dein Wrack vorbei. Der Chor nennt dich beim Namen deiner Klasse. Wer es zerschießt, bekommt Reparatur oder Punkte.
- **Warum:** „Das Eisen nimmt die Seelen derer, die darin sterben.“ Jeder Fehlversuch hinterlässt etwas. Ähnlich dem Blutfleck-Prinzip aus Souls-Spielen (Vergleich aus meinem Wissen, nicht recherchiert).
- **Offene Punkte:** Nur Optik ist billig und lässt die Sim unverändert. Mit Belohnung braucht es Replay-Daten und eine Regel für Highscores. Neue Funktexte sind Story und deine Sache.

### E3 · Der Chor reagiert auf deine Spielweise ⚠
Funksprüche hängen davon ab, was du tust: viel Graze, viele Bomben, viele Continues, makellose Bossphase.
- **Warum:** Aus linearem Text wird ein Gegenüber. Die Sim bleibt unverändert, die Dialoge laufen schon nebenher.
- **Offene Punkte:** Die Texte musst du freigeben.

## S · Spieltiefe und Gefühl

### S1 · Cancel als Belohnung ausbauen
Gegner-Kugeln werden schon an einigen Stellen gelöscht, teils zu Items. Ausbau: Große Gegner und jede beendete Bossphase wandeln sichtbar alle ihre Kugeln in Items um, die zum Schiff strömen, mit steigender Tonfolge.
- **Warum:** In Cave-artigen Shmups sind Cancels ein Kern des Scorings, und ihr Zeitpunkt ist eine Risiko-Entscheidung ([DoDonPachi-Analyse](https://sites.google.com/view/dodonpachi-info/how-the-bullet-cancels-on-stage-3-work), [Shmups Wiki](https://shmups.wiki/library/1cc)).
- **Zuerst prüfen:** Welche Fälle heute schon Items geben (`cancelBullets` in `sim/world.ts`), damit nur die Lücke gebaut wird. Sim-Änderung: Replay-Version erhöhen.

### S2 · Graze lädt etwas Spürbares auf ⚠
Graze füllt eine Leiste. Volle Leiste: kurz stärkerer Schuss, oder eine Ladung, die Kugeln in der Nähe in Items verwandelt.
- **Warum:** Die letzte Bewertung nennt die direkte Graze-Belohnung klein (aus Code und Bot-Lauf gerechnet). In einem Anfängerbericht zu *Danmaku Unlimited 3* wird eine per Graze gefüllte Leiste für Angriff oder Verteidigung positiv beschrieben ([Blog](https://hookshotchargebeamrevive.wordpress.com/2026/05/25/a-novices-journey-to-enjoying-shmups/), Einzelmeinung).
- **Offene Punkte:** Das wäre praktisch eine Signatur-Mechanik. Verschiebt das ganze Balancing.
- **Kleine Variante ohne ⚠:** Nur Punktwert und Rückmeldung (Ton, Funken) beim Graze stärken, Aufwand S.

### S3 · Nähe-Bonus (Point Blank)
Abschüsse aus kurzer Distanz geben mehr Punkte, mit größerem Popup.
- **Warum:** Belohnt aktives Spiel; ein verbreiteter Rat aus Cave-Scoring ist, nah am Gegner zu bleiben ([shmups-Forum](https://shmups.system11.org/viewtopic.php?p=114044)).
- **Offene Punkte:** Rammengel, Minen und Kapseln machen Nähe gefährlich, was gut passt, aber getestet werden muss.

## M · Wiederkommen

Hinweis: Ohne Server gibt es keine verlässliche gemeinsame Bestenliste, weil lokale Werte manipulierbar sind ([Erfahrungsbericht](https://solodevstack.com/blog/daily-challenges-shareable-seeds-no-server)).

### M1 · Ghost
Der eigene Bestlauf fliegt halb durchsichtig mit, dazu „+/- Punkte“ im Vergleich.
- **Offene Punkte:** Der Ghost braucht eine zweite Simulation oder aufgezeichnete Positionen. Lesbarkeit: Er darf nie wie das eigene Schiff oder eine Kugel wirken. Standard: aus.

### M2 · Tagesritus
Aus dem Datum entsteht ein Lauf, der für alle gleich ist: Startwert plus feste Modifikatoren (z. B. vorgegebene Klasse und Weihen, Boss-Auswahl), eigene Bestwerte und Tagesserie.
- **Warum:** Geht ohne Server; Spieler können Punkte am selben Tag vergleichen ([Bericht](https://dev.to/horushe/the-date-is-your-database-building-a-daily-puzzle-game-with-no-backend-2c56)).
- **Offene Punkte:** Ein neuer Startwert allein ändert hier wenig, weil die Stages feste Zeitleisten sind und die Sim den Zufall nur an wenigen Stellen nutzt. Ohne Modifikatoren lohnt es sich nicht.

### M3 · Gelübde ⚠
Vor dem Lauf wählbar: ohne Bombe, ohne Panzerung, nur Fokus. Dafür Punktefaktor und ein Siegel in der Bestenliste.
- **Warum:** Passt zum Büßer-Thema.
- **Offene Punkte:** Grenzt an die Entscheidung „ein Schwierigkeitsgrad“. Braucht eigene Bestwerte.

### M4 · Replay teilen
Bestlauf als Datei speichern und eine fremde Datei ansehen.
- **Warum:** Beschrieben als serverloser Weg zum Vergleichen ([Beispiel](https://dev.to/yurukusa/your-indie-game-doesnt-need-a-leaderboard-server-heres-what-i-built-instead-j4n)).
- **Offene Punkte:** Fremde Dateien müssen streng geprüft werden. Replays gelten nur für dieselbe Replay-Version, nach Balance-Änderungen verfallen sie.

## L · Einsteiger

### L1 · Übungsangebot nach dem Game Over
Der Game-Over-Bildschirm bietet direkt „Diese Bossphase üben“ an. Übung samt Phasenwahl gibt es schon, nur der kurze Weg fehlt (vor dem Bau prüfen).
- **Warum:** Übungswerkzeuge werden als wichtig und oft fehlend genannt ([Diskussion](https://www.neogaf.com/threads/ketsui-deathtiny-guilty-gear-xrd-and-the-importance-of-a-solid-training-mode.1472575/)).

### L2 · Punkte sichtbar erklären
Kurze Etiketten an Popups („GRAZE“, „KETTE“, „NAH“), nur in den ersten Läufen.
- **Warum:** Wie Indie-Shmups ihr Scoring erklären, ist ein eigenes Thema ([Artikel](https://www.patreon.com/electricunderground/posts/article-indie-57558853), nur Titel gesehen).
- **Offene Punkte:** Zusätzlicher Text kämpft gegen die Lesbarkeit.

## P · Momente, die hängen bleiben

### P1 · Ein unvergesslicher Moment je Stage
Je Stage ein einmaliges Ereignis, das den Hintergrund zum Spielfeld macht. Beispiele: Stage 1: Eine Gießerei kippt durchs Bild und lässt nur eine Gasse. Stage 2: Das Flaggschiff feuert aus dem Hintergrund eine angekündigte Breitseite. Stage 3: Flug durch einen Festungstunnel, der sich verengt. Stage 4: Die Vigil „öffnet die Augen“, bevor der Pontifex kommt.
- **Warum:** Das eigene Design-Dokument fordert Landmarken und einen eigenen Moment je Stage. Set-Pieces gibt es, aber ob sie schon so wirken, hat niemand beurteilt.
- **Offene Punkte:** Braucht vermutlich neuen Engine-Code (Hindernisse), obwohl Stages reine Daten sein sollen: einmal als allgemeines Ereignis bauen. Erst ein Moment als Probe.

### P2 · Eigene Bosssprache je Stage
Jede Stage bekommt ein Pattern-Merkmal, das nur ihre Bosse haben.
- **Warum:** Die letzte Bewertung sah in den betrachteten Phasen von Stage 1–3 oft dasselbe Vokabular (Wand mit Lücke, Ringe, Rautenlinie).
- **Offene Punkte:** Erst nach deinem Playtest, sonst wird Ungeprüftes nochmals umgebaut.

## Empfohlene Reihenfolge

1. **Vorher: dein Playtest** (`docs/playtest-todo.md`), vor allem die Schwierigkeit in Stage 3 und 4. Es liegt viel Ungetestetes herum.
2. **S1** und **L1**: klein, wenig Risiko, kein ⚠.
3. **E2 nur als Optik** als erster Test, ob „das Eisen erinnert sich“ im Spiel trägt.
4. Wenn ja: **E1** als Prototyp, danach entscheiden.
5. **P1** mit genau einem Moment.

## Grenzen der Recherche

Sieben Websuchen; ausgewertet habe ich nur deren Zusammenfassungen, keine Seite selbst gelesen. Die Zusammenfassungen ordnen nicht jede Aussage eindeutig einer Seite zu; einige Links habe ich deshalb nach Titel zugeordnet. Die Quellen sind überwiegend Foren, Blogs und Entwicklerberichte. Zu *Ikaruga*, *Crimzon Clover* und den Scoring-Details von *ZeroRanger* kam nichts Brauchbares. Umfragen oder Zahlen dazu, was Spieler an ein Shmup bindet, habe ich nicht gefunden. Die E-Ideen und die Stage-Momente sind eigene Vorschläge.

## Z · Projektziel

### Z1 · Ein Lauf dauert 10–15 Minuten ⚠ (vom Nutzer festgelegt)
Ein kompletter Durchlauf soll ein Ritt sein: höchstens 10–15 Minuten, mit hohem Tempo und in sich abgeschlossen. Abwechslung entsteht durch Dichte, nicht durch Länge: viele Gegnertypen, Aufgaben und Momente auf wenig Zeit.
- **In `docs/design.md` und `CLAUDE.md` als feste Regel aufnehmen.** Die Design-Doku sagt noch „4 Stages à 3–4 Minuten“, das passt rechnerisch, aber Bosse und Dialoge kommen dazu.
- **Stand im Code (grob):** Die Stage-Zeitleisten enden jeweils bei ca. 142–144 s (zusammen ca. 9,5 min). Die Zeitlimits aller Bossphasen ergeben zusammen ca. 1.150 s (ca. 19 min), wenn jede Phase ausläuft. Dazu kommen Dialoge, Upgrade-Wahl und Übergänge. Wie lang ein echter Lauf dauert, ist unklar.
- **Messen:** Bot-Probe über mehrere Seeds und alle Klassen: Gesamtdauer, Anteil Stage / Boss / Dialog / Menüs, Bosszeit je Boss. Ziel: Median 12–14 min, ein guter Lauf unter 15 min.
- **Stellschrauben, falls zu lang:** Boss-HP und Phasenzeiten kürzen (lieber weniger, dafür markantere Phasen, z. B. höchstens 3 je End-Boss und 2 je Mid-Boss). Den Vorgänger (E1) als Teil des Pontifex statt als 60-s-Zusatzphase. Dialoge vor und nach Bossen auf je 1–2 Zeilen begrenzen. Übergänge (Explosion, Ergebnis, Upgrade-Wahl) straffen. Keine Stage-Abschnitte ohne neue Idee.
- **Regel für neue Features:** Neues darf die Laufzeit nicht verlängern, sondern ersetzt Vorhandenes oder macht es dichter.

## B · Beobachtungen aus dem Playtest

### B1 · Boss-Flucht verständlich machen
Beobachtung: Mitten im Bosskampf wirkt es, als würde der Boss einfach verschwinden. Das ist kein Bug: Läuft die Zeit der letzten Phase ab, fliegt der Boss ohne Bonus davon (`updateBoss` in `sim/enemies.ts`, `fleeing`). Bei früheren Phasen springt er ohne Bonus in die nächste. Der Timer steht nur klein im HUD und blinkt in den letzten 5 s.
- **Umsetzung:** Beim Ablauf ein Banner (DE „ENTKOMMEN“ / EN „ESCAPED“, bei Zwischenphasen „ZEIT ABGELAUFEN“ / „TIME OUT“), eigener Klang, der Boss fliegt sichtbar langsam aus dem Bild statt mit 90 px/s. Ab 10 s Restzeit Timer größer und rot. Ergebnis-Bildschirm zeigt „Boss entkommen“.
- **Zusätzlich prüfen:** Wie oft laufen Phasen ab, je Klasse und ohne Feuerraten-Upgrade? Per Bot-Probe messen. Wenn Bastion oder Läufe ohne Feuerrate oft in den Timeout laufen, sind HP und Phasenzeit zu knapp. Das hängt direkt mit B2 zusammen.
- Nur Darstellung und Audio, die Sim bleibt unverändert (außer der Fluchtgeschwindigkeit: dann Replay-Version erhöhen).

### B2 · Upgrade-Wahl ausbalancieren ⚠
Beobachtung: „Feuerrate +33 %“ ist klar besser als z. B. „+1 Leben“. Die Wahl ist zu eindeutig.
- **Befund im Code:** Feuerrate wechselt von `every` auf `everyFast`. Das sind je Klasse unterschiedliche Sprünge: Pilger 3→2 Ticks (+50 %), Zelot 4→3 (+33 %), Bastion 6→5 (+20 %). Der Kartentext sagt immer „+33 %“, das ist für zwei Klassen falsch. Feuerrate steigert Schaden, Punkte und Bosstempo zugleich und senkt das Timeout-Risiko (B1). „+1 Leben“ ist dagegen nur Absicherung, und Extra-Leben gibt es zusätzlich über Punkte.
- **Ziel:** Jede Karte soll in einer Situation die beste Wahl sein. Die Entscheidung hängt von Spielweise und Lage ab, nicht von einer Rechnung.
- **Favorit des Nutzers: Kombi-Pakete.** Jede Karte ist ein Paket aus zwei Upgrades, meist ein Angriffs- und ein Verteidigungsteil. Starke Teile werden mit schwachen gepaart, damit die Pakete ähnlich viel wert sind. Die Wahl wird dann eine Frage der Spielweise und nicht der Rechnung. Namen passend zur Story als Reliquien:

  | Paket (DE / EN) | Inhalt | Für wen |
  |---|---|---|
  | Märtyrerzorn / Martyr's Fury | Feuerrate + 1 Leben | Allrounder, nimmt der Feuerrate ihre Alleinstellung |
  | Eiserne Wacht / Iron Watch | +1 Panzerung + 1 Begleitgeschütz | Wer nah ran will und Treffer einsteckt |
  | Weiter Segen / Wide Blessing | Streuschuss + 1 Bombe pro Leben | Popcorn-Räumer, Notfall-Spieler |
  | Gerichtslanze / Lance of Judgement | Fokusschuss + 1 Panzerung | Boss-Spezialist, viel im Fokus |
  | Chor der Klingen / Choir of Blades | 2 Begleitgeschütze, keine Verteidigung | Risiko-Paket für Score-Jäger |
  | Letzte Ölung / Last Rites | +2 Leben + 1 Bombe, kein Angriff | Rettungspaket, wenn es eng ist |

  - Die Auswahl zieht 3 Pakete. Mindestens eines ist eher defensiv, und ein Paket, dessen Teile alle schon voll ausgebaut sind, wird nie gezogen. Ist nur ein Teil voll, wird der andere doppelt gewertet oder das Paket ersetzt.
  - Pakete werden als Daten definiert (`data/upgrades.ts`: `parts: [{ id: 'rate' }, { id: 'life' }]`). Die Einzel-Upgrades bleiben die Bausteine, die Sim ändert sich kaum.
  - Die Karte zeigt beide Teile mit Symbol und das Schiff der nächsten Stufe.
  - Die reinen Pakete (nur Angriff oder nur Verteidigung) sorgen dafür, dass es weiter echte Entscheidungen gibt, nicht nur „alles ein bisschen“.
- **Weitere Optionen (zum Kombinieren mit den Paketen):**
  1. *Angleichen:* Feuerrate für alle Klassen einheitlich etwa +20–25 % (Schussintervall in Bruchteilen von Ticks oder Schaden statt Intervall), Text stimmt dann. Defensive Karten aufwerten: „+1 Leben und Panzerung voll“, „+1 Panzerung, sofort aufgefüllt“.
  2. *Kategorien:* Jede Auswahl zeigt eine Angriffs-, eine Verteidigungs- und eine Sonderkarte. So steht nie zweimal Angriff gegen Verteidigung im Wettbewerb.
  3. *Preis:* Starke Angriffskarten kosten etwas („Feuerrate +33 %, −1 Bombe pro Leben“).
  4. *Lage-abhängig:* Wer mit wenig Leben ankommt, bekommt eine stärkere Verteidigungskarte angeboten (z. B. „+2 Leben“).
- **Messung:** Bot-Kurve und Bosszeiten je Karte vergleichen (gleiche Seeds, je eine Karte erzwungen). Danach Playtest.
- **⚠:** Ändert Balancing und alle Bestwerte. Replay-Version erhöhen, alte Bestenlisten ggf. als „v1“ markieren.

### B3 · „NAH“-Etikett wirkt wie NaN
Beobachtung: Bei manchen Abschüssen steht statt einer Zahl „NAH…“. Unklar, ob Nahkampf oder ein Fehler (NaN).
- **Befund im Code:** Kein Fehler. Es ist das Erklär-Etikett aus L2 (`ui/score-tags.ts`, `hud.tag.close` = „NAH“ / „CLOSE“). Es erscheint bei Abschüssen in der Nähe des Schiffs (Bonus ab ×1,5), höchstens 5-mal pro Lauf, mindestens 4 s Abstand, 900 ms lang, direkt unter dem Punkte-Popup. Bei Nahkampf-Kills erscheint stattdessen „NAHKAMPF ×3“.
- **Problem:** „NAH“ in Großbuchstaben und Pixel-Schrift liest sich wie „NaN“. Das Etikett erklärt nicht, was es bedeutet, und wirkt deshalb wie ein Bug. Möglicherweise verdeckt es auch die Punktzahl darüber.
- **Umsetzung:** Text mit Bonus statt Einzelwort: DE „NAH ×1,5“ bzw. „NÄHE-BONUS“, EN „CLOSE ×1.5“ (tatsächlicher Faktor eingesetzt). Prüfen, dass Etikett und Punktzahl nie überlappen (Etikett unter dem Wrack, Zahl darüber). Einmal im Hilfe-Bildschirm „Punkte“ mit Beispielbild erklären.
- Nur UI, keine Sim-Änderung.

## T · Story

### T1 · Story verständlich machen ⚠
Beobachtung: Man wird von einem Verbündeten angefunkt, weiß aber nicht, wer das ist. Unklar bleibt auch, was es mit dem Büßen auf sich hat und warum man auf andere Schiffe schießt.
- **Grundlage:** Die Story-Bibel hat jetzt die Abschnitte „Der Konflikt“ und „So erfährt der Spieler die Story“ (neu exportieren nach `docs/story.md`). Kurzform: Das heilige Eisen ist erwacht, seine Schiffe haben ihre Besatzungen getötet. Die Synode schickt Büßer, um die Orte zu reinigen. Wer es zur Vigil schafft, dem wird vergeben (angeblich).
- **Umsetzung, in dieser Reihenfolge:**
  1. Erste Funkzeilen je Klasse umschreiben: Der Auftrag wird klar gesagt statt angedeutet (DE und EN).
  2. Funkbox zeigt beim ersten Auftritt Name und Rolle der Figur.
  3. Stage-Titelkarte mit einer Zeile Auftrag.
  4. Prolog je Klasse: 4–5 Standbilder mit Text, überspringbar, im Menü wiederholbar.
  5. Gegner-Sprites mit glühenden Eisen-Adern.
  6. Später: Archiv im Menü.
- **Konsistenz prüfen:** Stage 1 heißt im Spiel „Ignis Prime“, Hasks Dialoge und die Story-Bibel sagen „Calyx“. Einen Namen festlegen.
- Keine Sim-Änderung. Die Texte gibt der Nutzer frei.

## N · Teilen & Vergleichen

### N1 · Kopierbare Scorecard
Am Ende eines Laufs (Sieg oder Game Over) ein Knopf „Ergebnis kopieren“. Er legt einen kurzen Text in die Zwischenablage, der sich in WhatsApp, Discord oder Social Media einfügen lässt.
- **Beispiel (EN):**
  ```
  FERRUM SANCTUM · Zealot
  Stage 3 ▰▰▰▱ · Boss 5/8
  2,431,900 pts · ×4.2 max · 312 grazes
  Vows: no bomb
  evershauke.github.io/FerrumSanctum
  ```
- **Details:** Fortschrittsbalken nach erreichter Stage und besiegten Bossen. Sprache folgt der Spieleinstellung. Beim Tagesritus (M2) Datum und Tagesnummer dazu, damit Läufe vergleichbar sind. Optional zusätzlich als PNG-Karte im Pixel-Look (Canvas-Export) über die Teilen-Funktion des Browsers.
- Rein UI, keine Sim-Änderung. Fallback, wenn die Zwischenablage gesperrt ist: Text markierbar anzeigen.

### N2 · Gemeinsame Online-Bestenliste ⚠
Langfristiges Ziel: Bestenlisten werden synchronisiert, und man kann eine Liste mit Freunden teilen.
- **Grundproblem:** GitHub Pages ist statisch, es braucht also einen kleinen externen Dienst. Lokale Punktzahlen sind leicht zu fälschen.
- **Der Vorteil dieses Spiels:** Die Simulation ist deterministisch, und Replays speichern die Eingaben. Der Server kann deshalb das eingesendete Replay selbst nachspielen und nur die Punktzahl übernehmen, die dabei herauskommt. Das ergibt überprüfte Bestwerte ohne Konten.
- **Vorschlag Technik:** Cloudflare Worker mit D1 oder Supabase. Ein ganzer Lauf sind über 100.000 Sim-Ticks, und kostenlose Tarife geben pro Anfrage meist nur sehr wenig Rechenzeit. Das Nachprüfen braucht deshalb vermutlich einen bezahlten Tarif, eine Warteschlange oder einen kleinen eigenen Server (Limits vorher nachlesen). Der Worker führt `src/sim` ohne Rendering aus (wie die Vitest-Proben). Limits für Replay-Größe und Einsendungen pro Minute.
- **Teilen:** Neben der globalen Liste private Gruppen-Listen per Code oder Link („Liste beitreten: ASH-4821“). Ein Lauf wird an alle Listen gesendet, in denen man ist.
- **Stufen:**
  1. Globale Liste pro Modus (Kampagne, Boss-Rush, Tagesritus) und Klasse, Name frei wählbar, Replays nachgeprüft.
  2. Gruppen-Listen per Code.
  3. Replays aus der Liste ansehen (es gibt schon den Replay-Player).
- **Offene Punkte:** Namen moderieren (Filter, Melden). Datenschutz: Name und Punktzahl sind wenig. Eine Datenschutzerklärung auf der Seite gehört trotzdem dazu, sobald ein Server Daten speichert, weil der Server auch IP-Adressen sieht. Replay-Versionen: Nach Balancing-Änderungen (B2) neue Saison der Liste.
- **Erster Schritt:** Machbarkeitsprobe, ob die Sim im Worker läuft und innerhalb der CPU-Grenzen ein ganzes Replay schafft.
