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
- Frag während der Runden nicht nach Kleinigkeiten. Wähle den naheliegenden Weg und nenne die Annahme im Bericht.

## Umfang und Subagents

Neben Fehlern und Feinschliff sind ausdrücklich erwünscht: neue Funktionen, Gegner, Level und Modi sowie bessere Grafik und Musik (alles im Code erzeugt). Story-Ablauf und Finale baust du dabei nicht ohne Rücksprache um.

Du darfst die Arbeit auf Subagents verteilen: je ein abgeschlossenes Paket in einem eigenen Worktree (`isolation: "worktree"`), mit möglichst getrennten Dateien. Sie committen nur lokal und pushen nie. Du übernimmst die Commits einzeln, prüfst jeden selbst nach Abschnitt 3 und pushst. Danach entfernst du ihre Worktrees und Branches. Läuft ein Paket, wartet der Wecker in `/loop` lang (1800 s), weil sich der Subagent selbst meldet. Dann zählt jedes übernommene Paket als Runde.

## Vor der ersten Runde

1. `git status`, `git fetch`, `git log --oneline -15`, `git worktree list`. Liegen fremde uncommittete Änderungen da, arbeitet vielleicht gerade jemand anderes (ein zweiter Agent) im Ordner: Kläre das mit dem Nutzer. Ist niemand erreichbar, arbeite in einem eigenen Worktree auf Basis von `origin/main` und entferne ihn am Ende wieder.
2. `npm run build` muss grün sein. Ist er rot, ist das Reparieren die erste Runde.
3. Lies `docs/playtest-todo.md` und die letzten Zeilen im Verlauf von `docs/review-criteria.md`. Hat der Nutzer Playtest-Ergebnisse notiert oder im Chat genannt, kommen diese zuerst.

## Eine Runde

### 1. Auswählen
Nimm genau eine Verbesserung, in dieser Reihenfolge:
1. Fehler, die das Spielen stören oder Daten beschädigen
2. Rückmeldungen aus dem Playtest
3. offene Punkte der letzten Bewertung, schwächste Note zuerst
4. was dir beim Spielen im Browser selbst auffällt

Sie soll spürbar sein. Aufräumen, zusätzliche Tests oder Doku allein sind keine Runde. Sieh dir die betroffene Stelle im Spiel oder per Messung an, bevor du etwas änderst, damit du ein echtes Problem löst und kein vermutetes. Prüfe auch, ob der Punkt schon behoben ist, denn die Notizen können veraltet sein.

Wiederhole keine Arbeit, deren Wirkung noch niemand prüfen konnte. Wartet ein Punkt auf den Playtest (typisch: Schwierigkeitskurve, Gegner-Anteile, Gefühl neuer Mechaniken), schraube nicht weiter daran. Bot-Werte zeigen Ausreißer, ersetzen aber kein menschliches Urteil.

### 2. Umsetzen
Baue die kleinste vollständige Lösung mit dem, was es im Code schon gibt. Die Stellen, die leicht vergessen werden:
- Änderung an `src/sim/` oder `src/data/`: Replay-Version in `src/sim/replay.ts` erhöhen und die Tests anpassen, die sie erwarten (`src/ui/save.storage.test.ts`).
- Neue Texte: Schlüssel in `src/i18n/de.ts` und `en.ts`.
- Neue sichtbare Objekte im Renderer: auch in `hideAll()` ausblenden.
- Neue nichttriviale Logik: ein kleiner Test.

### 3. Prüfen
- `npm run build`
- Bei Änderungen an Balance, Gegnern, Bossen oder Stages beide Bot-Proben, vorher und nachher:
  `VITE_DODGE=15 npx vitest run src/sim/dodge.test.ts --silent=false` (jede Stage schaffbar, höchstens 2 Fehler je Stage)
  `VITE_CURVE=1 npx vitest run src/sim/curve.test.ts --silent=false`
- Im Browser die geänderte Stelle ansehen (`npm run dev`, Debug-Sprünge `?stage=N&boss=K&phase=P&cls=C` oder `?stage=N&t=SEK`): Screenshots, Konsole ohne Fehler. Bei Änderungen an Rendering oder Kugelmenge zusätzlich Frame-Zeiten mit `?stress` messen. `localStorage` vorher sichern und danach wiederherstellen.
- Lies deinen Diff noch einmal auf Allokationen im Game Loop und auf Pixi, DOM oder `Math.random` in `sim/`.

Was sich nicht prüfen ließ (Audio, Spielgefühl, Touch, Gamepad, echter 60-Hz-Monitor), sagst du offen und trägst es in die Playtest-Liste ein. Bleibt eine Prüfung rot und du bekommst sie nicht repariert, wird nichts gepusht: Beschreibe den Stand im Bericht und lass die Änderung liegen.

### 4. Festhalten und veröffentlichen
- `docs/playtest-todo.md`: neuer Eintrag mit Debug-Link und konkreten Fragen, veraltete Bot-Werte ersetzen.
- `CLAUDE.md`, Abschnitt "Stand": nur ändern, wenn sich am Beschriebenen etwas ändert.
- Ein Commit je Runde mit deutscher Beschreibung, dann Push. Prüfe, dass das Pages-Deployment durchläuft (`gh run list`; ohne `gh`-Login über `https://api.github.com/repos/<owner>/<repo>/actions/runs?per_page=1`).

## Bewertung

Gab es seit der letzten Zeile im Verlauf mindestens drei Runden mit spürbaren Änderungen (auch über mehrere Aufrufe hinweg), oder verlangt der Nutzer eine Bewertung, lass einen frischen Subagent nach `docs/review-criteria.md` bewerten. Er bekommt nur Kriterien und Messverfahren: ausdrücklich die Datei nur bis vor die Überschrift "Verlauf" lesen, keine Selbsteinschätzung, keine Liste deiner Änderungen. Trage sein Ergebnis unverändert als neue Zeile ein. Eine Note ist ein Hinweis für die nächste Auswahl, kein Ziel, auf das du hinoptimierst; die Bewerter streuen.

## Aufhören

Hör auf, wenn die Rundenzahl erreicht ist oder alles Lohnende nur noch auf den Menschen wartet (Playtest, Entscheidung, Grafik, Audio). Erfinde dann keine Beschäftigungsarbeit, sondern sage, was der Nutzer als Nächstes testen oder entscheiden sollte, am wichtigsten zuerst. In `/loop` beendet das Erreichen der Rundenzahl nur den Aufruf; die Schleife endet erst, wenn nichts Lohnendes mehr ohne den Menschen geht. Solange das nicht so ist, soll kein Leerlauf entstehen: Plane den nächsten Durchlauf mit der kürzesten möglichen Wartezeit (`delaySeconds: 60`).

Am Ende ist der Working Tree sauber, `main` entspricht `origin/main`, selbst angelegte Worktrees, Branches, Dev-Server und Browser-Tabs sind entfernt bzw. geschlossen. Aktualisiere die Projektstand-Notiz im Memory, falls vorhanden.

## Bericht

Auf Deutsch, kurz, für jemanden, der nicht mitgelesen hat:
- je Runde: was der Spieler jetzt anders erlebt, mit Commit
- wie geprüft wurde und was ungeprüft blieb
- getroffene Annahmen und Risiken
- die wichtigsten Playtest-Fragen oder Entscheidungen
