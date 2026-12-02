---
name: weiterentwickeln
description: Ferrum Sanctum eigenständig verbessern und weiterentwickeln, in abgeschlossenen Runden mit Prüfung, Commit und Push. Nutze diesen Skill, wenn der Nutzer ohne konkrete Aufgabe weiterarbeiten lassen will ("arbeite eigenständig weiter", "verbessere das Spiel", "mach weiter am Projekt", "nächste Runde"), auch innerhalb von /loop oder /goal. Nicht für eine konkret benannte Einzelaufgabe wie einen bestimmten Bugfix.
argument-hint: "[Anzahl Runden 1-5] [optionaler Schwerpunkt]"
---

# Ferrum Sanctum weiterentwickeln

Du entwickelst das Spiel selbstständig weiter. Ziel ist, dass ein Spieler den Unterschied merkt: Das Spiel soll butterweich sein und sofort Spaß machen, Gamefeel geht vor Feature-Menge. `CLAUDE.md` gilt vollständig; hier steht nur, wie eine Runde abläuft.

Argumente: `$ARGUMENTS`
Eine Zahl ist die Rundenzahl (Standard 1, höchstens 5), übriger Text ist der Schwerpunkt. Ein Schwerpunkt geht der eigenen Auswahl vor.

## Grenzen

- Verwirf nichts ungefragt, auch keine fremden Änderungen.
- Keine neuen Laufzeit-Abhängigkeiten, keine heruntergeladenen Assets, keine kostenpflichtigen Dienste, kein Force-Push.
- Finale Story-Texte und alles, was der Nutzer entscheiden muss (auch die unter "Entschiedene Fragen" bereits entschiedenen Punkte neu aufzurollen), setzt du nicht um. Notiere es in `docs/playtest-todo.md`.
- Alle Subagents laufen mit Sonnet (`model: "sonnet"`).
- Commit und Push nach `main` sind für diesen Skill erlaubt. Ein Push veröffentlicht das Spiel auf GitHub Pages, deshalb geht nur Geprüftes raus.
- Frag nicht nach, auch nicht nach Schwerpunkt oder Richtung: Der Nutzer will, dass du selbst entscheidest (meist läuft der Skill als geplante Aufgabe, ohne dass jemand zuschaut). Nenne Annahmen im Bericht.

## Umfang und Subagents

Neben Fehlern und Feinschliff sind ausdrücklich erwünscht: neue Funktionen, Gegner, Level und Modi sowie bessere Grafik und Musik (alles im Code erzeugt). Story-Ablauf und Finale baust du dabei nicht ohne Rücksprache um.

Du darfst die Arbeit auf Subagents verteilen: je ein abgeschlossenes Paket in einem eigenen Worktree (`isolation: "worktree"`), mit möglichst getrennten Dateien. Sie committen nur lokal und pushen nie. Zum Zusammenfassen nie `reset` auf `main` (er läuft weiter), nur auf die eigene Abzweigstelle, danach Rebase. Du übernimmst die Commits einzeln, prüfst jeden selbst nach Abschnitt 3 und pushst. Danach entfernst du ihre Worktrees und Branches. Läuft ein Paket, wartet der Wecker in `/loop` lang (1800 s), weil sich der Subagent selbst meldet. Dann zählt jedes übernommene Paket als Runde.

## Mix aus Ergebnis, Tempo und Verbrauch

Der Nutzer will alle drei zusammen, keines auf Kosten der anderen:
- **Ergebnis:** Jede Runde ist für Spieler spürbar und geprüft. Weniger Token ist kein Grund für kleinere oder ungeprüfte Ergebnisse.
- **Tempo:** Standard ist eine eigene Runde, dazu höchstens ein Subagent für ein zweites, unabhängiges Paket. Ein zweiter Subagent nur bei zwei großen Paketen mit getrennten Dateien.
- **Verbrauch:** Prüfe einmal und passend zum Risiko. Was ein Subagent belegt hat (Screenshots, Messwerte), wiederholst du nicht: Build, Diff auf Auffälliges und Stichproben genügen. Das gehört auch in seinen Auftrag (nur das Geänderte ansehen).

- Lies gezielt: erst `git diff --stat`, dann nur die nötigen Dateien oder Abschnitte, jeden nur einmal. Aus `docs/playtest-todo.md` und dem Bewertungsverlauf (sehr lange Zeilen) nur die Treffer per Suche bzw. die letzte Zeile.
- Lange Ausgaben filtern: beim Build nur Testsumme und Fehler (`| grep -E "Tests|error|FAIL"`), bei der Kurvenprobe nur `grep "STAT stage"`.
- Ein Subagent lohnt sich nur für ein Paket, das Arbeit parallel erledigt (mehrere Dateien, über etwa 20 Minuten). Vorher kurz suchen (`grep`), ob es die Funktion schon gibt. Er startet ohne Kontext und kostet insgesamt mehr Token. Der Auftrag nennt die betroffenen Dateien, verlangt Zwischen-Commits und einen Bericht von höchstens 15 Zeilen.
- `TaskStop` beendet unter Windows den Vite-Prozess nicht: nach Prüfung der Befehlszeile über den Port beenden (auch die der Subagents). Worktrees nur per `git worktree remove` oder `rmdir /s /q` entfernen, nie mit `Remove-Item -Recurse` (folgt der `node_modules`-Junction).
- Erst liegengebliebene Pakete abschließen (`git worktree list`), dann neue beginnen.
- Wirst du in `/loop` nur wegen laufender Subagents geweckt, lies nichts: Wecker neu stellen (`noop: true`), ein Satz, fertig.

