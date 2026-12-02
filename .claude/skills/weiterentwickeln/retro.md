# Retrospektiven zu /weiterentwickeln

Neueste oben. Ziel: mehr spürbare Runden je Token.

## 2026-12-02 (4), 1 von 1 Runde, Schwerpunkt Spielstart und Hook, von Hand gestartet
- Geliefert: 72a53f0, erste Welle in Stage 1 fliegt in den Schuss (erster Abschuss nach 2 statt 8 s), eine Zeile Daten plus Replay v28.
- Subagent-Token: keine. Dauer kurz, Messung im Screenshot vor der Änderung war der Hebel.
- Verschwendung: keine nennenswerte; die Bot-Proben bestätigten nur, dass sich S1 nicht verschiebt.
- Geändert: SKILL.md unverändert.
- Beobachtung: Ein benannter Schwerpunkt führt schneller zu einem kleinen, spürbaren Treffer als die freie Auswahl bei erreichter Inhalts-Grenze.

## 2026-12-02 (3), 0 von 1 Runde, von Hand gestartet, erster Lauf nach Umstellung auf Dauerbetrieb
- Geliefert: kein Spiel-Commit. Rundgang und Stage-1-Eröffnung zeigten keinen Fehler; Lesbarkeit und Kurve warten auf den Playtest, die Inhalts-Grenze (3 ungetestete) ist erreicht.
- Subagent-Token: keine.
- Verschwendung: der erste Rundgang zeigte Boss 4 noch im Dialog und den Boss-Tod ohne Treffer, also zwei Bilder ohne Aussage.
- Geändert: tour.sh überspringt Dialoge mit K und zielt auch beim Boss-Tod; shot.mjs kennt KeyK. SKILL.md unverändert.
- Beobachtung: Mit erreichter Inhalts-Grenze und wartendem Playtest bleibt dem Dauerbetrieb wenig Spürbares; der nächste Hebel ist Technik (Kaltstart-Hänger laut Bewertung A).

## 2026-12-02 (2), 3 von 5 Runden, Schwerpunkt neue Inhalte (ohne Subagents)
- Geliefert: Akolythen-Lichtvorhang S4 e9b87bd, Sprengsätze S3 6c7f2ed, Erzbrecher S3 f614835; alle ersetzen geliehene Wellen. Runden 4–5 ausgelassen: drei neue Gegner warten erst auf den Playtest.
- Subagent-Token: keine.
- Verschwendung: ein Querschläger-Gegner fertig gebaut, dann vom Test "Bosssprache nur für Bosse" gestoppt und verworfen; die Regel stand in docs/status.md.
- Nacharbeit: Akolythen-Sprite zu dunkel, Erzbrecher-Rinnen zu dünn (je eine Nachrunde nach dem Screenshot). tour.sh hing ohne timeout bei parallelen Chromes.
- Geändert: SKILL.md "Umsetzen" verweist bei neuen Gegnern auf die Boss-Vorbehalte in status.md; tour.sh bekommt timeout je Aufnahme.

## 2026-12-02, 2 von 5 Runden, Schwerpunkt visuell (ohne Subagents)
- Geliefert: Boss-Trefferblitz d8a8219 (Bosse blieben unter Dauerfeuer weiß), Stage-Titel als Kapitelüberschrift 2928cdc. Runden 3–5 ausgelassen: übrige Kandidaten waren gewollt oder warten auf Mensch (Funkzeilen-Texte, Bastion-Sprite).
- Subagent-Token: nur die Bewertung.
- Verschwendung: rund 15 einzelne Screenshot-Sitzungen, um Bildfehler zu suchen; Boss-Aufnahmen scheiterten mehrfach am Intro-Dialog.
- Nacharbeit: Stage-Titel brauchte zwei Layout-Runden (Ziffer ohne x-Position, Überlappung mit der Auftragszeile).
- Geändert: `tour.sh` macht den Rundgang in einem Aufruf; SKILL.md nennt es unter "Auswählen".

