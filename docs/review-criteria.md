# Bewertungskriterien – Ferrum Sanctum

Feste Kriterien, nach denen der aktuelle Stand **jedes Mal** bewertet wird, damit die Bewertungen vergleichbar sind
und Fortschritt sichtbar wird. Jede Bewertung: im Spiel messen und ansehen, je Kriterium 1–5 Punkte vergeben,
die Befunde mit Beleg (Messwert, Screenshot-Szene) notieren und eine Zeile im **Verlauf** unten ergänzen.

Skala: **5** vorbildlich · **4** gut, Kleinigkeiten · **3** spürbare Schwäche · **2** stört das Spielen · **1** kaputt.
Was nicht geprüft werden konnte (z. B. Audio, echtes Spielgefühl mit Händen), wird als „–“ markiert, nicht geschätzt.

## A · Performance

| # | Kriterium | Ziel / Messung |
|---|---|---|
| A1 | Bildrate | Durchschnitt = Monitor-Hz in typischer und dichtester Szene (Boss, `?stress` mit 2.000+ Bullets). |
| A2 | Frame-Konstanz | p99-Frametime ≤ 1,2 × Soll, 1 %-Low ≥ 75 % des Durchschnitts, keine Spikes über 50 ms im Spielbetrieb. |
| A3 | Rechenbudget | Sim-Step + Render (F3 / `game.loop.stepMs`, `renderMs`) ≤ 25 % des Frames bei 2.000 Bullets. |
| A4 | Hänger | Keine Long Tasks > 50 ms beim Start, Szenenwechsel, ersten Tastendruck, Boss-Auftritt (`PerformanceObserver` `longtask`). |

## B · Flüssigkeit & Spielgefühl

| # | Kriterium | Ziel / Messung |
|---|---|---|
| B1 | Reaktionszeit | Eingabe wirkt im nächsten Sim-Tick (120 Hz), keine Trägheit, Eingabeflanken gehen nicht verloren. |
| B2 | Bewegungsglätte | Interpolierte Darstellung, kein Mikroruckeln, gleiches Tempo auf 60/120/144+ Hz. |
| B3 | Feedback („Juice“) | Treffer blitzen, Explosionen größer als der Gegner, Hitstop bei großen Abschüssen, Screen Shake sparsam, Punkte-Popups. |
| B4 | Juice stört nicht | Effekte, Popups und HUD verdecken keine Gefahr; im dichtesten Moment bleibt alles lesbar. |

## C · Gameplay

| # | Kriterium | Ziel / Messung |
|---|---|---|
| C1 | Fairness | Jedes Pattern hat eine Lücke, keine Schüsse von außerhalb, Schonzeit, Telegraphing bei starken Angriffen. Probe: `VITE_DODGE=15 npx vitest run src/sim/dodge.test.ts --silent=false` schafft alle Stages mit ≤ 2 Fehlern je Stage. |
| C2 | Gefahr lesbar | Hitbox klar, Gegner-Bullets nur Rot/Pink/Violett mit hellem Kern, gleichzeitige Patterns unterscheidbar. |
| C3 | Abwechslung | Jede Stage bringt eigene Gegner, mindestens ein Set-Piece, Intensität wechselt, Ruhe vor dem Boss. |
| C4 | Schwierigkeitskurve | Fehler/Bomben steigen von Stage 1 zu 4 moderat, keine Stage fällt aus der Reihe. Messung: `VITE_CURVE=1 npx vitest run src/sim/curve.test.ts --silent=false` (jede Stage einzeln, 6 Seeds; ein einzelner Seed ist zu verrauscht). |
| C5 | Belohnung & Wiederspielwert | Graze, Kette, Rang, Erfolge, Rekorde motivieren den nächsten Versuch; Sofort-Neustart. |

## D · Visuell