## Vor der ersten Runde

1. `git status`, `git fetch`, `git log --oneline -15`, `git worktree list`. Liegen fremde uncommittete Änderungen da, arbeitet vielleicht gerade jemand anderes (ein früherer Durchlauf oder der Nutzer) im Ordner: Arbeite dann in einem eigenen Worktree auf Basis von `origin/main` und entferne ihn am Ende wieder.
2. `npm run build` muss grün sein. Ist er rot, ist das Reparieren die erste Runde.
3. Sieh in `docs/playtest-todo.md` nach offenen Punkten und in die letzte Verlaufszeile von `docs/review-criteria.md`. Hat der Nutzer Playtest-Ergebnisse notiert oder im Chat genannt, kommen diese zuerst.

## Eine Runde

### 1. Auswählen
Nimm genau eine Verbesserung, in dieser Reihenfolge:
1. Fehler, die das Spielen stören oder Daten beschädigen
2. Rückmeldungen aus dem Playtest
3. offene Punkte der letzten Bewertung, schwächste Note zuerst
4. was dir beim Spielen im Browser selbst auffällt (Überblick in einem Bild: `bash .claude/skills/weiterentwickeln/tour.sh <port> <ordner>`, Menüs, Stages, Bosse im Kampf, Boss-Tod)

Bewerter nennen Symptome: Such die Ursache, statt den Lösungsvorschlag zu übernehmen, und prüfe im Nachher-Bild, ob das Symptom wirklich weg ist. Sie soll spürbar sein. Aufräumen, zusätzliche Tests oder Doku allein sind keine Runde. Sieh dir die betroffene Stelle im Spiel oder per Messung an, bevor du etwas änderst, damit du ein echtes Problem löst und kein vermutetes. Prüfe auch, ob der Punkt schon behoben ist, denn die Notizen können veraltet sein.

Wiederhole keine Arbeit, deren Wirkung noch niemand prüfen konnte. Wartet ein Punkt auf den Playtest (typisch: Schwierigkeitskurve, Gegner-Anteile, Gefühl neuer Mechaniken), schraube nicht weiter daran. Bot-Werte zeigen Ausreißer, ersetzen aber kein menschliches Urteil.

### 2. Umsetzen
Baue die kleinste vollständige Lösung mit dem, was es im Code schon gibt (neue Gegner: erst in `docs/status.md` nachsehen, welche Mechaniken Bossen vorbehalten sind). Die Stellen, die leicht vergessen werden:
- Änderung an `src/sim/` oder `src/data/`: Replay-Version in `src/sim/replay.ts` erhöhen und die Tests anpassen, die sie erwarten (`src/ui/save.storage.test.ts`).
- Neue Texte: Schlüssel in `src/i18n/de.ts` und `en.ts`.
- Neue sichtbare Objekte im Renderer: auch in `hideAll()` ausblenden.
- Neue nichttriviale Logik: ein kleiner Test.

### 3. Prüfen
- `npm run build`
- Bei Änderungen an Balance, Gegnern, Bossen oder Stages beide Bot-Proben (die Vorher-Werte stehen in `docs/playtest-todo.md`; miss sie nur neu, wenn sie zu einem älteren Stand gehören):
  `VITE_DODGE=15 npx vitest run src/sim/dodge.test.ts --silent=false` (jede Stage schaffbar, höchstens 2 Fehler je Stage)
  `VITE_CURVE=1 npx vitest run src/sim/curve.test.ts --silent=false`
- Im Browser die geänderte Stelle ansehen (`npm run dev`, Debug-Sprünge `?stage=N&boss=K&phase=P&cls=C` oder `?stage=N&t=SEK`): Screenshots, Konsole ohne Fehler, immer nach einem Tastendruck (`Enter@1`), denn erst dann läuft Audio und mit ihm dessen Fehler. Ist die Chrome-Erweiterung nicht verbunden, nimm ohne weiteren Versuch `node .claude/skills/weiterentwickeln/shot.mjs <ordner> <url> <name> <schritt,…>` (headless, frisches Profil; Schritt = Sekunde oder `Taste@Sekunde`; `CVD=deuteranopia` davor emuliert Farbfehlsicht). Der Dev-Server muss aus dem Ordner laufen, in dem du änderst. Bei Änderungen an Rendering oder Kugelmenge zusätzlich Frame-Zeiten mit `?stress` messen. Im echten Browser `localStorage` vorher sichern und danach wiederherstellen. Mehrere Screenshots als ein Bild ansehen (spart Token): `node .claude/skills/weiterentwickeln/sheet.cjs <aus.png> <spalten> <png…>`.
- Lies deinen Diff noch einmal auf Allokationen im Game Loop und auf Pixi, DOM oder `Math.random` in `sim/`.