## 2026-12-01 (2), 3 von 5 Runden mit Subagents (Nutzerwunsch)
- Geliefert: Übungsmenü-Fix 9dbdf91 (selbst), Mid-Boss-Musik 4175219 (Subagent), Schildträger S2 127001d+8054947 (Subagent). Runden 4/5 bewusst ausgelassen: nichts Störendes im Bild gefunden, 70 Punkte warten auf den Playtest.
- Subagent-Token: Schildträger 109k, Musik etwa gleich viel.
- Verschwendung: beide Subagents hoben die Replay-Version auf denselben Wert (23), daher Nachbesserung auf 24.
- Fehler: `Remove-Item -Recurse` auf einem Worktree-Rest folgte der node_modules-Junction und löschte Pakete im Hauptordner (`npm ci` nötig). Der Vite-Server des Subagents lief weiter und sperrte das Löschen.
- Geändert: SKILL.md nennt den sicheren Weg zum Entfernen von Worktrees und das Beenden der Subagent-Server.

## 2026-12-01, 5 Runden mit Subagents (Nutzerwunsch)
- Geliefert: Sühnepuls-Leiste 77db27d (selbst), Grundton je Stage 170e606+b776bef, Bohrer S3 6b17dca, Demo im Menü d0ff75b, Englisch 1f4e1e6..84431a3; Bewertung d78009c (A5 B4 C4 D4 E4 F4 H3 I4).
- Subagent-Token: Bewertung 78k, Farbton 77k, Bohrer 92k, Demo 81k, Englisch 148k (90 Aufrufe).
- Verschwendung: Demo-Auftrag ohne Vorprüfung vergeben, der Attract-Modus existierte schon (nur kleine Ergänzung). Bewertung H 3 beruhte auf ungesehenen, aber vorhandenen Tipps.
- Nacharbeit: Englisch-Agent stellte shot.mjs fest auf en-US (hätte alle späteren Bilder englisch gemacht); eigene Sühnepuls-Beschriftung überlappte die Funkbox, erst im EN-Vergleichsbild gesehen.
- Geändert: SKILL.md verlangt vor einem Subagent-Auftrag eine Suche, ob es die Funktion schon gibt.

## 2026-11-30, Playtest-Umsetzung (3 Pakete)
- Geliefert: d3f0def Finale, eee362b Schussklang, f35ff7f+92557e4 Übergang (Subagent im Worktree, parallel ohne Konflikt).
- Nacharbeit: erste Finale-Verschärfung (nur Tempo/Dichte) bewegte die Bot-Fehler nicht; erst gezielte Wände wirkten. Lehre: bei "zu leicht" zuerst neue Bedrohungsform, nicht Zahlen drehen.

## 2026-11-30, 5 Runden, Schwerpunkt detaillierte Grafik
- Geliefert: Bosse 0147270, Lampen 2e2fc15, Schiffe fc27345, Trümmer 46e0185, Kulissen a5a95d0 (Subagent); Bewertung f20cb96 (A 4 B 4 C 4 D 4 E 4 F 4 H 4 I 5).
- Subagent-Token: Kulissen 179k (11 min), Bewertung 164k (12 min).
- Mix: Der Subagent lief parallel zu vier eigenen Runden, ohne Dateikonflikte.
- Verschwendung: Boss-Bilder bei Sekunde 13 und 18 (Boss noch nicht im Bild, erst ab etwa 20 s) und Trümmer-Bilder zu Zeiten ohne Gegner.
- Geändert: `sheet.cjs` (Kontaktbogen) liegt neben dem Skill, eine Zeile in SKILL.md.

## 2026-11-30, zweimal 5 Runden: Lesbarkeit und Anzeigen, dann Schwerpunkt Trefferfeedback
- Geliefert: 5 Runden (bis 40b9292), Freeze-Fix 2ec7e6d, Trefferfeedback: Klang 390921a (Subagent), ec44616, 7d30e1b, a9eec25, 56dcdbc; Bewertungen 40b9292 (A 2) und fd0a9e8 (A 4).
- Subagent-Token: Klang 95k (3 min), Bewertungen 156k (18 min) und 164k (29 min).
- Fehler: Ablauf einer Boss-Phase fror seit 4d4ad60 das Bild ein; keine Prüfung hatte eine Boss-Zeit mit laufendem Audio ablaufen lassen. Erst der Bewerter fand es.
- Nacharbeit: Neue Sprites sind in Pixi anfangs sichtbar; das warf Fehler in jedem Frame, die Browser-Prüfung fing es vor dem Push.
- Geändert: SKILL.md verlangt die Browser-Prüfung mit gestartetem Audio.

