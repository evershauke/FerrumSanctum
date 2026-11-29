# Playtest-Liste (nur Mensch)

Punkte, die ein Agent nicht beurteilen kann. Wer spielt, hakt ab und notiert kurz das Ergebnis.
Neue Punkte kommen aus den Bewertungsrunden (`docs/review-criteria.md`).

## Spielgefühl & Schwierigkeit

- [ ] Schwierigkeitskurve: Fühlt sich Stage 3 schwerer an als Stage 2, und ist Stage 4 ein fairer Höhepunkt oder eine Wand? Besonders: Wände mit gezielter Lücke (Belagerungspanzer P2, Festungskern P2, Excubitor P2/P3, Pontifex P2–P4).
  - Bot-Messung (2026-11-29, Vorausblick 0,6 s, Zelot, 24 Seeds, Fehler/Bomben): S1 1,13/0,13 · S2 1,13/0,54 · S3 1,71/0,75 · S4 1,79/0,29 (vorher mit 0,2 s Vorausblick: 0,88 · 1,29 · 1,21 · 2,04). Daten unverändert, nur der Bot sieht weiter. Stage 3 ist laut Bot jetzt knapp schwerer als Stage 2.
  - Stage 2 bewusst schwerer gemacht (2026-11-29): vier zusätzliche schießende Gruppen bei t=89/94/106/116 s, Fregatte Phase 1 Fächer 9→11 Kugeln alle 1,4 statt 1,5 s, Salve alle 2,0 statt 2,2 s. Bot Stage 2: 1,13/0,54 → 1,25/0,83. Fühlt sich der Mittelteil von Stage 2 und die Fregatte noch fair an?
- [ ] Übung: Bossphase wählbar. Hilft das beim gezielten Üben? (Der Boss-Dialog von Phase 1 läuft trotzdem vorher.)
- [ ] Touch auf dem Handy: Menüeinträge antippen (erstes Tippen wählt, zweites bestätigt), Wischen, Steuerung im Spiel.
- [ ] Steuerung allgemein: Fühlt sich das Schiff gut an, war ich „im Tunnel“? Wollte ich direkt noch einen Versuch?
- [ ] Frust-Momente, bei denen unklar war, was getroffen hat?
- [ ] 60-Hz-Monitor: gleiches Tempo, kein Ruckeln.

- [ ] Eigene Schüsse sind seit 2026-11-29 gedämpft (Deckkraft 60 %), damit sie sich bei Farbfehlsicht von Gegnerkugeln abheben. Wirken sie noch kräftig genug? Kompromiss wäre 70 % (`render/renderer.ts`, `shots.layer.alpha`).

## Audio

- [ ] Klarheit: Schuss, Treffer, Explosion, eigener Tod, Boss-Warnung unterscheidbar.
- [ ] Mix: Musik übertönt keine wichtigen Effekte.
- [ ] Soundtrack: Stage- und Boss-Tracks, Übergänge.
- [ ] Dialog-Tippton je Figur unterscheidbar? Klingt der Funkfilter gut (braucht eine echte Sprachaufnahme)?

## Story & Text (Entscheidungen des Nutzers)

- [ ] Englische Pontifex-Zeile: „always empty for long“ ist vermutlich als „never empty for long“ gemeint.
- [ ] Stage 1 heißt im Spiel „Orbit über Ignis Prime“, laut Story-Bibel ist es Calyx. Umbenennen?
- [ ] Finale Dialogtexte (alle Zeilen sind Platzhalter), Autorenzeile im Abspann.
- [ ] Seit 2026-11-29 deutlich mehr Dialogzeilen (alle neu und Platzhalter, auch Boss-Zeilen und die Worte des Pontifex): Passen Stimmen und Story? Stören bis zu vier Boss-Dialoge pro Stage den Spielfluss?
- [ ] Langsameres Spieltempo als Hilfe (Zugänglichkeit I3)? Widerspricht evtl. der Entscheidung „ein Schwierigkeitsgrad“.

## Grafik

- [ ] Finale Sprites statt prozeduraler Platzhalter.