| # | Kriterium | Ziel / Messung |
|---|---|---|
| D1 | Silhouette & Wertkontrast | Graustufentest (`canvas.style.filter='grayscale(1)'`): Spieler, Gegner, Bullets heben sich vom Hintergrund ab; Hintergrund bleibt dunkler und kontrastärmer als die Akteure. |
| D2 | Hierarchie | Gegner-Bullets > Spieler/Gegner > Effekte > Hintergrund; HUD überdeckt keine Gegner oder Bosse. |
| D3 | Stil-Konsistenz | Feste Palette, einheitliches Pixelraster, gleiche Lichtrichtung, gleiche Outline-Regeln. |
| D4 | Stage-Identität | Jede Stage ist an einem einzelnen Screenshot erkennbar (Farbe, Kulisse, Gegner). |

## E · Audio

| # | Kriterium | Ziel |
|---|---|---|
| E1 | Klarheit | Schuss, Treffer, Explosion, eigener Tod und Boss-Warnung sind eindeutig und unterscheidbar. |
| E2 | Mix | Musik übertönt keine wichtigen Effekte, Stimmenbegrenzung verhindert Matsch. |

Audio kann Claude nicht hören: E wird nur vom Menschen im Playtest bewertet.

## Messverfahren (Browser, Dev-Server)

1. `localStorage` sichern, danach wiederherstellen.
2. Szenen: Titel, `?stage=1&t=88`, `?stage=2&t=45`, `?stage=3&t=106`, `?stage=4&t=140` (Boss), `?stress` (Stufe mit 2.000+ Bullets).
3. Je Szene 6–20 s lang `requestAnimationFrame`-Abstände sammeln (Durchschnitt, p99, 1 %-Low, schlimmster Frame,
   Frames > 1,5 × Durchschnitt), dazu `game.loop.stepMs`/`renderMs`, maximale Bullet- und Gegnerzahl.
   Spieler dabei unverwundbar halten (`player.invuln`, `lives`), Feuer per `KeyJ`-Event halten.
4. Long Tasks per `PerformanceObserver({ type: 'longtask', buffered: true })` mit Zeitpunkt zuordnen.
5. Screenshots normal und in Graustufen, Fairness-Probe in Vitest.

## Quellen

