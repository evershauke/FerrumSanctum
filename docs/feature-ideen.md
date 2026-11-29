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