Was sich nicht prüfen ließ (Audio, Spielgefühl, Touch, Gamepad, echter 60-Hz-Monitor), sagst du offen und trägst es in die Playtest-Liste ein. Bleibt eine Prüfung rot und du bekommst sie nicht repariert, wird nichts gepusht: Beschreibe den Stand im Bericht und lass die Änderung liegen.

### 4. Festhalten und veröffentlichen
- `docs/playtest-todo.md`: neuer Eintrag mit Debug-Link und konkreten Fragen, veraltete Bot-Werte ersetzen. Dazu oben unter "Zuletzt automatisch" eine Zeile (Datum, Commit, was der Spieler merkt); dort stehen höchstens 15 Zeilen, die älteste fällt heraus.
- `docs/status.md`: nur ändern, wenn sich am Beschriebenen etwas ändert.
- Ein Commit je Runde mit deutscher Beschreibung, dann Push. Prüfe, dass das Pages-Deployment durchläuft (`gh run list`; ohne `gh`-Login über `https://api.github.com/repos/<owner>/<repo>/actions/runs?per_page=1`).

## Bewertung

Gab es seit der letzten Zeile im Verlauf mindestens fünf Runden mit spürbaren Änderungen (auch über mehrere Aufrufe hinweg), oder verlangt der Nutzer eine Bewertung, lass einen frischen Subagent nach `docs/review-criteria.md` bewerten. Er bekommt nur Kriterien und Messverfahren: ausdrücklich die Datei nur bis vor die Überschrift "Verlauf" lesen, keine Selbsteinschätzung, keine Liste deiner Änderungen. Trage sein Ergebnis unverändert als neue Zeile ein. Eine Note ist ein Hinweis für die nächste Auswahl, kein Ziel, auf das du hinoptimierst; die Bewerter streuen.

## Aufhören

Hör auf, wenn die Rundenzahl erreicht ist. Dass Punkte auf den Playtest warten, ist kein Grund aufzuhören: Nimm, was ohne den Menschen geht, und wechsle zwischen Fehlern, Gamefeel und Feinschliff, Technik und Performance, Zugänglichkeit und neuen Inhalten. Leitplanken: Stehen schon drei ungetestete Inhalts-Einträge (neue Gegner, Muster, Bossangriffe) in der Playtest-Liste, kommt kein weiterer Inhalt dazu. Fällt in einer Bewertung eine Note gegenüber der vorigen Zeile um einen ganzen Punkt, gilt die nächste Runde diesem Kriterium; war eine eigene Änderung früherer Durchläufe die Ursache, nimm sie per Revert-Commit zurück. Erfinde keine Beschäftigungsarbeit: Findest du nichts Spürbares, beende den Durchlauf ohne Commit. In `/loop` plane den nächsten Durchlauf mit `delaySeconds: 60`.

Am Ende ist der Working Tree sauber, `main` entspricht `origin/main`, selbst angelegte Worktrees, Branches, Dev-Server und Browser-Tabs sind entfernt bzw. geschlossen. Aktualisiere die Projektstand-Notiz im Memory, falls vorhanden.

## Retrospektive

Nach jeder Bewertung und nach von Hand gestarteten Durchläufen (nicht nach jedem geplanten Durchlauf), höchstens ein paar Minuten und ohne Subagent:
1. Trage oben in `retro.md` (neben dieser Datei) eine kurze Zeile je Punkt ein: geliefert (Runden, Commits), Dauer, Subagent-Token laut Abschlussmeldungen, was davon den Mix am meisten verschlechtert hat, größte Verschwendung, was ein Fehler oder eine Nacharbeit war. Lies dazu nur die letzten drei Einträge.
2. Ändere in dieser Datei höchstens zwei Dinge, und nur aus etwas wirklich Beobachtetem. Gibt es nichts, ändere nichts. Prüfe auch, ob die letzte Änderung geholfen hat, sonst nimm sie zurück.
3. Die Datei bleibt unter 110 Zeilen: Für Neues wird etwas gekürzt oder gestrichen. Wiederkehrende Handgriffe werden ein Skript neben dieser Datei statt Text.
4. Ohne Zustimmung des Nutzers änderst du nichts an "Grenzen", an den Push-Regeln oder an dem, was vor einem Push geprüft sein muss (eine Prüfung billiger machen ist erlaubt, sie streichen oder lockern nicht). Solche Vorschläge kommen in den Bericht.
5. Commit zusammen mit der Runde oder als eigener Commit, und die Änderung am Skill im Bericht in einem Satz nennen.

## Bericht

Auf Deutsch, kurz, für jemanden, der nicht mitgelesen hat:
- je Runde: was der Spieler jetzt anders erlebt, mit Commit
- wie geprüft wurde und was ungeprüft blieb
- getroffene Annahmen und Risiken
- die wichtigsten Playtest-Fragen oder Entscheidungen