## 2026-11-30, 5 Runden: Overlays, Funkbox, Festung, Menütexte, Boss-Eröffnungen
- Geliefert: 4 eigene Runden (8ab1faf, bdde884, 9075674, be45e02), 1 Subagent-Runde (9b234f7), Bewertung. Alle Noten unverändert.
- Subagent-Token: Eröffnungen 159k (11 min), Bewertung 148k (16 min).
- Mix: Der Subagent lief parallel zu drei eigenen Runden, so entstand kein Leerlauf.
- Nacharbeit: Die Bewertung nennt Punktzahlen auf dem Schiff erneut, die erste Runde hat den Punkt also nicht erledigt (nur an einem selbst ausgelösten Fall geprüft, nicht im echten Nahkampf).
- Geändert: `shot.mjs` legt den Zielordner selbst an. Nichts an SKILL.md.

## 2026-11-30, 3 Runden: Item-Ringe, Menü-Erklärungen, Multiplikator-Verlust
- Geliefert: d658ec8, 5b31bdc, d0ffb06; danach Bewertung (144k Token, 37 Werkzeugaufrufe, 18 min).
- Mix: Die laufende Bewertung hat den Start des nächsten Durchlaufs aufgehalten.
- Geändert: nichts am Skill.

## 2026-11-30, Schwerpunkt Fehler: Highscore-Verlust, Tastenbelegung, Hilfetexte
- Geliefert: 3 kleine eigene Runden (b4c196a, 7355b33, 29a9820), kein Subagent.
- Mix: Gezieltes Lesen der Randpfade in `ui.ts` (Tab schließen, Eingabe ohne Tastatur) fand zwei echte Fehler, die der vorhandene UI-Test-Aufbau billig belegt.
- Offen: `shot.mjs` kann `+` nicht senden, `?stress` lief nur mit rund 1.000 Kugeln.
- Geändert: nichts am Skill.

## 2026-11-29, Bewertung 568a288 und Dialog-Standbild
- Geliefert: Bewertung (Subagent: 154k Token, 58 Werkzeugaufrufe, 20 min), 1 Runde (Bild läuft hinter blockierenden Dialogen weiter).
- Fehler: Ich hatte im Eintrag darunter das Schleifenende notiert, obwohl nach drei Runden laut Skill noch die Bewertung fällig war. Sie fand danach einen echten Darstellungsfehler.
- Geändert: nichts am Skill, die Regel stand schon drin.

## 2026-11-29, Funkbox und Start-Hänger
- Geliefert: 1 kleine eigene Runde (Funkbox), 1 Befund nur untersucht (Start: erster WebGL-Kontext und Shader, keine Änderung).
- Verschwendung: Etwa zehn Screenshots, um eine Szene mit Gegner hinter der Funkbox zu finden. Schneller war, das Prüf-Rechteck kurz zu vergrößern und die Verdrahtung so zu zeigen.
- Geändert: nichts am Skill. Alle übrigen Befunde der Bewertung warten auf den Playtest, die Schleife endet hier.

## 2026-11-29, Bewertung 84a7256 mit Dialog-Tasten und Pink-Kugeln
- Geliefert: Bewertung (Subagent: 135k Token, 66 Werkzeugaufrufe, 16 min), 2 kleine eigene Runden.
- Mix: Die Bewertung hat sich gelohnt: Enter ohne Wirkung im Boss-Dialog war mir bei allen eigenen Prüfungen entgangen. Beide Runden waren danach billig.
- Geändert: nichts am Skill (kein neues Problem im Ablauf).