- Game Feel / Juice: [Wikipedia: Game feel](https://www.wikipedia.org/wiki/Game_feel), [Game Feel & Game Juice (EGD)](https://mycours.es/egd/game-feel-game-juice/), [Juiciness-Studie (arXiv 2011.09201)](https://arxiv.org/pdf/2011.09201)
- Shmup-Design: [Boghog's bullet hell shmup 101](https://shmups.wiki/library/Boghog's_bullet_hell_shmup_101), [The 1-Pixel Collision Box](https://significant-bits.com/the-1-pixel-collision-box), [The Anatomy of a Shmup](https://gamedeveloper.com/design/the-anatomy-of-a-shmup)
- Frame-Konstanz: [Frame time matters more than FPS](https://www.evetech.co.za/frame-time-matters-more-than-fps/e/3794), [The Highs & Lows of Frame Counting](https://medium.com/@opinali/the-highs-lows-of-frame-counting-ce50e943272b), [Gamers Nexus: Animation Error](https://gamersnexus.net/gpus-gn-extras-cpus/problem-gpu-benchmarks-reality-vs-numbers-animation-error-methodology-white)
- Visuelle Klarheit: [Reducing Visual Confusion in Your Game](https://icewyrmgames.github.io/research/reducing-visual-confusion-in-your-game), [Readable game art: clarity beats detail](https://bugnet.io/blog/readable-game-art-why-clarity-beats-detail), [How to make pixel art that reads clearly](https://bugnet.io/blog/how-to-make-pixel-art-that-reads-clearly)

## Verlauf

| Datum | Commit | A | B | C | D | E | Wichtigste offene Punkte |
|---|---|---|---|---|---|---|---|
| 2026-11-28 | 316f61d | 4,3 | 3,8 | 3,8 | 3,8 | – | 215-ms-Hänger beim ersten Tastendruck (Audio-Synthese); Multiplikator-HUD verdeckt Gegner/Boss; Spielerschiff und Felsbrocken im Graustufentest zu flau, Fenster in Stage 4 zu hell; Popup-Zahlen stapeln sich bei Schwärmen |
| 2026-11-28 | (Fixes 1–5) | 5,0 | 4,0 | 4,0 | 4,3 | – | Stage-1-Boss letzte Phase und Stage-4-Boss bleiben die Fehlerspitzen der Probe; 60-Hz-Monitor ungetestet; Audio braucht Playtest |
| 2026-11-28 | dbe0d21 | 5,0 | 4,0 | 4,0 | 4,3 | – | Neuer Soundtrack unbewertet (Playtest); Kurve nicht steigend (Stage 3 leichter als 1 und 2, Sprung zu Stage 4); Stage 4 Seraph-lastig; 60 Hz und Ende-zu-Ende-Latenz ungemessen |

### 2026-11-28 · 316f61d (Details)

Gemessen auf ca. 160-Hz-Monitor, Chrome, Dev-Build.

| Szene | FPS | p99 | Sim Ø/max | Render Ø/max | Bullets max |
|---|---|---|---|---|---|
| Stage 1, t=88 | 161,6 | 6,2 ms | 0,02/0,5 ms | 0,45/1,4 ms | 106 |
| Stage 2, t=45 | 159,3 | 6,2 ms | 0,01/0,5 ms | 0,45/1,1 ms | 27 |
| Stage 3, t=106 | 158,6 | 6,2 ms | 0,02/0,4 ms | 0,46/1,1 ms | 18 |
| Stage 4, Archon | 162,9 | 6,2 ms | 0,01/0,4 ms | 0,42/1,3 ms | 222 |
| `?stress` | 164,8 | 6,2 ms | 0,03/0,2 ms | 0,44/1,2 ms | 2.053 |

- **A1 5** Bildrate überall auf Monitor-Hz. **A2 4** p99 überall im Soll, aber ein Spike. **A3 5** unter 2 ms pro Frame selbst bei 2.053 Bullets. **A4 3** Einmaliger Long Task von 215–250 ms beim ersten Tastendruck: `synthSfx` rendert alle Effekte synchron auf dem Main-Thread.
- **B1 4** 120-Hz-Logik mit Input-Latch, keine Trägheit (nicht Ende-zu-Ende gemessen). **B2 4** Interpolation vorhanden, 60 Hz nicht getestet. **B3 4** Blitz, Explosionen, Hitstop, Popups vorhanden. **B4 3** Bei Schwärmen stapeln sich Punkte-Popups (Stage 2), großes `×`-Multiplikator-HUD oben rechts.
- **C1 4** Probe: Stage 1–4 geschafft mit 0/0/1/2 Fehlern, Ringe haben sichtbare Lücken. **C2 4** Farbregeln eingehalten. **C3 4** jede Stage mit eigenen Gegnern und Set-Piece; Stage 4 noch sehr Seraph-lastig. **C4 3** Stage 3 fällt aus der Reihe (Probe: Rang D, nur 19 Grazes, 1 Bombe). **C5 4** Graze, Kette, Rang, Erfolge, Rekorde, Replay.
- **D1 3** Graustufen: Spielerschiff und Felsbrocken liegen im Mittelton des Hintergrunds, Glasfenster in Stage 4 so hell wie die Akteure. **D2 3** Multiplikator-HUD überdeckt Geschütze am oberen Rand und den Archon. **D3 4** Palette und Outlines einheitlich. **D4 5** Stages klar unterscheidbar.
- **E –** nicht hörbar, braucht Playtest.

**Nächste Schritte nach Wirkung:** Audio-Synthese verteilen oder vor dem ersten Input erledigen (A4) · Multiplikator-HUD verkleinern oder ausblenden, wenn Gegner darunter sind (D2/B4) · Hintergrund-Werte dämpfen und Spielerschiff aufhellen (D1) · Popcorn-Popups zusammenfassen (B4) · Stage 3 Dichte prüfen (C4).

### 2026-11-28 · Fixes 1–5 (Details)

- **A4 5** SFX werden im Leerlauf des Titelbildschirms in 8-ms-Scheiben vorgerendert (`prerenderSfx`); erster Tastendruck: 11 ms, keine Long Tasks mehr (vorher 215–250 ms).
- **B4 4 / D2 4** Multiplikator kleiner (Faktor 2 statt 3); Multiplikator und Punktzahl blenden auf 25 % ab, sobald Spieler, Gegner oder Gegner-Bullets darunter liegen. Schwarm-Abschüsse in 0,35 s und ±32 px fassen ihre Punkte zu einer wachsenden Zahl zusammen.
- **D1 4** Spielerrumpf im Atlas um 22 % Richtung Hell angehoben; Stage-3-Felsen und Festungsmauer dunkler; Stage-4-Fenster ohne Rot und mit 45–50 % statt 70–80 % Deckkraft, Rosettenfenster 45 %.
- **C4 4** Kurvenprobe (6 Seeds, Fehler Ø): vorher 2,0 / 1,67 / 0,83 / 3,5, nachher 1,5 / 1,67 / 1,0 / 2,5 (Grazes 50 / 60 / 48 / 117). Die einzelne D-Wertung von Stage 3 war Rauschen eines Seeds. Stage-1-Bossfächer liegt jetzt eine halbe Periode neben der gezielten Wand, Wandlücke 5; Archon Phase 1 und Kern Phase 2 etwas lichter; Stage 3 hat vier zusätzliche schießende Wellen.
- Replay-Format auf `v: 3` (Daten geändert, alte Replays wären asynchron).

### 2026-11-28 · dbe0d21 (Details)

Seit der letzten Bewertung nur Audio geändert (neuer Chiptune-Soundtrack, Stage-Musik läuft nach dem Mid-Boss weiter). Gemessen auf ca. 164-Hz-Monitor, Chrome, Dev-Build, Musik-Sequencer aktiv (AudioContext ohne echte Nutzergeste suspendiert).

| Szene | FPS | p99 | 1 %-Low | Sim Ø/max | Render Ø/max | Bullets max |
|---|---|---|---|---|---|---|
| Stage 1, t=88 | 164,4 | 6,2 ms | 133,5 | 0,02/0,3 ms | 0,54/1,3 ms | 46 |
| Stage 2, t=45 | 164,4 | 6,2 ms | 133,3 | 0,02/0,6 ms | 0,70/1,5 ms | 35 |
| Stage 3, t=106 | 164,4 | 6,2 ms | 133,3 | 0,02/0,4 ms | 0,62/1,3 ms | 39 |
| Stage 4, Archon | 164,3 | 6,2 ms | 125,4 | 0,02/0,6 ms | 0,59/1,5 ms | 192 |
| `?stress` (8 s) | 164,3 | 6,2 ms | 126,1 | 0,03/0,2 ms | 0,58/1,3 ms | 1.695 |

- **A 5,0** Keine Long Tasks. Je Szene genau ein Frame von 24–36 ms direkt beim Start der Messung; 1.200 Frames ohne Mess-Setup hatten keinen Frame über 9 ms, auch nicht beim ersten Feuern. Das ist also ein Messartefakt.
- **B 4,0 · D 4,3** unverändert (keine Änderung an Steuerung oder Grafik). 60 Hz und Ende-zu-Ende-Latenz weiter ungemessen.
- **C 4,0** Kurvenprobe identisch zur letzten Messung (deterministisch): Fehler 1,5 / 1,67 / 1,0 / 2,5, Bomben 0,33 / 0,5 / 0,33 / 1,0. Die Kurve steigt nicht: Stage 3 ist die leichteste, Stage 4 springt auf das 2,5-Fache.
- **E –** Neuer Soundtrack, nur offline geprüft (kein Clipping, Spitzen 0,57–0,78). Braucht Playtest.

**Nächste Schritte nach Wirkung:** Playtest mit Ton (E1/E2, Boss-Tracks, Mid-Boss-Übergang) · Stage 3 auf ca. 2 Fehler anheben und Stage-4-Spitzen (Wächter, Archon) glätten, Ziel etwa 1,5 / 1,7 / 2,0 / 2,3 (C4) · Stage 4 mehr Gegnervielfalt neben den Seraphen (C3) · 60-Hz-Test (B2).