## 2026-11-29, Hänger beim ersten Tastendruck und Hinweis in der Pause
- Geliefert: 2 kleine eigene Runden, kein Subagent. Hänger 64–89 ms, danach in 5 Läufen keine Aufgabe über 50 ms (headless, Dev-Server).
- Verschwendung: Der erste Nachher-Lauf maß den alten Stand, weil der Dev-Server noch aus dem Worktree lief. Für den Hinweistest brauchte es mehrere Anläufe, weil er nur bei Menüstart erscheint.
- Geändert: `shot.mjs` kann Tasten drücken; Skill nennt das und die Regel, dass der Dev-Server aus dem Ordner laufen muss, in dem geändert wird.

## 2026-11-29, Runde "Boss-Warntext"
- Geliefert: 1 eigene Runde, kein Subagent. Ursache: die Banner-Abdunklung lag ÜBER dem Text, alle Banner waren betroffen.
- Mix: klein und günstig. Der Bewerter-Vorschlag (Farbe ändern) allein hätte kaum geholfen; erst der Blick auf das Nachher-Bild zeigte die Ursache.
- Geändert: Skill verlangt, die Ursache einer Bewerter-Beobachtung zu suchen, statt den Lösungsvorschlag zu übernehmen.

## 2026-11-29, Bewertung und Runde "kleine Rauten"
- Geliefert: Bewertung 0f67680 (Subagent: 138k Token, 12 min), 1 eigene Runde (Rauten bei Farbfehlsicht).
- Mix: Die eigene Runde mit Vorher/Nachher-Bild war klein und schnell; die Bewertung ist der teuerste Posten ohne spürbares Ergebnis, bleibt aber bei alle 5 Runden.
- Geändert: `shot.mjs` kann Farbfehlsicht emulieren.

## 2026-11-29, Boss-Rush übernommen, Stand ausgelagert
- Geliefert: 1 Runde (Boss-Rush). Subagent: 182k Token, 76 Werkzeugaufrufe, 15 min.
- Verschwendung/Beinahe-Fehler: Der Subagent hat per `reset --soft main` zusammengefasst, während main weiterlief; der erste Commit hätte das Grafik-Paket zurückgenommen.
- Geändert: Subagent-Auftrag verbietet das Zusammenfassen auf einen bewegten main. `CLAUDE.md` "Stand" liegt jetzt in `docs/status.md` (Vormerkung erledigt).

## 2026-11-29, Grafik-Paket übernommen
- Geliefert: 1 Runde (Schiffe, Hintergründe). Subagent: 149k Token, 47 Werkzeugaufrufe, 8 min; zum Übernehmen nur Build, Netzwerk-Suche im Diff und 3 Bilder.
- Verschwendung: Dev-Server lief nach `TaskStop` weiter, der nächste Start im selben Ordner scheiterte (vite:command-lock).
- Geändert: Hinweis zum verwaisten Dev-Server.

## 2026-11-29, Durchlauf "liegengebliebene Pakete"
- Geliefert: 1 Runde (Kettenzwillinge, Reliquienschreine, c3c7ea8). Offen: 2 Subagents (Grafik, Boss-Rush), Token noch unbekannt.
- Verschwendung: 30-kB-Diff am Stück ausgegeben und dann nochmal in Teilen gelesen; volle Ausgabe der Kurvenprobe; lange Doku-Zeilen komplett gelesen; Chrome-Erweiterung versucht und Screenshot-Skript neu geschrieben.
- Nacharbeit: drei Pakete waren beim letzten Mal wegen des Nutzungslimits halb fertig; `git merge HEAD` im falschen Verzeichnis (richtig: `origin/main`).
- Geändert: Abschnitt "Sparsam arbeiten", Skript `shot.mjs`, Bewertung nur noch alle 5 statt 3 Runden, Retrospektive eingeführt.
- Vorgemerkt: Der Abschnitt "Stand" in `CLAUDE.md` ist ein riesiger Absatz, den jede Sitzung und jeder Subagent lädt. Nach dem Übernehmen der offenen Pakete nach `docs/status.md` auslagern, in `CLAUDE.md` nur wenige Zeilen mit Verweis lassen.
