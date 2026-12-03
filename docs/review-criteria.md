# Bewertungskriterien – Ferrum Sanctum

Feste Kriterien, nach denen der aktuelle Stand **jedes Mal** bewertet wird, damit die Bewertungen vergleichbar sind
und Fortschritt sichtbar wird. Jede Bewertung: im Spiel messen und ansehen, je Kriterium 1–5 Punkte vergeben,
die Befunde mit Beleg (Messwert, Screenshot-Szene) notieren und eine Zeile im **Verlauf** unten ergänzen.

Skala: **5** vorbildlich · **4** gut, Kleinigkeiten · **3** spürbare Schwäche · **2** stört das Spielen · **1** kaputt.
Was nicht geprüft werden konnte (z. B. Audio, echtes Spielgefühl mit Händen), wird als „–“ markiert, nicht geschätzt.

**Herkunft der Kategorien (Schema 2, ab 2026-11-28):** Die Kategorien folgen den Elementen von GameFlow
(Sweetser & Wyeth: Herausforderung, Fähigkeiten, Kontrolle, klare Ziele, Feedback, Konzentration, Immersion) und den
Playability-Heuristiken (HEP/PLAY: Gameplay, Mechanik, Usability). Ergänzt sind Shmup-Spezifika (Scoring als
Risiko-Belohnungs-System, Fairness der Patterns), der Einstieg neuer Spieler (FTUE) und die „Basic“-Stufe der
Game Accessibility Guidelines. „Soziales“ aus GameFlow entfällt (kein Mehrspieler). Kriterien, die nur Spieler
beurteilen können, stehen unter **P** und werden von Claude nie benotet.

## A · Technik & Performance

| # | Kriterium | Ziel / Messung |
|---|---|---|
| A1 | Bildrate | Durchschnitt = Monitor-Hz in typischer und dichtester Szene (Boss, `?stress` mit 2.000+ Bullets). |
| A2 | Frame-Konstanz | p99-Frametime ≤ 1,2 × Soll, 1 %-Low ≥ 75 % des Durchschnitts, keine Spikes über 50 ms im Spielbetrieb. |
| A3 | Rechenbudget | Sim-Step + Render (F3 / `game.loop.stepMs`, `renderMs`) ≤ 25 % des Frames bei 2.000 Bullets. |
| A4 | Hänger | Keine Long Tasks > 50 ms beim Start, Szenenwechsel, ersten Tastendruck, Boss-Auftritt (`PerformanceObserver` `longtask`). |
| A5 | Laden | JS gesamt ≤ 300 kB gzip (`cat dist/assets/*.js \| gzip -c \| wc -c`), Titel sichtbar in ≤ 2 s. |

## B · Steuerung & Spielgefühl

| # | Kriterium | Ziel / Messung |
|---|---|---|
| B1 | Reaktionszeit | Eingabe wirkt im nächsten Sim-Tick (120 Hz), keine Trägheit, Eingabeflanken gehen nicht verloren. |
| B2 | Bewegungsglätte | Interpolierte Darstellung, kein Mikroruckeln, gleiches Tempo auf 60/120/144+ Hz. |
| B3 | Feedback („Juice“) | Treffer blitzen, Explosionen größer als der Gegner, Hitstop bei großen Abschüssen, Screen Shake sparsam, Punkte-Popups. |
| B4 | Juice stört nicht | Effekte, Popups und HUD verdecken keine Gefahr; im dichtesten Moment bleibt alles lesbar. |

## C · Herausforderung & Fairness

| # | Kriterium | Ziel / Messung |
|---|---|---|
| C1 | Fairness | Jedes Pattern hat eine Lücke, keine Schüsse von außerhalb, Schonzeit, Telegraphing bei starken Angriffen. Probe: `VITE_DODGE=15 npx vitest run src/sim/dodge.test.ts --silent=false` schafft alle Stages mit ≤ 2 Fehlern je Stage. |
| C2 | Todesursache klar | Nach einem Treffer ist erkennbar, *was* getroffen hat (Kugel markiert, kurzer Freeze oder Ähnliches), damit der Spieler daraus lernt. |
| C3 | Schwierigkeitskurve | Fehler/Bomben steigen von Stage 1 zu 4 moderat, keine Stage fällt aus der Reihe. Messung: `VITE_CURVE=1 npx vitest run src/sim/curve.test.ts --silent=false` (jede Stage einzeln, 24 Seeds). |
| C4 | Lernbar über Versuche | Patterns deterministisch und einprägsam, Übungsmodus je Stage/Boss, Fortschritt von Versuch zu Versuch spürbar. |

## D · Belohnung & Motivation

| # | Kriterium | Ziel / Messung |
|---|---|---|
| D1 | Risiko lohnt sich | Riskantes Spiel (Grazen, nah ran, ohne Bombe) bringt deutlich mehr Punkte; Strafen spürbar, aber nicht vernichtend. |
| D2 | Scoring verständlich | Spieler sieht, *warum* er Punkte bekommt (Multiplikator, Graze, Kette), ohne Handbuch. |
| D3 | Ziele & Fortschritt | Kurzfristige (Kette, Rang) und langfristige Ziele (Upgrades, Erfolge, Rekorde, 2. Durchlauf). |
| D4 | Wiederspielwert | Sofort-Neustart, Replays, Bestwerte je Stage laden zum nächsten Versuch ein. |

## E · Abwechslung & Spannungsbogen

| # | Kriterium | Ziel / Messung |
|---|---|---|
| E1 | Inhalt je Stage | Jede Stage bringt eigene Gegner und mindestens ein Set-Piece; kein Gegnertyp dominiert eine Stage. |
| E2 | Rhythmus | Intensität wechselt, Ruhe vor dem Boss, Boss-Warnung. |
| E3 | Bosse als Höhepunkt | Bosse haben sichtbar unterschiedliche Phasen und eigene Angriffsideen statt nur dichterer Muster. |

## F · Lesbarkeit & Visuell

| # | Kriterium | Ziel / Messung |
|---|---|---|
| F1 | Gefahr lesbar | Hitbox klar, Gegner-Bullets nur Rot/Pink/Violett mit hellem Kern, gleichzeitige Patterns unterscheidbar. |
| F2 | Silhouette & Wertkontrast | Graustufentest (`canvas.style.filter='grayscale(1)'`): Akteure heben sich ab, Hintergrund dunkler und kontrastärmer. |
| F3 | Hierarchie | Gegner-Bullets > Spieler/Gegner > Effekte > Hintergrund; HUD überdeckt keine Gegner oder Bosse. |
| F4 | Stil-Konsistenz | Feste Palette, einheitliches Pixelraster, gleiche Lichtrichtung, gleiche Outline-Regeln. |
| F5 | Stage-Identität | Jede Stage ist an einem einzelnen Screenshot erkennbar. |

## G · Audio (nur Mensch)

| # | Kriterium | Ziel |
|---|---|---|
| G1 | Klarheit | Schuss, Treffer, Explosion, eigener Tod und Boss-Warnung sind eindeutig und unterscheidbar. |
| G2 | Mix | Musik übertönt keine wichtigen Effekte, Stimmenbegrenzung verhindert Matsch. |
| G3 | Musik | Stage-Tracks tragen Atmosphäre, Boss-Tracks heben die Spannung, Übergänge sauber. |

Claude kann nicht hören: G bewertet nur der Mensch. Claude prüft offline Pegel und Clipping.

## H · Einstieg & Verständlichkeit

| # | Kriterium | Ziel / Messung |
|---|---|---|
| H1 | Schnell im Spiel | Vom Laden bis zur ersten Steuerung ≤ 3 Tastendrücke, keine Pflicht-Menüs. |
| H2 | Mechaniken erklärt | Fokus, Bombe, Death-Bomb, Graze und Multiplikator werden im Spiel gezeigt (kurze Hinweise, nicht nur Tastenbelegung). |
| H3 | Menüs & Texte klar | Menüpunkte selbsterklärend, Rückweg immer möglich, Texte lesbar. |

## I · Zugänglichkeit (Game Accessibility Guidelines, Basic)

| # | Kriterium | Ziel / Messung |
|---|---|---|
| I1 | Optionen | Tasten frei belegbar, Gamepad, getrennte Lautstärken, Shake und Blitze abschaltbar, Einstellungen bleiben gespeichert. |
| I2 | Farbunabhängig | Gefahr und gleichzeitige Patterns auch bei Farbfehlsichtigkeit unterscheidbar (Chrome DevTools › Rendering › „Emulate vision deficiencies“: Deuteranopie, Protanopie). |
| I3 | Hilfen | Übungsmodus, Continue, Möglichkeit, schwierige Stellen gezielt zu üben. |

## P · Nur im Playtest (Mensch, keine Note von Claude)

- Wollte ich direkt noch einen Versuch? (Flow, Wiederspielwert)
- Gab es Frust-Momente, bei denen ich nicht wusste, warum ich gestorben bin?
- Hat sich das Schiff gut angefühlt, war ich „im Tunnel“? (Konzentration, Immersion)

## Messverfahren (Browser, Dev-Server)

1. `localStorage` sichern, danach wiederherstellen.
2. Szenen: Titel, `?stage=1&t=56`, `?stage=2&t=34`, `?stage=3&t=70`, `?stage=4&boss=2&phase=1` (Boss), `?stress` (Stufe mit 2.000+ Bullets).
3. Je Szene 6–20 s lang `requestAnimationFrame`-Abstände sammeln (Durchschnitt, p99, 1 %-Low, schlimmster Frame,
   Frames > 1,5 × Durchschnitt), dazu `game.loop.stepMs`/`renderMs`, maximale Bullet- und Gegnerzahl.
   Spieler dabei unverwundbar halten (`player.invuln`, `lives`), Auto-Feuer anlassen (`KeyJ` halten pausiert das Feuer).
4. Long Tasks per `PerformanceObserver({ type: 'longtask', buffered: true })` mit Zeitpunkt zuordnen. A4 im Produktionsbuild messen
   (`npm run build`, `npx vite preview`); der Dev-Build lädt unminifiziert und erzeugt eigene Long Tasks.
5. B1/B2 messen: `?stage=1&t=56` einmal normal und einmal mit `?hz=60` (auch 30/120/144; überspringt rAF-Frames
   bis zum Zieltakt, Sim bleibt bei 120 Ticks/s). rAF-Abstände der verarbeiteten Frames und Ticks/s (`world.tick`
   über 5 s) vergleichen; Eingabelatenz (keydown bis Ende des ersten Frames mit Tick) steht im F3-Overlay
   als „Eingabe“ (letzter Wert, Ø der letzten ~20 Tasten).
6. Screenshots normal, in Graustufen und mit Farbfehlsichtigkeits-Emulation; Fairness- und Kurvenprobe in Vitest.

## Quellen

- Bewertungsmodelle: [GameFlow (Sweetser & Wyeth 2005)](https://ntnu.no/wiki/download/attachments/112986425/GameFlow.pdf?api=v2), [Revisiting the GameFlow Model with Detailed Heuristics](https://ojs.aut.ac.nz/journal-of-creative-technologies/article/view/16), [HEP (Desurvire et al., CHI 2004)](https://hci.rwth-aachen.de/materials/conferences/CHI2004/2p1509.pdf), [PLAY-Heuristiken (2009)](https://doi.org/10.1007%2F978-3-642-02774-1_60), [Pinelle et al.: Usability-Heuristiken für Spiele](https://course.ccs.neu.edu/is4300f15/ssl/pinelle-chi08.pdf)
- Einstieg: [The First Hour Experience (Microsoft Research)](https://www.microsoft.com/en-us/research/?p=167075), [Unity: FTUE-Tipps](https://unity.com/how-to/10-first-time-user-experience-tips-games)
- Scoring: [What makes a great scoring system (itch.io)](https://itch.io/blog/810141/what-makes-a-great-scoring-system-lessons-from-the-arcade), [Scoring system design (gamedev.net)](https://ehe.gamedev.net/blogs/entry/2264181-scoring-system-design)
- Zugänglichkeit: [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/), [Xbox Accessibility Guidelines](https://learn.microsoft.com/gaming/accessibility/guidelines)

- Game Feel / Juice: [Wikipedia: Game feel](https://www.wikipedia.org/wiki/Game_feel), [Game Feel & Game Juice (EGD)](https://mycours.es/egd/game-feel-game-juice/), [Juiciness-Studie (arXiv 2011.09201)](https://arxiv.org/pdf/2011.09201)
- Shmup-Design: [Boghog's bullet hell shmup 101](https://shmups.wiki/library/Boghog's_bullet_hell_shmup_101), [The 1-Pixel Collision Box](https://significant-bits.com/the-1-pixel-collision-box), [The Anatomy of a Shmup](https://gamedeveloper.com/design/the-anatomy-of-a-shmup)
- Frame-Konstanz: [Frame time matters more than FPS](https://www.evetech.co.za/frame-time-matters-more-than-fps/e/3794), [The Highs & Lows of Frame Counting](https://medium.com/@opinali/the-highs-lows-of-frame-counting-ce50e943272b), [Gamers Nexus: Animation Error](https://gamersnexus.net/gpus-gn-extras-cpus/problem-gpu-benchmarks-reality-vs-numbers-animation-error-methodology-white)
- Visuelle Klarheit: [Reducing Visual Confusion in Your Game](https://icewyrmgames.github.io/research/reducing-visual-confusion-in-your-game), [Readable game art: clarity beats detail](https://bugnet.io/blog/readable-game-art-why-clarity-beats-detail), [How to make pixel art that reads clearly](https://bugnet.io/blog/how-to-make-pixel-art-that-reads-clearly)

## Verlauf

Ab Schema 2 (neun Kategorien A–I):

| Datum | Commit | A | B | C | D | E | F | G | H | I | Wichtigste offene Punkte |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-28 | 497d8fe | 5,0 | 4,0 | 3,8 | 4,3 | 4,0 | 4,2 | – | 3,3 | 4,0 | Mechaniken (Graze, Multiplikator, Fokus, Death-Bomb) nirgends im Spiel erklärt; Todesursache nicht markiert; Kurve nicht steigend; Farbfehlsicht-Test fehlt; Audio-Playtest |
| 2026-11-28 | 0a1974b | 5,0 | 4,0 | 4,0 | 4,5 | 4,0 | 4,2 | – | 4,0 | 4,0 | Kurve fällt weiter ab Stage 2 und springt zu Stage 4 (Excubitor/Pontifex); Touch nur emuliert, nicht auf echtem Handy; Stage-1-Boss nach Umbau ungespielt; Audio-Playtest |
| 2026-11-28 | (Klassen, Speichen, Makellos) | 5,0 | 4,0 | 3,8 | 4,8 | 4,3 | 4,2 | – | 4,0 | 4,0 | Ausweich-Probe Stage 3 mit 3 Fehlern (Grenze 2); Stage 4 bleibt Kurvenspitze (Pontifex, Excubitor); Touch auf echtem Handy vom Nutzer bestätigt; Audio-Playtest offen; Grafik weiter prozedural |
| 2026-11-28 | (Schiffsstufen, Auto-Feuer) | 5,0 | 4,3 | 4,0 | 5,0 | 4,5 | 4,5 | – | 4,0 | 4,3 | Bot-Fehler in Stage 3/4 fast nur durch Wände mit gezielter Lücke (eher Bot-Schwäche, Mensch prüfen); neue Abschuss-Klänge und Audio ungehört; Grafik weiter prozedural |
| 2026-11-29 | a100ee6 | 5,0 | 4,3 | 4,0 | 5,0 | 4,5 | 4,5 | – | 4,0 | 4,3 | Kurve weiter nicht steigend (Stage 3 = Stage 2, Stage 4 doppelt so hoch); Ausweich-Probe Stage 1 und 4 mit 2 Fehlern am Limit; Dialogkasten liegt im unteren Spielfeld (Boss-Intro Stage 4); Dialog, Sprachdateien und Ende nur Code/Sicht, Audio und Gefühl ungeprüft; Grafik weiter prozedural |
| 2026-11-29 | 283d890 | 5,0 | 4,3 | 4,3 | 5,0 | 4,5 | 4,5 | – | 4,2 | 4,3 | Kurve 1,13 / 1,13 / 1,71 / 1,79 steigt fast (Stage 1 = 2), Bot jetzt mit Vorausblick, also nicht mit früheren Werten vergleichbar; Ausweich-Probe 0 / 2 / 1 / 1 Fehler; Frame-Messung im Browser nicht wiederholt (seit a100ee6 keine Sim-/Render-Änderung, nur UI/Input/Bot); Touch-Menü-Tippen nur Code, nicht auf Handy; Dialogkasten-Ausweichen ungesehen; Audio-Playtest, Farbfehlsicht im Playtest; Grafik weiter prozedural |
| 2026-11-29 | 21012e3 | 4,8 | 4,3 | 4,5 | 4,8 | 4,3 | 4,2 | – | 4,3 | 4,3 | Browser-Messung neu (Dev-Build, ca. 165 Hz): alle Szenen 164,8 FPS, p99 6,2 ms, `?stress` 2.799 Bullets mit Sim 0,03 / Render 0,45 ms, aber Long Tasks von 52 und 253-268 ms direkt beim Laden einer Stage-Sprung-URL (Titel nur 55 ms; keiner bei Szenenwechsel, erstem Tastendruck, Boss) und Dev-Build, Produktionsbuild ungemessen; Kurve 1,13 / 1,25 / 1,71 / 1,79 steigt, Ausweich-Probe 0 / 0 / 1 / 0; Farbfehlsicht nur per SVG-Matrix (Machado) emuliert, nicht DevTools; 60 Hz, Ende-zu-Ende-Latenz, Touch auf Handy und Audio ungeprüft; Grafik weiter prozedural |
| 2026-11-29 | b1c7a9b | 4,8 | 4,3 | 4,5 | 4,5 | 4,3 | 4,2 | – | 4,0 | 4,3 | Browser-Messung neu (Dev-Build, ca. 165 Hz, Spieler unverwundbar): alle Szenen 164,8-165 FPS, p99 6,4-6,5 ms, 1 %-Low 143-150 FPS, kein Frame über 12 ms, `?stress` 2.799 Bullets mit Sim 0,03 / Render 0,48 ms; Produktionsbuild: kein Long Task beim Titel-Laden (FCP 204 ms), bei Titel→Spiel (3 Tasten) und im Spiel, aber weiterhin ein Long Task von 256 ms ca. 220 ms nach dem Laden jeder Debug-Sprung-URL (`?stage=`, auch Prod), also nur Entwicklerpfad, Ursache offen; JS 235 kB gzip; Latenz Tastendruck bis Frame mit Tick Ø 8,5 ms (120-Hz-Emulation), `?hz=60/120` liefern 60,1 / 120,3 FPS bei 120,5 Ticks/s, aber nur auf 165-Hz-Display emuliert (p99 bei 120 Hz 1,6 × Soll durch Rasterung), echter 60-Hz-Monitor ungetestet; Kurve 1,13 / 1,25 / 1,71 / 1,79 steigt, Ausweich-Probe 0 / 0 / 1 / 0; Farbfehlsicht weiter nur per SVG-Matrix (Protanopie: Kugeln bläulich-weiß, Schüsse gelb, klar getrennt); Hilfeseite „So wird gespielt“: Beschriftungsspalte überlappt die Beschreibung bei „Feuer (Leertaste)“ und „Fokus (Shift L…)“, Fußzeile schwer lesbar; Hitstop, Audio, Touch auf Handy, Spielgefühl ungeprüft; Grafik weiter prozedural |
| 2026-11-29 | 5ec9f4a | 5,0 | 4,0 | 4,5 | 4,5 | 4,3 | 4,2 | – | 3,7 | 4,3 | Browser-Messung (Dev-Build, ca. 165 Hz, Spieler unverwundbar): Stage 1/2/3/4-Boss 164,3-164,8 FPS, p99 6,2 ms, 1 %-Low 124-161 FPS, kein Frame über 30 ms (je ein 18-30-ms-Frame beim Messstart), `?stress` 2.799 Bullets mit Sim 0,03 / Render 0,50 ms; Produktionsbuild: kein Long Task beim Titel (FCP 244 ms), Titel→Spiel in 3 Tasten und bei `?stage=2&t=45` (der frühere 256-ms-Task vom Sprung-URL trat nicht mehr auf), JS 235 kB gzip; `?hz=30/60/144` liefern 30,3 / 60,1 / 144,3 FPS bei 120-120,5 Ticks/s (nur auf 165-Hz-Display emuliert, echter 60-Hz-Monitor ungetestet), Eingabelatenz F3 Ø 5,2 ms; Kurve 1,13 / 1,25 / 1,71 / 1,79 steigt, Ausweich-Probe 0 / 0 / 1 / 0; Protanopie (SVG-Matrix): kleine rote Kugeln werden goldgelb, nur durch Form/Größe von eigenen Schüssen getrennt; Menüs: Hilfeseite jetzt sauber, aber Rekorde › Bestwerte: Spaltenkopf „BESTE STAGE-PUNKTE“ überlappt sich selbst, Zeile „PIL – ZEL – BAS –“ ohne Beschriftung; Rekorde › Erfolge: Beschreibungen kleben an den nächsten Titeln, Fußzeile überdeckt letzte Zeilen; Fußzeilen in Rekorde/Einstellungen/Steuerung sehr kontrastarm; Ergebnis-/Upgrade-Bildschirm nicht erreicht (nur Game Over und Pause gesehen); Audio, Hitstop, Touch auf Handy, Spielgefühl ungeprüft; Grafik weiter prozedural |
| 2026-11-29 | 47d9a60 | 5,0 | 4,3 | 4,5 | 4,5 | 4,3 | 4,2 | – | 4,0 | 4,3 | Browser-Messung (Dev-Build, ca. 165 Hz, Spieler unverwundbar, Auto-Feuer statt gehaltenem `KeyJ`, da `KeyJ` jetzt Feuerpause ist): Stage 1/2/3/4-Boss und `?stress` (4.112 Bullets, Sim 0,08 / Render 0,47 ms) je 164,8 FPS, p99 6,2 ms, 1 %-Low 160-161 FPS, schlimmster Frame 6,4 ms, keine Long Tasks; Produktionsbuild: keine Long Tasks bei Titel (FCP 212 ms), Titel→Spiel (3 Tasten) und `?stage=1&boss=1`, JS 235 kB gzip; `?hz=30/60/120/144` liefern 30,0 / 60,0 / 120,1 / 144,0 FPS bei 119,9-120,1 Ticks/s (nur auf 165-Hz-Display emuliert), Eingabelatenz F3 Ø 6,6 ms (n=8); Kurve 1,13 / 1,25 / 1,71 / 1,79 steigt (Bomben 0,13 / 0,83 / 0,75 / 0,29 nicht monoton), Ausweich-Probe 0 / 0 / 1 / 0; Rekorde (alle 3 Reiter, DE und EN): Fußzeile liegt auf der unteren Rahmenlinie und ist durchgestrichen, Überschrift schneidet die obere; Erfolge ohne Zeilenabstand; Steuerung aus dem Hauptmenü führt mit Esc in die Einstellungen (laut Code ggf. weiter in die Pause, ungetestet); Bosse unter Dauerfeuer oft fast weiß; Boss-Name überlappt Lebensbalken; Upgrade-Karte Purgatio: Bombenring läuft durch den Text; Protanopie/Deuteranopie (SVG-Matrix, nicht DevTools): violette Kugeln klar, kleine rote werden dunkel olivgelb, nur durch Form/Größe/Kern getrennt; Namenseingabe, Sieg, Abspann nicht erreicht, Ergebnis/Game Over per Eingriff erzwungen; Audio (auch Offline-Pegel nicht geprüft), echter 60-Hz-Monitor, Touch, Gamepad, Spielgefühl ungeprüft; Grafik weiter prozedural |
| 2026-11-29 | 2145e7a | 5 | 4 | 4 | 4 | 3 | 3 | – | 4 | 4 | Späte Bossphasen sehen sich ähnlich und der Boss verschwindet in seiner Kugelwolke; Boss-HUD überdeckt Boss und Kugeln; eigene Schüsse dominieren das Bild, kleine rote Kugeln und eigenes Schiff gehen unter; wraith (70 %, S2) und seraph (61 %, S4) dominieren; Treffermarke zu unauffällig |
| 2026-11-29 | c89799a | 5 | 4 | 3 | 4 | 3 | 4 | – | 4 | 4 | Kurve nicht monoton (Bot: S3 Spitze, S4 unter S1); wraith 53 % in S2, Bosse nutzen überwiegend dieselbe Pattern-Bibliothek; eigene Schüsse dominant, rote Sterne klein (bei Farbfehlsicht gelblich); Trefferursache ohne Freeze; Bugs: Schiffs-Vorauswahl immer Pilger, alte Zeichenfarben in Labels; Erfolgsseite gedrängt mit falscher Fußzeile |
| 2026-11-29 | 74a193a | 5 | 4 | 4 | 4 | 3 | 4 | – | 4 | 4 | Kurve nicht monoton (Bot: Fehler 0,92 / 0,54 / 1,21 / 0,88, S3 Spitze, S4 mit Bomben unter S1); wraith 53 % in S2, seraph 40 % in S4; späte Bossphasen S3/S4 ähnlich; Boss-HUD überdeckt Kugeln und Boss; eigene Schüsse dominant, rote Sterne klein (bei Protanopie goldgelb); Erfolge gedrängt, Erfolgs-Hinweis überdeckt Ergebnis-Überschrift, Funkbox scheint hinter Ergebnis/Upgrade durch; Audio, Handspiel, Touch, Gamepad, echte 60/144 Hz ungeprüft; Bewerter hatte versehentlich Einblick in den früheren Verlauf |
| 2026-11-29 | e731788 | 5 | 5 | 4 | 4 | 4 | 4 | – | 4 | 4 | Kurvenprobe nicht ansteigend (Stage 3 am schwersten, Stage 4 laut Fehler+Bomben am leichtesten). Der Hinweis beim Tasten-Belegen überdruckt die Gamepad-Hilfe. "Fortsetzen" warnt nicht vor dem Punkte-Reset. Das Hauptmenü vergisst den Cursor. Das eigene Schiff ist in Graustufen schwach, kleine rote Kugeln wirken bei Protanopie/Deuteranopie olivgelb. Ungeprüft: Audio, Handspiel, Touch, Gamepad, echte 60/144-Hz-Monitore, DevTools-Farbemulation (per SVG-Filter ersetzt), Risiko/Ertrag (D1) quantitativ. |
| 2026-11-29 | 4bd3715 | 4 | 5 | 4 | 4 | 4 | 4 | – | 4 | 4 | Die Glutdrohne (Gegner "ember", Stage 1) sieht aus wie eine orange-gelbe Kugel. Kurve: Stage 3 fällt heraus (1,42 Fehler), Stage 4 ist leichter als 1. Einmaliger 66,7-ms-Frame; 1%-Low in zwei Läufen unter 75 %. HUD und Banner liegen über Gegnern. Ungeprüft: Audio, Handspiel, Touch, Gamepad, echte 60/144-Hz-Monitore, Hitstop/Shake/Blitz-Option im Bild |
| 2026-11-30 | d0ffb06 | 4 | 4 | 4 | 4 | 4 | 4 | – | 4 | 5 | Kurve nicht ansteigend (Stage 1 nach Fehlern am härtesten); Popups/Ring auf dem Schiff; ×8 und Rang S ohne Grazes; Endboss-Eröffnungen ähnlich; Funkbox im Gefecht; Start-Long-Tasks bis 362 ms; Erststart 4 Tasten |
| 2026-11-30 | 9b234f7 | 4 | 4 | 4 | 4 | 4 | 4 | – | 4 | 5 | S4 nach Bot am leichtesten; Punkte und „Nahkampf ×3“ auf Schiff und Trefferstelle; Gold-Items wirken wie Bullet-Wände, S3 grau in grau; Kaltstart-Long-Tasks bis 250 ms; Erststart 4 Tasten |
| 2026-11-30 | 40b9292 | 2 | 4 | 4 | 4 | 4 | 4 | – | 4 | 5 | Bild friert ein, wenn die Zeit einer Boss-Phase abläuft (danach in 2ec7e6d behoben); Long Tasks beim Kaltstart; S4 laut Bot klar am leichtesten; Funk-/Dialogboxen verdecken das untere Feld; helle Item-Striche wirken geschossartig; Erststart 4 statt ≤3 Tasten |
| 2026-11-30 | fd0a9e8 | 4 | 4 | 4 | 4 | 4 | 4 | – | 4 | 5 | S4 laut Bot am leichtesten; große Popups über Warnung und Boss-Tod; Pontifex, Wächter und Schlachtkreuzer ähneln sich, Kugelwand kehrt oft wieder; Long Tasks beim Kaltstart; Erststart ≥ 4 Tasten |
| 2026-11-30 | f20cb96 | 4 | 4 | 4 | 4 | 4 | 4 | – | 4 | 5 | Kurvenprobe steigt nicht zum Finale (S4 am leichtesten); Funk-/Dialogbox und HUD konkurrieren im Gefecht mit dem Spielfeld; Erststart 4 statt ≤ 3 Tasten (Prolog) |
| 2026-12-01 | 58dbf24 | 5 | 4 | 4 | 4 | 4 | 4 | – | 3 | 4 | Stage 4 hat die höchste Fehlerrate der Kurve (0,75 Fehler, 98 s Bosszeit); H2 nur teilweise geprüft (nur Hinweiszeile Auto-Feuer/Fokus gesehen); I2 nicht mit Bullets nachgewiesen; `?stress` erreichte nur 1695 Bullets |
| 2026-12-03 | a56517c | 4,0 | 4,0 | 4,0 | 4,0 | 4,5 | 4,5 | – | 4,0 | 3,5 | Frametime unter echtem Display nicht gemessen; Farbfehlsichtigkeit und Graustufen nicht geprüft; Erklärung von Death-Bomb und Graze im Spiel nicht belegt; Stage-4-Fehlerrate leicht über Stage 1-3 |

**Nachtrag (2026-11-29):** Der Zeilenabstand im Erfolge-Reiter wurde erhöht; Titel und Beschreibung jeder Auszeichnung haben nun Abstand, die letzte Beschreibung endet oberhalb der Fußzeile. Ein Sichttest in beiden Sprachen steht noch aus. Der Boss-Trefferblitz ist gedämpft, weil Bosse unter Dauerfeuer fast weiß wirkten; die Lesbarkeit muss im Playtest bestätigt werden. Persistierte Bestwerte und Highscore-Zeilen werden beim Laden feldweise normalisiert, unbekannte Erfolgs-IDs ignoriert und fehlende/ungültige Tastenbelegungen behalten ihren Standardwert. Bullet-Abbrüche erzeugen höchstens 40 Effekt-Events pro Frame, damit sie Bomben- und Boss-Events nicht aus der Queue verdrängen.

Persistierte Spieler-Kürzel werden ebenfalls auf das Format der Eingabemaske (drei Zeichen aus A–Z und 0–9) begrenzt, damit beschädigte Speicherwerte keine fehlenden Schriftzeichen in Bestwertlisten anzeigen.

Der gespeicherte Maximalmultiplikator wird auf den Simulationshöchstwert begrenzt, damit beschädigte Werte die Bestenübersicht nicht mit einer unmöglichen Zahl belegen.

Touch-Menüs wählen beim ersten Tippen die getroffene Zeile und bestätigen sie beim zweiten; Tippstellen außerhalb der Zeilen lösen keine Aktion mehr aus. Nach einem Sprachwechsel werden die Touch-Tasten neu beschriftet. Ein Unit-Test prüft den Menütap ohne verfügbare Fullscreen-API; die Bedienung auf echten Geräten bleibt offen.

Nach Blur oder Gamepad-Trennung lösen gehaltene Buttons beim nächsten Poll keine neue Menüaktion aus; Release und erneutes Drücken funktionieren weiterhin. Das ist per Unit-Test geprüft, der reale Controller-Playtest bleibt offen.

Der Offline-Test für den SFX-Synthesizer prüft alle Sounds auf endliche Samples, einen Mindestpegel und fehlendes Clipping. Hörbarkeit, Unterscheidbarkeit und Mix bleiben Playtest-Punkte.

Ein UI-Regressionstest sichert ab, dass der Übungsmodus bei Auswahl einer späteren Bossphase den Boss-Introtext überspringt. Ob die Übungsstarts beim Spielen hilfreich sind, bleibt offen.

Der blockierende Bossdialog wechselt bei jedem Update anhand der aktuellen Spielerposition nach oben, damit er das Schiff auch beim Öffnen an der unteren Schwelle nicht überdeckt. Ein Unit-Test prüft das; ob der Positionswechsel gut wirkt, bleibt Playtest.

Ein Dialogtext-Test stellt sicher, dass alle deutschen und englischen Zeilen in die drei sichtbaren Zeilen mit höchstens 48 Zeichen pro Zeile passen. Längere Texte brauchen eine Pagination, weil der Dialogrenderer Umbruchzeilen danach verwirft.

Highscore-Zeilen übernehmen beim Bereinigen nur noch die bekannten Felder; fremde gespeicherte Eigenschaften werden verworfen, damit beschädigte Zusatzdaten nicht dauerhaft mitgespeichert werden.

Replay-Scores werden wie Highscores auf nichtnegative sichere Ganzzahlen begrenzt, damit beschädigte lokale Replays den Vergleich für künftige Best-Replays nicht blockieren.

Der Bossname sitzt einen Pixel höher, damit sein Textschatten die Lebensbalkenlinie nicht berührt. Die Bombenring-Vorschau auf Upgrade-Karten ist kleiner skaliert, damit sie mit der zweifachen Karten-Skalierung Abstand zum Beschreibungstext hält; beides ist im Spiel noch visuell zu prüfen.

**Nachtrag C3 (2026-11-29):** Nach den jüngsten Stage-Daten-Änderungen ergab die Zelot-Probe (24 Seeds, 0,6 s Vorausblick, Fehler/Bomben je Stage) 1,13/0,13 · 1,00/0,42 · 1,42/0,42 · 1,50/0,54. Die Ausweichprobe (`VITE_DODGE=15`) schaffte alle Stages mit 0/1/2/2 Fehlern und 0 Continues. In Stage 4 ersetzt bei t=88 ein Gargoyle eine Seraph-Welle, um die Gegnerrollen stärker zu mischen; Bot-Proben zeigen einen leichten Anstieg gegenüber Stage 3. Ob der Abschnitt dadurch abwechslungsreicher und fair bleibt, muss ein Mensch spielen.

Der Unit-Test `src/sim/scoring.test.ts` schützt den D1-Nahkampfbonus (bis ×2, linear zurück auf ×1) einschließlich der Multiplikator-Kette sowie die Schwellen der Stage-Ränge. Ob Grazing und Vorrücken die Gefahr im tatsächlichen Spiel lohnend machen, bleibt menschlicher Playtest.

Schema 1 (alt, A Performance · B Flüssigkeit · C Gameplay · D Visuell · E Audio), nicht direkt vergleichbar:

| Datum | Commit | A | B | C | D | E | Wichtigste offene Punkte |
|---|---|---|---|---|---|---|---|
| 2026-11-28 | 316f61d | 4,3 | 3,8 | 3,8 | 3,8 | – | 215-ms-Hänger beim ersten Tastendruck (Audio-Synthese); Multiplikator-HUD verdeckt Gegner/Boss; Spielerschiff und Felsbrocken im Graustufentest zu flau, Fenster in Stage 4 zu hell; Popup-Zahlen stapeln sich bei Schwärmen |
| 2026-11-28 | (Fixes 1–5) | 5,0 | 4,0 | 4,0 | 4,3 | – | Stage-1-Boss letzte Phase und Stage-4-Boss bleiben die Fehlerspitzen der Probe; 60-Hz-Monitor ungetestet; Audio braucht Playtest |
| 2026-11-28 | dbe0d21 | 5,0 | 4,0 | 4,0 | 4,3 | – | Neuer Soundtrack unbewertet (Playtest); Kurve nicht steigend (Stage 3 leichter als 1 und 2, Sprung zu Stage 4); Stage 4 Seraph-lastig; 60 Hz und Ende-zu-Ende-Latenz ungemessen |

### 2026-11-28 · Schiffsstufen, Auto-Feuer (Details)

Seit „Klassen, Speichen, Makellos“: vier sichtbar verschiedene Ausbaustufen je Klasse, Bossschaden je Phase (Rauch, Funken, Panzerplatten), Idle-Animationen, Stage-eigener Klang und Effekt bei großen Abschüssen, Ergebnis mit Stage-Rekord, Klassen-Rekord auf Sieg/Game Over, Auto-Feuer (Standard AN, Taste halten = Feuerpause), hellerer Felsbrocken.
- **B 4,3** Schießen hatte nie einen Nachteil, Dauerfeuer-Halten entfällt. **C 4,0** **C1 4** Ausweich-Probe 2 / 1 / 0 / 2 Fehler. **C3 3,5** Kurve 0,88 / 1,29 / 1,21 / 2,04; Auswertung der treffenden Kugel: in Stage 3 und 4 fast nur Wände mit gezielter Lücke (Belagerungspanzer P2, Festungskern P2, Excubitor P2/P3, Pontifex P2–P4). Breitere Lücken änderten die Bot-Werte nicht, daher nicht übernommen: der Bot plant Wände schlecht. Hinweis: Die Kurvenprobe zählt Phasen jetzt ab 1 (vorher ab 0). **D 5,0** Rekord sichtbar direkt im Ergebnis. **E 4,5** Bosse zeigen Abnutzung, große Kills je Stage eigen. **F 4,5** Graustufen- und Protanopie-Test der neuen Sprites bestanden. **I 4,3** Auto-Feuer als motorische Hilfe.
**Nächste Schritte nach Wirkung:** Wände im Playtest prüfen, ggf. Bot wandfest machen (C3) · Audio-Playtest (G) · finale Sprites (F).

### 2026-11-28 · Klassen, Speichen, Makellos (Details)

Seit 0a1974b: Hintergründe mit Ferne- und Staub-Ebene, drei Schiffsklassen (Pilger, Zelot, Bastion) mit eigenem Schuss-Klang, Erfolgen und Bestwert je Klasse, neues Pattern „Speichen“ (rotierende Kugelarme) bei Festungskern, Pontifex und Schlachtkreuzer, Bonus „MAKELLOS“ für Bossphasen ohne Fehler, hörbare Multiplikator-Stufen, Debug-Sprung `?stage=N&boss=K&phase=P&cls=C`. Messung nur in Vitest und per Sichtprüfung, Frame-Messung nicht wiederholt (keine Render-Änderung außer Hintergrund).
- **A 5,0** JS 216 kB gzip. **C 3,8** **C1 3** Ausweich-Probe 2 / 1 / 3 / 2 Fehler, 0 Continues; Stage 3 knapp über der Grenze. **C3 3,5** Kurve (Zelot, 24 Seeds) 0,88 / 1,29 / 1,13 / 2,25 Fehler, Bomben 0,25 / 0,33 / 0,5 / 0,83: Stage 1–3 nah beieinander, Stage 4 springt weiter. **D 4,8** Zwischenwertung nach jeder Bossphase, Ketten-Stufen hörbar, Ziele je Klasse. **E 4,3** Bosse bekommen eine neue Angriffsform statt nur dichterer Ringe.
**Nächste Schritte nach Wirkung:** Stage 3 in der Ausweich-Probe unter 3 Fehler (C1) · Stage-4-Spitze glätten (C3) · Touch auf dem Handy und Audio im Playtest (B, G) · finale Sprites (F).

### 2026-11-28 · 316f61d (Details)

Gemessen auf ca. 160-Hz-Monitor, Chrome, Dev-Build.

| Szene | FPS | p99 | Sim Ø/max | Render Ø/max | Bullets max |
|---|---|---|---|---|---|
| Stage 1, t=88 | 161,6 | 6,2 ms | 0,02/0,5 ms | 0,45/1,4 ms | 106 |
| Stage 2, t=45 | 159,3 | 6,2 ms | 0,01/0,5 ms | 0,45/1,1 ms | 27 |
| Stage 3, t=106 | 158,6 | 6,2 ms | 0,02/0,4 ms | 0,46/1,1 ms | 18 |
| Stage 4, Pontifex | 162,9 | 6,2 ms | 0,01/0,4 ms | 0,42/1,3 ms | 222 |
| `?stress` | 164,8 | 6,2 ms | 0,03/0,2 ms | 0,44/1,2 ms | 2.053 |

- **A1 5** Bildrate überall auf Monitor-Hz. **A2 4** p99 überall im Soll, aber ein Spike. **A3 5** unter 2 ms pro Frame selbst bei 2.053 Bullets. **A4 3** Einmaliger Long Task von 215–250 ms beim ersten Tastendruck: `synthSfx` rendert alle Effekte synchron auf dem Main-Thread.
- **B1 4** 120-Hz-Logik mit Input-Latch, keine Trägheit (nicht Ende-zu-Ende gemessen). **B2 4** Interpolation vorhanden, 60 Hz nicht getestet. **B3 4** Blitz, Explosionen, Hitstop, Popups vorhanden. **B4 3** Bei Schwärmen stapeln sich Punkte-Popups (Stage 2), großes `×`-Multiplikator-HUD oben rechts.
- **C1 4** Probe: Stage 1–4 geschafft mit 0/0/1/2 Fehlern, Ringe haben sichtbare Lücken. **C2 4** Farbregeln eingehalten. **C3 4** jede Stage mit eigenen Gegnern und Set-Piece; Stage 4 noch sehr Seraph-lastig. **C4 3** Stage 3 fällt aus der Reihe (Probe: Rang D, nur 19 Grazes, 1 Bombe). **C5 4** Graze, Kette, Rang, Erfolge, Rekorde, Replay.
- **D1 3** Graustufen: Spielerschiff und Felsbrocken liegen im Mittelton des Hintergrunds, Glasfenster in Stage 4 so hell wie die Akteure. **D2 3** Multiplikator-HUD überdeckt Geschütze am oberen Rand und den Pontifex. **D3 4** Palette und Outlines einheitlich. **D4 5** Stages klar unterscheidbar.
- **E –** nicht hörbar, braucht Playtest.

**Nächste Schritte nach Wirkung:** Audio-Synthese verteilen oder vor dem ersten Input erledigen (A4) · Multiplikator-HUD verkleinern oder ausblenden, wenn Gegner darunter sind (D2/B4) · Hintergrund-Werte dämpfen und Spielerschiff aufhellen (D1) · Popcorn-Popups zusammenfassen (B4) · Stage 3 Dichte prüfen (C4).

### 2026-11-28 · Fixes 1–5 (Details)

- **A4 5** SFX werden im Leerlauf des Titelbildschirms in 8-ms-Scheiben vorgerendert (`prerenderSfx`); erster Tastendruck: 11 ms, keine Long Tasks mehr (vorher 215–250 ms).
- **B4 4 / D2 4** Multiplikator kleiner (Faktor 2 statt 3); Multiplikator und Punktzahl blenden auf 25 % ab, sobald Spieler, Gegner oder Gegner-Bullets darunter liegen. Schwarm-Abschüsse in 0,35 s und ±32 px fassen ihre Punkte zu einer wachsenden Zahl zusammen.
- **D1 4** Spielerrumpf im Atlas um 22 % Richtung Hell angehoben; Stage-3-Felsen und Festungsmauer dunkler; Stage-4-Fenster ohne Rot und mit 45–50 % statt 70–80 % Deckkraft, Rosettenfenster 45 %.
- **C4 4** Kurvenprobe (6 Seeds, Fehler Ø): vorher 2,0 / 1,67 / 0,83 / 3,5, nachher 1,5 / 1,67 / 1,0 / 2,5 (Grazes 50 / 60 / 48 / 117). Die einzelne D-Wertung von Stage 3 war Rauschen eines Seeds. Stage-1-Bossfächer liegt jetzt eine halbe Periode neben der gezielten Wand, Wandlücke 5; Pontifex Phase 1 und Kern Phase 2 etwas lichter; Stage 3 hat vier zusätzliche schießende Wellen.
- Replay-Format auf `v: 3` (Daten geändert, alte Replays wären asynchron).

### 2026-11-28 · dbe0d21 (Details)

Seit der letzten Bewertung nur Audio geändert (neuer Chiptune-Soundtrack, Stage-Musik läuft nach dem Mid-Boss weiter). Gemessen auf ca. 164-Hz-Monitor, Chrome, Dev-Build, Musik-Sequencer aktiv (AudioContext ohne echte Nutzergeste suspendiert).

| Szene | FPS | p99 | 1 %-Low | Sim Ø/max | Render Ø/max | Bullets max |
|---|---|---|---|---|---|---|
| Stage 1, t=88 | 164,4 | 6,2 ms | 133,5 | 0,02/0,3 ms | 0,54/1,3 ms | 46 |
| Stage 2, t=45 | 164,4 | 6,2 ms | 133,3 | 0,02/0,6 ms | 0,70/1,5 ms | 35 |
| Stage 3, t=106 | 164,4 | 6,2 ms | 133,3 | 0,02/0,4 ms | 0,62/1,3 ms | 39 |
| Stage 4, Pontifex | 164,3 | 6,2 ms | 125,4 | 0,02/0,6 ms | 0,59/1,5 ms | 192 |
| `?stress` (8 s) | 164,3 | 6,2 ms | 126,1 | 0,03/0,2 ms | 0,58/1,3 ms | 1.695 |

- **A 5,0** Keine Long Tasks. Je Szene genau ein Frame von 24–36 ms direkt beim Start der Messung; 1.200 Frames ohne Mess-Setup hatten keinen Frame über 9 ms, auch nicht beim ersten Feuern. Das ist also ein Messartefakt.
- **B 4,0 · D 4,3** unverändert (keine Änderung an Steuerung oder Grafik). 60 Hz und Ende-zu-Ende-Latenz weiter ungemessen.
- **C 4,0** Kurvenprobe identisch zur letzten Messung (deterministisch): Fehler 1,5 / 1,67 / 1,0 / 2,5, Bomben 0,33 / 0,5 / 0,33 / 1,0. Die Kurve steigt nicht: Stage 3 ist die leichteste, Stage 4 springt auf das 2,5-Fache.
- **E –** Neuer Soundtrack, nur offline geprüft (kein Clipping, Spitzen 0,57–0,78). Braucht Playtest.

**Nächste Schritte nach Wirkung:** Playtest mit Ton (E1/E2, Boss-Tracks, Mid-Boss-Übergang) · Stage 3 auf ca. 2 Fehler anheben und Stage-4-Spitzen (Excubitor, Pontifex) glätten, Ziel etwa 1,5 / 1,7 / 2,0 / 2,3 (C4) · Stage 4 mehr Gegnervielfalt neben den Seraphen (C3) · 60-Hz-Test (B2).

### 2026-11-28 · 497d8fe (Details, Schema 2)

Erste Bewertung nach Schema 2. Messwerte aus der Bewertung dbe0d21 (seitdem keine Code-Änderung), dazu Code-Durchsicht für die neuen Kriterien.

- **A 5,0** A1–A4 wie zuvor 5. **A5 5** JS gesamt 216 kB gzip (inklusive der nicht geladenen WebGPU- und Canvas-Chunks).
- **B 4,0** unverändert (4/4/4/4).
- **C 3,8** **C1 4** Probe wie zuvor. **C2 3** Treffer zeigt Funken, Ring und Shake am Spieler, aber die Kugel, die getroffen hat, wird mit allen anderen gelöscht, ohne markiert zu werden. **C3 3** Fehler 1,5 / 1,67 / 1,0 / 2,5: Stage 3 am leichtesten, Sprung zu Stage 4. **C4 5** Patterns deterministisch, Übungsmodus je Stage, Replays.
- **D 4,3** **D1 4** Graze und Kette erhöhen den Multiplikator, Treffer senkt ihn, Bonus ohne Bombe. **D2 3** Multiplikator und Popups sichtbar, aber Graze und Kette werden nirgends erklärt. **D3 5** Rang S–D, 4 Ausbaustufen, 20 Erfolge, 2. Durchlauf. **D4 5** Sofort-Neustart (R), Replay des besten Laufs, Bestwerte je Stage.
- **E 4,0** **E1 4** jede Stage mit eigenen Gegnern und Set-Pieces, Stage 4 Seraph-lastig. **E2 4** Ruhe und Warnung vor Bossen. **E3 4** 2–4 Phasen mit Lebensbalken; ob sie sich unterschiedlich *anfühlen*, klärt der Playtest.
- **F 4,2** aus der alten Bewertung übernommen: Gefahr lesbar 4, Wertkontrast 4, Hierarchie 4, Stil 4, Identität 5.
- **G –** Playtest.
- **H 3,3** **H1 4** Titel → Menü → Spiel starten, keine Pflicht-Menüs. **H2 2** Die Seite „Steuerung“ zeigt nur die Tasten; Fokus-Hitbox, Bombe, Death-Bomb-Puffer, Graze und Multiplikator muss man selbst entdecken. **H3 4** Menüs klar, Rückweg überall.
- **I 4,0** (nur I1 und I3 benotet) **I1 5** zwei Belegungen je Aktion, Gamepad, drei Lautstärken, Shake, Blitze reduzieren, Hintergrund dimmen, gespeichert. **I2 –** Farbfehlsicht-Emulation noch nicht gemacht; Rot und Violett könnten bei Protanopie zusammenfallen. **I3 3** Übungsmodus und Continue vorhanden, aber nur ein Schwierigkeitsgrad (bewusst entschieden) und kein langsameres Spieltempo.

**Nächste Schritte nach Wirkung:** Mechaniken im Spiel zeigen, z. B. kurze Hinweiszeilen in den ersten 30 s von Stage 1 und eine Seite „So wird gespielt“ (H2, D2) · Treffende Kugel beim Treffer kurz markieren, bevor gelöscht wird (C2) · Kurve glätten: Stage 3 dichter, Stage-4-Spitzen runter (C3) · Farbfehlsicht-Emulation durchgehen (I2) · Audio-Playtest (G).

**Nachtrag I2 (2026-11-28):** Bullet-Farben mit Machado-2009-Matrizen (Schwere 1,0) in CIELAB geprüft. Untereinander bleiben Rot/Pink/Violett unterscheidbar (ΔE min. 40 bei Protanopie, 55 bei Deuteranopie, 34 bei Tritanopie). Schwachstelle: der Bullet-Körper Rot fällt bei Protanopie/Deuteranopie mit Rostlicht und hellem Grün zusammen (ΔE ≈ 12). Das ist tragbar, weil Kern (fast weiß) und dunkler Rand jede Kugel auch ohne Farbe vom dunklen Hintergrund trennen; die Option „Hintergrund gedimmt“ hilft zusätzlich. Vorläufig **I2 4**, Bestätigung im Playtest offen.

### 2026-11-28 · 0a1974b (Details, Schema 2)

Seit 497d8fe: Panzerung und Reparatur-Kreuze statt Tod beim ersten Treffer, schmaler Startschuss, Leertaste als Feuer, Hinweise in Stage 1 und Seite „So wird gespielt“, Treffer-Markierung, Touch-Steuerung, Bilder auf den Upgrade-Karten, Stage-1-Boss lesbarer, normale Gegner zäher. Gemessen auf ca. 164-Hz-Monitor, Chrome, Dev-Build.

| Szene | FPS | p99 | schlimmster Frame | Sim Ø | Render Ø | Bullets max |
|---|---|---|---|---|---|---|
| `?stress` Stufe 5 (8 s) | 164,8 | 6,2 ms | 6,2 ms | 0,05 ms | 1,10 ms | 2.794 |

- **A 5,0** Stresstest mit 2.794 Bullets ohne einen Ausreißer, Rechenzeit pro Frame unter 1,2 ms. **A5** JS 219 kB gzip.
- **B 4,0** unverändert 4/4/4/4. Touch (relatives Ziehen, digitale Richtungen pro Tick) nur mit simulierten Pointer-Events geprüft; Gefühl auf echtem Handy offen.
- **C 4,0** **C1 4** Ausweich-Probe: alle Stages geschafft, Fehler 2 / 0 / 2 / 0, 0 Continues. **C2 4** Treffende Kugel bekommt einen schrumpfenden Ring und eine Spur aus ihrer Flugrichtung, Rumpftreffer einen größeren Ring; im echten Spiel noch nicht beobachtet. **C3 3** Kurvenprobe jetzt mit 12 Seeds (Fehler Ø): 0,92 / 0,92 / 0,75 / 2,25, Bomben 0,25 / 0,5 / 0,25 / 1,5. Stage 1 ist durch den Boss-Umbau leichter geworden (vorher 1,17), aber Stage 3 bleibt die leichteste und Stage 4 springt auf das 2,5-Fache. Fehlerquellen Stage 4: Pontifex Phase 1 (19), Excubitor Phase 2 (12). **C4 5** unverändert.
- **D 4,5** **D1 4** Panzerung macht Treffer spürbar, aber nicht vernichtend; volle Panzerung macht Reparatur-Kreuze zu Punkten. **D2 4** Graze, Multiplikator und Kette werden auf der Hilfeseite und in Hinweiszeilen erklärt, sobald sie zum ersten Mal passieren. **D3 5** Upgrade-Karten zeigen das Schiff der nächsten Stufe mit dem Effekt. **D4 5**.
- **E 4,0** unverändert. **F 4,2** unverändert (keine Änderung an der Spielgrafik außer Reparatur-Kreuz und Treffer-Markierung, beide in Grün bzw. Knochenweiß, also nicht in Bullet-Farben).
- **G –** Playtest.
- **H 4,0** **H1 4** unverändert. **H2 4** Hinweise zu Feuer, Fokus, Hitbox, Graze, Multiplikator, Bombe, Panzerung und Death-Bomb in den ersten fünf Läufen, dazu „So wird gespielt“ im Hauptmenü; auf Touch nennen die Hinweise die Knöpfe. **H3 4** Auf Touch gibt es in Menüs nur Wischen und Tippen, kein direktes Antippen eines Eintrags.
- **I 4,0** **I1 5** zusätzlich Touch-Steuerung. **I2 4** siehe Nachtrag oben. **I3 3** Panzerung senkt die Einstiegshürde, sonst unverändert.

**Nächste Schritte nach Wirkung:** Playtest des umgebauten Stage-1-Bosses und der Touch-Steuerung auf dem Handy (C, B) · Stage-4-Spitzen glätten (Pontifex Phase 1, Excubitor Phase 2) und Stage 3 dichter, Ziel etwa 1,0 / 1,3 / 1,6 / 2,0 (C3) · Menüeinträge auf Touch direkt antippbar (H3) · Audio-Playtest (G) · 60-Hz-Test (B2).

### 2026-11-29 · Commit 0f67680
**Messwerte** (headless Chrome, RTX 2080, 165 Hz, Fenster 1152×648; je Spielszene 14 s): Titel, S1–S4 und `?stress` (8.166 Kugeln) je Ø 164,8 FPS, p99 6,2 ms, 1-%-Low ≥ 160,9, schlimmster Frame 6,6 ms, 0 Frames > 1,5×Ø; Stress: Sim 0,07 / Render 0,49 ms (p99 0,2 / 0,7); max. Kugeln/Gegner S1 114/14, S2 52/9, S3 107/12, S4 166/1. `?hz` 30/60/120/144: Ø 33,31/16,67/8,34/6,94 ms, 119,7–120,0 Ticks/s (bei 120/144 p99 gut 12 ms durch Frame-Auslassen auf 165 Hz). Eingabe Ø 6,2 ms (n=20). Build grün, JS 251.114 B gzip, FCP lokal 156 ms. Long Tasks (Produktion): Laden, Menüwechsel (3 Eingaben) und Boss-Sprung keine; erster Tastendruck 54 bzw. 65 ms beim jeweils ersten Aufruf zweier frischer Browser, 4 Neuladungen danach ohne. Dodge-Probe: Fehler 2/1/1/0, 0 Continues. Kurve (24 Seeds) Fehler 0,88/0,58/1,42/0,79, Bomben 0,13/0,50/0,42/0,08.
**Grenzen:** nur synthetische Tasten; Feuer per Auto-Feuer (KeyJ halten wäre Feuerpause); Unverwundbarkeit lässt das Schiff in Messbildern blass blinken; Ergebnisbild per erzwungenem Stage-Ende; frische Profile (kein `localStorage` zu sichern); Gamepad, Touch, Audio, Shake/Hitstop in Bewegung und Upgrade-Karten nicht geprüft.
- **A Technik 4/5:** A1–A3 und A5 klar erfüllt; A4 knapp verfehlt (Long Task beim ersten Tastendruck, nur Erstaufruf).
- **B Steuerung 4/5:** Reaktion im Zielbereich, gleiches Tempo in allen Takten; Popups, Trefferring und Bombenwelle sichtbar, Kugeln liegen obenauf. Der helle Fokusschuss bildet ein dichtes Band; Juice in Bewegung nur teilweise beurteilbar.
- **C Herausforderung 4/5:** Dodge-Ziel erfüllt, treffende Kugel groß mit Ring markiert, Übung mit Phasenwahl. Kurve nicht ansteigend: Stage 3 Spitze (1,84 Fehler+Bomben), Stage 4 am niedrigsten (0,87; 1: 1,01, 2: 1,08); der Bot ist nur ein Näherungsmaß.
- **D Belohnung 4/5:** Hilfeseite und Ergebnisaufschlüsselung erklären die Punkte; Rang, Rekorde je Stage und Klasse, 22 Erfolge, Boss-Rush. D1 (Mehrertrag riskanten Spiels) nicht gemessen.
- **E Abwechslung 4/5:** eigene Gegner und Kulissen je Stage, Boss-Warnung, eigene Boss-Ideen (Geschützkapseln, Lanzenkreuz, 4 Stichproben). Wraith in S2 und Seraph in S4 stellen je 40 % der Spawns (Zählung der `spawn`-Einträge); Rhythmus nicht im ganzen Durchlauf angesehen.
- **F Visuell 4/5:** Gegner-Kugeln auch in Graustufen am hellsten, Hintergründe dunkel, Stages 1–4 unterscheidbar. Boss-Warntext (Rot auf Dunkelrot, blinkend) schwer lesbar; Pontifex wirkt blass vor den Fenstern.
- **G Audio –:** nicht hörbar; der Test auf SFX ohne Clipping/NaN lief im Build grün, Pegel und Musikmix nicht eigens gemessen.
- **H Einstieg 4/5:** 3× Enter bis zum Spiel, Hinweiszeilen in Stage 1, vollständige Hilfeseite, Rückweg in den Menüs angezeigt. Inaktive Einträge und Nebentexte kontrastarm, Hilfeseite dicht; nicht alle Hinweise ausgelöst.
- **I Zugänglichkeit 4/5:** Tastenbelegung, drei Lautstärken, Shake/Blitze/Dimmen, Übung vorhanden (Continue und Speichern nicht durchgespielt). Deuteranopie/Protanopie (S1–S4, Stress): große Kugeln gut; kleine Rauten werden gelblich wie eigene Schüsse oder in S3 sehr unauffällig, die Form hilft nur bedingt.

**Nächste Schritte nach Wirkung:** 1. Kleine Rauten bei Farbfehlsicht heller bzw. kontrastreicher. 2. Schwierigkeit S3/S4 angleichen (erst Fehlerzeitpunkte der Kurvenprobe prüfen, per Playtest bestätigen). 3. Boss-Warntext hell mit dunklem Rand. 4. Wraith-/Seraph-Anteil in S2/S4 senken. 5. Audio-Start beim ersten Tastendruck unter 50 ms bringen (Ursache nur vermutet, erst profilen).

### 2026-11-29 · Commit 84a7256

Unabhängiger Subagent; headless Chrome mit 165 Hz. G nicht hörbar.

- **A Technik 4/5:** alle Szenen inkl. ?stress (4112 Bullets) 164,8 fps, p99 6,2 ms, JS 251 kB gzip; A4 verfehlt, weil beim Start Long Tasks auftreten.
- **B Steuerung 4/5:** 119–120 Ticks/s auch mit ?hz=60/144, Eingabe im Mittel 10,8–16,2 ms; große Boss- und Kill-Popups ziehen Blick ab; Hitstop und Shake nicht gemessen.
- **C Herausforderung 4/5:** Dodge-Probe 2/1/1/0 Fehler, treffende Kugel markiert; Kurve mit Ausreißer bei Stage 3.
- **D Belohnung 4/5:** Hilfeseite und Hinweise erklären die Punkte; Risikobonus, Ergebnisbildschirm und Neustart nicht gemessen.
- **E Abwechslung 4/5:** eigene Gegnertypen je Stage, Bossphasen klar verschieden.
- **F Visuell 4/5:** stimmig, in Graustufen unterscheidbar; kleinste Bullets schwach lesbar.
- **G Audio –:** nicht hörbar.
- **H Einstieg 4/5:** 3 Tastendrücke bis zur Steuerung; der Boss-Dialog erklärt seine Bedienung nicht.
- **I Zugänglichkeit 4/5:** Optionen vorhanden, Formen helfen bei Deutan/Protan; kleine Bullets verlieren an Unterschied.

**Nächste Schritte nach Wirkung:** 1. Boss-Dialog (?stage=4&t=140): Enter tut nichts, kein Tastenhinweis. 2. Kleinstes Pink-Bullet (?stage=3&t=106) wirkt wie Stern oder Funke. 3. Kurve: Fehler S1–S4 0,88/0,58/1,42/0,79; in S4 20 von 21 Treffern bei B143p2. 4. Start im Produktionsbuild: Long Tasks 244–274 ms und 86–100 ms vor dem ersten Inhalt (headless). 5. Funkbox (?stage=1&t=88) deckt 332×38 px ab und kann Gegner verdecken.

### 2026-11-29 · Commit 568a288

Unabhängiger Subagent; headless Chrome. G nicht hörbar.

- **A Technik 4/5:** A1/A2 nicht belastbar (leere WebGL-Seite zeigte dieselben Aussetzer); A3 bei 8.166 Bullets Sim 0,15 ms, Render 1,04 ms; A4 verfehlt (Laden 367–372, 55–56, 112–130 ms, erstes Enter 57–64 ms); A5 251 kB gzip.
- **B Steuerung 4/5:** 119,7–120,3 Ticks/s mit ?hz=30/60/120/144, Eingabe 8,7–17,9 ms; der blockierende Dialog nach dem Boss hält auch die Effekte an.
- **C Herausforderung 3/5:** Dodge-Probe 2/1/1/0; Kurve verfehlt (Fehler+Bomben 1,01/1,08/1,84/0,87), Ereignisse fast nur bei Bossen, vor allem Phase 2.
- **D Belohnung 4/5:** viele Ziele; direkte Graze-Belohnung klein (aus Code und Probe gerechnet).
- **E Abwechslung 4/5:** eigene Gegner je Stage; Bosse S1–S3 teilen in den gesehenen Phasen oft dasselbe Vokabular.
- **F Visuell 4/5:** Kugeln klar; Funk-/Dialogbox groß; über ?stage=2|3|4&boss=2&phase=2 bleibt der weiße Blitz hinter dem Dialog stehen.
- **G Audio –:** nicht gehört.
- **H Einstieg 4/5:** 3× Enter bis zum Spiel; Hilfeseite dicht, Hinweise teils blass.
- **I Zugänglichkeit 4/5:** Optionen vorhanden; bei Deuteranopie ähneln rote Rauten den gelben Zerfalls-Rauten.

**Nächste Schritte nach Wirkung:** 1. Kurve glätten (S3 Boss-Phase 2, S4 außerhalb der Spitze). 2. Boss-Tod ausspielen lassen, stehenden Blitz prüfen. 3. Long Tasks beim Start und ersten Enter (erst auf echter Hardware bestätigen). 4. Grazing spürbarer belohnen. 5. Dialog-/Funkbox zurücknehmen, wenn Kugeln darunter liegen.

### 2026-11-30 · Commit 3e1b522

Unabhängiger Subagent; Chrome sichtbar, nach geschlossener Tab-Gruppe headless weiter. G nicht hörbar.

- **A Technik 4/5:** 165 Hz, alle Szenen inkl. Stress mit 6.095 Bullets 164–165 fps, p99 6,2 ms, kein Frame über 50 ms, Sim 0,11 ms + Render 0,72 ms; 1%-Low 161 nach Aufwärmen, 120/116 direkt nach dem Laden von Stage 1/2; JS 267 kB gzip, Titel nach 0,10–0,47 s. A4 verfehlt: 4 von 4 headless Kaltstarts im Prod-Build mit Long Task 281–306 ms plus 90–101 ms (leere WebGL-Seite ohne).
- **B Steuerung 4/5:** 120,2 Sim-Schritte/s bei ?hz=60 (world.tick bei 60/30/144 Hz 113–117, vermutlich Hitstop); Eingabe im Mittel 8,0 ms (nur 3 Tasten); sehr große Popups, „100000“ liegt über dem Multiplikator.
- **C Herausforderung 3/5:** Dodge-Probe bestanden (Fehler 2/0/0/0), Treffermarke sehr deutlich; die Kurve steigt nicht (Fehler 1,33/0,33/1,13/0,50, Bomben 0,54/0,75/0,71/0,33).
- **D Belohnung 4/5:** Ergebnis-Aufschlüsselung und Rang, 3 Pakete, 22 Erfolge, Bestwerte je Stage und Klasse, Tagesritus, „hier üben“; D1 nur aus den Regeln, nicht gemessen.
- **E Abwechslung 4/5:** 9–12 Gegnertypen je Stage, häufigster 29/36/32/39 %; Set-Pieces, Warnungen, eigene Bosse.
- **F Visuell 4/5:** Bullets nach Farbe und Form klar, auch in Graustufen; Gegner und Bosse teils dunkel, mehrere Boss-Rümpfe sehr ähnlich.
- **G Audio –:** nicht gehört.
- **H Einstieg 4/5:** 3× Enter bis ins Spiel; Hinweise zu Fokus, Hitbox, Multiplikator gesehen, Bombe/Graze/Panzer/Death-Bomb nur im Code; Abzug für das Layout der Hilfeseite.
- **I Zugänglichkeit 4/5:** Optionen vorhanden, Bullet-Formen bleiben bei Farbfehlsicht unterscheidbar; Abzug wegen Befund 3.

**Nächste Schritte nach Wirkung:** 1. Stage 1 hat die meisten Bot-Fehler (Häufung t=78, Endboss Phase 3, Mid-Boss Phase 2; Bot-Messung, Kurve wartet auch auf den Playtest). 2. Hilfeseite bei 1152×648: „FEUER (LEERTASTE)“ läuft ohne Abstand in „AUTO-FEUER AN“, „NAH ×1,5“ bedrängt die Zeile „BOSS BESIEGT“. 3. Punkte-Items nach Boss-Tod haben dieselbe Vierzack-Form wie die roten Rauten-Bullets, die bei Deutan/Protan blassgelb werden. 4. hud.tip.bomb nennt fest „2 PRO LEBEN“, der Pilger hat 3 (aus dem Text gelesen). 5. Rund 300 ms schwarzer Block beim ersten Kaltstart im Prod-Build (echtes Fenster nur im Dev-Build gemessen: 53/62 ms). 6. Dialogbox verdeckt im Kampf den unteren Streifen (blendet auf 30 % ab, Kugeln liegen darüber). 7. ?stage=4&boss=2&phase=3: rund 655 Bullets und 2 Strahlen, HUD schwer lesbar; Fairness braucht Playtest. 8. Hauptmenü mit 8 Einträgen fast ohne Abstand; „Prüfung der Wächter“ und „Tagesritus“ erklären sich nicht selbst.

### 2026-11-30 · Commit d0ffb06

Unabhängiger Subagent, headless Chrome mit GPU bei 165 Hz, Spieler unverwundbar. G nicht gehört.

- **A Technik 4/5:** Titel, Stages 1–3, Boss und `?stress` (8.166 Bullets): 164,8 fps, p99 6,2 ms, 1 %-Low ≥ 160, schlimmster Frame 6,7 ms. Sim+Render p99 ≤ 1 ms (hz-Lauf 1,3). JS 270 kB gzip, Canvas nach 0,39–0,59 s. A4 beim Start verfehlt: im Produktionsbuild je ein Long Task von 235–362 ms und einer um 90 ms (einmal zusätzlich 64 ms). Nach Tastendruck und im Spiel keine.
- **B Steuerung 4/5:** Eingabe Ø 9,2 ms (n=20). Volles Tempo im ersten Tick, sofortiger Stopp. 119,9–120,1 Ticks/s bei nativ und `hz=30/60/120/144`. Der Boss-Tod ist ein Spektakel. Abzug B4: „GRAZE“, „NAHKAMPF ×3“, Punktzahl und Ring liegen direkt auf Schiff und Hitbox.
- **C Herausforderung 4/5:** Dodge-Probe erfüllt (Fehler 2/0/0/0, Stage 1 genau am Limit). Trefferkugel sichtbar markiert, dazu Freeze; Übung je Stage, Boss und Phase. C3 schwach: Fehler 1,33/0,33/1,13/0,50, Bomben 0,54/0,75/0,71/0,33. Kein Anstieg; Stage 1 nach Fehlern am härtesten (Häufung: Endboss Phase 3).
- **D Belohnung 4/5:** Boni, Abrechnung, Rang, Upgrades, „Diese Stelle üben“. Abzug D1: Der Bot erreichte in Stage 3 mit 0 Grazes ×8,0 und Rang S (Stage 4: ×7,9, Rang A). Ein direkter Punktevergleich riskant gegen sicher wurde nicht gemessen.
- **E Abwechslung 4/5:** 9–11 Gegnertypen je Stage, größter Anteil 29/36/32/39 %. Mid-Boss bei 41–45 s, Endboss bei 89–91 s, Warnbanner gesehen. Die Eröffnungsphasen der vier Endbosse ähneln sich stark (rote Dreiergruppen links plus Ring, besonders Stage 1, 2 und 4).
- **F Visuell 4/5:** Bullets in Farbe und Graustufen klar, nach Form unterscheidbar. Abzüge: Dialog- und Funkbox belegt unten etwa 18 % der Feldhöhe auch im Gefecht; Popups auf dem Schiff; Stage 1 und 3 im Ton ähnlich (rotbraun, Turmsilhouetten).
- **G Audio –:** nur Mensch.
- **H Einstieg 4/5:** Beim ersten Lauf mindestens 4 Tastendrücke (Ziel ≤ 3). Hinweise im Spiel und gute Hilfeseite; Esc führte aus allen 5 geprüften Menüs zurück. Hauptmenü mit 9 Punkten dicht, einige Hinweiszeilen kontrastarm.
- **I Zugänglichkeit 5/5:** 2 Tasten je Aktion, Gamepad-Belegung, 3 Lautstärken, Shake, Blitze reduzieren, Hintergrund, Auto-Feuer, Übung und Continue. Bei Deuteranopie und Protanopie bleiben die Muster nach Form trennbar (CVD-Aufnahmen der Bosse zeigten nur Dialoge ohne Bullets).

**Ungeprüft:** Audio samt Offline-Pegel; Spielgefühl mit Händen; Gamepad, Touch, Tastenumbelegung und Persistenz im Browser; Wirkung von „Blitze/Shake aus“; zweiter Durchlauf, Replays, Tagesritus, Boss-Rush; dritte Boss-Phasen im Bild; A4 beim Boss-Auftritt nur per Debug-Sprung; echte Monitore mit anderer Hz.

**Nächste Schritte nach Wirkung:** 1. Kurve glätten: Stage 1 Endboss Phase 3 entschärfen, Stage 4 anziehen (nur Bot-Daten, im Playtest bestätigen). 2. Popups und Graze-Ring vom Schiff wegrücken oder dort abdunkeln. 3. Grazen und Risiko für Multiplikator und Rang wichtiger machen. 4. Eröffnungsphasen der Endbosse unterscheidbarer machen. 5. Funkbox im Gefecht verkleinern oder transparenter machen. 6. Start-Long-Tasks aufteilen; Erststart auf ≤ 3 Eingaben bringen.

### 2026-11-30 · Commit 9b234f7

Unabhängiger Subagent, headless Chrome mit GPU (RTX 2080) bei 165 Hz. `npm run build` grün (130 Tests, 5 übersprungen). G nicht gehört.

- **A Technik 4/5:** Titel, S1–S3, S4-Boss und Stress (max. 6.847 Bullets): 164,8 FPS, p99 6,2 ms, 1-%-Low ≥ 159, schlimmster Frame 8,0 ms, keine Frames über dem 1,5-Fachen des Schnitts. Stress: Sim 0,09 + Render 0,46 ms, p99-Arbeit 0,8 ms. JS 271 kB gzip, Canvas nach 0,42–0,44 s (lokal). A4 beim Kaltstart verfehlt (2 Läufe): Long Tasks 243/250 ms und 87/88 ms, Ursache offen; keine bei Menü-Tasten, Spielstart und Boss-URLs.
- **B Steuerung 4/5:** Eingabe Ø 6,7–7,2 ms (n=20). Bei hz 30/60/120/144: 119,9–120,0 Ticks/s. Juice gut. Abzug: Punkte und „Nahkampf ×3“ liegen auf Schiff und Trefferstelle, die Funkbox belegt unten einen breiten Streifen (teils abgedimmt).
- **C Herausforderung 4/5:** Dodge-Probe Fehler 2/2/1/0, 0 Continues (S1/S2 am Limit). Getroffene Kugel groß mit Flugspur. C3 schwach: Fehler 1,08/0,83/1,13/0,46, Bomben 0,29/0,50/0,71/0,17, S4 klar am leichtesten (Bossdauer 47/71/80/106 s). Übung mit Stage, Start und Phase.
- **D Belohnung 4/5:** Nah bis ×3, Graze; Treffer halbiert den Multiplikator, Bombe ×0,75 (D1 nur im Code gelesen). Aufschlüsselung, Rang und Upgradewahl klar. Im erzwungenen Boss-Kill 106k Stagepunkte gegen 390k Pauschalboni (nicht repräsentativ, Verhältnis prüfen).
- **E Abwechslung 4/5:** Je Stage eigene Gegner, 2–3 Bosse, Warnung vor dem Endboss; Spitzenanteile je Typ 29/36/32/39 % (grob aus den Spawn-Zahlen). Bosse in Stichbildern verschieden.
- **F Visuell 4/5:** Bullets nach Form und Farbe gut lesbar, 4 Stages auf einen Blick erkennbar. Abzüge: Felsen und grüne Gegner in S3 kaum vom Hintergrund getrennt; goldene Item-Ketten sehen wie Bullet-Wände aus; Boss ragt teils an oder unter die HUD-Leiste.
- **G Audio –:** nur Mensch; Pegel und Clipping nicht geprüft.
- **H Einstieg 4/5:** Erststart Enter×3 plus Esc für den Prolog (4 Tasten, Ziel ≤ 3). Hinweise zu Fokus und Hitbox im Spiel, übrige Mechaniken auf „So wird gespielt“ (dicht). Menüs klar.
- **I Zugänglichkeit 5/5:** Belegung, Gamepad-Anzeige, 3 Lautstärken, Shake, Blitze, Übung, Continue. Deuteranopie und Protanopie: Formen unterscheidbar, nur gelbliche Bullets und Gold-Items rücken näher.

**Ungeprüft:** Playtest-Fragen, Spielgefühl mit Händen, echtes Gamepad und Touch, Replays, Lauflänge, echte 60-Hz-Hardware, schwächere GPU, langsames Netz; Bilder sind Stichproben mit meist unverwundbarem Schiff.

**Nächste Schritte nach Wirkung:** 1. S4 an die Kurve angleichen (mit Menschen gegenprüfen). 2. Popups und Zurufe auch im Treffermoment vom Schiff fernhalten. 3. Gold-Items deutlicher von Bullets absetzen, S3-Felsen und Gegner im Wert anheben. 4. Kaltstart-Long-Tasks in normalem Chrome profilen. 5. Prolog beim Erststart erst nach dem ersten Spielen anbieten oder in die Stage legen; HUD am Boss entzerren.

### 2026-11-30 · Commit 40b9292

Unabhängiger Subagent, headless Chrome, 165 Hz. `npm run build` grün. G nicht gehört. Der Einfrier-Fehler wurde nach dieser Bewertung in 2ec7e6d behoben.

- **A Technik 2/5:** Wichtigster Befund: Läuft die Zeit einer Boss-Phase ab, friert das Bild ein. Ursache: audio.ts Zeile 196 spielt S.Escape (ID 27); Tabelle LIM hat nur 27 Einträge; play() wirft TypeError in Ui.frame vor Zeichnen und events.clear(), also jeden Frame erneut. Nachweis (?stage=1&boss=1, Taste für Audio, boss.phaseTicks hochgesetzt): zwei Screenshots im Abstand 3 s identisch, hunderte Exceptions, Sim lief weiter (Tick 1155→1522). Esc → Pause, Bild bleibt stehen; nur R erholt sich, Lauf verloren; trat auch ungeplant im Menü-Testlauf auf. A1–A3: alle Szenen 164,8 FPS, p99 6,2 ms, 1-%-Low ≥ 160, schlimmster Frame 6,7 ms; ?stress 8167 Bullets Sim 0,07 + Render 0,51 ms, p99-Arbeit 0,9 ms; A5 271 kB gzip, FCP 0,5–0,6 s. A4 verfehlt: jeder Kaltstart im Produktionsbuild (5/5) Long Tasks ~250–280 ms und 51–91 ms, warme Reloads keine; laut Profil der große überwiegend eine Pixi-Funktion beim Start, vermutlich erster WebGL-Kontext (im frischen Headless-Profil evtl. überhöht); im zweiten SFX-Synthese und Shader-Setup. Hauptabzug: Einfrier-Fehler.
- **B Steuerung 4/5:** Eingabelatenz bei hz=60 zuletzt 7,1 ms, Ø 9,8 ms; 120 Ticks/s auch bei hz=60/30; ungleiche Frame-Abstände (18/12, 36/30 ms) von der Emulation auf 165 Hz; Fokus-Hitbox klar, Popups und Boss-Effekte vorhanden. Abzug B4: Dialog-/Funkboxen belegen mitten im Kampf das untere Feld; goldene Item-Striche in Graustufen sehr hell, wirken geschossartig.
- **C Herausforderung 4/5:** Dodge (ein Seed) 2/2/1/0 ohne Continue, bestanden, S1/S2 an der Grenze; Kurve (24 Seeds) Fehler 1,08/0,83/1,13/0,46, Bomben 0,29/0,50/0,71/0,17. Abzug: S4 als Finale klar am leichtesten. Trefferanzeige laut Code gut (Geisterkugel, Ring, Flugbahn), im Screenshot nur Ring; Übung je Boss/Phase vorhanden.
- **D Belohnung 4/5:** Nahkampf ×3, Multiplikator-Verlust (−0,4), Ergebnisaufschlüsselung mit Rang, 1 aus 3, Game Over „noch 91 %“ mit Übungs-Sprung. Abzug: „Keine Bombe“ und „Bomben-Bonus“ als zwei ähnliche Zeilen untereinander; D1-Mehrertrag nicht gemessen.
- **E Abwechslung 4/5:** Eigene Gegner und Set-Pieces je Stage, Bosse mit eigenen Ideen (Wände mit Lücke, Ringe, Strahlen, Begleiter); größter Anteil nach Stückzahl S1 ember 29 %, S2 wraith 36 %, S3 mite 32 %, S4 seraph 39 %. Abzug: vor allem S4 prägt ein Typ deutlich.
- **F Visuell 4/5:** Rot/Pink/Violett auch durch Form (Raute, Kreis, Quadrat) unterscheidbar, in Graustufen klar; vier Stages erkennbar, Stil einheitlich, HUD blasst unter Kugeln ab. Abzug: Dialogboxen verdecken Gegner (S2), S4-Fenster in Graustufen unruhig, helle Item-Spur stört die Hierarchie.
- **G Audio –:** nur Mensch; Synth-/Musik-Tests grün, Pegel/Clipping nicht offline gemessen; der Boss-Timeout-Sound kann wegen des Fehlers nicht spielen.
- **H Einstieg 4/5:** Erststart 4 Tasten bis zur Steuerung (Titel, Spiel starten, Schiff, Prolog mit Esc), Ziel ≤ 3; Hinweise, „So wird gespielt“, Menüs klar; Hilfeseite dichte Textseite.
- **I Zugänglichkeit 5/5:** Freie Belegung, 3 Lautstärken, Shake/Blitze abschaltbar, Hintergrund-/Auto-Feuer-Option, Übung, Continue; Deuteranopie/Protanopie: Gefahr lesbar; Gamepad und Speichern der Einstellungen nicht selbst durchgespielt.

**Ungeprüft:** hörbares Audio, Spielgefühl mit Händen, Playtest-Fragen; echtes Gamepad/Touch; echte 60/120/144-Hz-Monitore (nur Headless 165 Hz und hz-Emulation; 120/144 nicht emuliert); Persistenz der Einstellungen, Replays, Tagesritus, Boss-Rush, kompletter menschlicher Lauf samt Dauer; Tastenzahl beim zweiten Start; Boss-Szenen mit automatisch übersprungenen Dialogen gemessen; Long Tasks bei Boss-Auftritten nur über Debug-Sprünge, Szenenwechsel mitten im Lauf fehlt; localStorage nicht betroffen.

**Nächste Schritte nach Wirkung:** 1. Sofort fehlenden LIM-Eintrag und Längentest. 2. Stage 4 in Fehlern und Bomben mindestens auf das Niveau der anderen bringen, ohne Verlängerung, Proben wiederholen. 3. Kaltstart-Long-Tasks auf echter Hardware nachmessen, eigene Startschritte (Shader, SFX) weiter aufteilen. 4. Funk-/Dialogboxen im Kampf kleiner/durchsichtiger, Item-Spuren abdunkeln. 5. Erststart auf 3 Tasten, z. B. Prolog nicht vor den ersten Lauf.

### 2026-11-30 · Commit fd0a9e8

Unabhängiger Subagent, headless Chrome mit GPU bei 165 Hz. `npm run build` grün (134 Tests, 5 übersprungen). G nicht gehört; Verlauf, git log und Playtest-Liste nicht gelesen.

- **A Technik 4/5:** Titel, S1–S3, Endboss und `?stress` (bis 3.310 Bullets) je rund 164,8 FPS, p99 6,2 ms; in den fünf Spielszenen 1-%-Low 161 und kein langsamer Frame. Sim und Render zusammen im Mittel etwa 0,5 ms. JS 272.317 B gzip, Titel nach 1 s sichtbar. Abzug A4: Kaltstart im Produktionsbuild reproduzierbar zwei Long Tasks (245–275 ms und 83–96 ms, auch mit sichtbarem Fenster); warmer Reload headless keine, mit Fenster eine von 110 ms. Erster Tastendruck und Boss-Direktstart sauber.
- **B Steuerung 4/5:** Taste bis Frame im Schnitt 7,4 ms (10,0 ms bei `?hz=60`). Tipp kürzer als ein Tick bewegt das Schiff (1,5 px), kein Nachdriften. Bei 30–165 Hz 119,6–120,1 Ticks/s; ungleiche Abstände bei hz=120/144 vom Frame-Überspringen am 165-Hz-Takt. Abzug B4: Große Punkte-Popups (2350, 70000) über Warntext und Geschehen; rot gestricheltes Warnband ähnelt der Farbe der Gegnerkugeln; beim Boss-Tod stapeln sich Bossname, Phasenname und „MAKELLOS“.
- **C Herausforderung 4/5:** Dodge-Probe 2/2/1/0 Fehler. Getroffene Kugel groß markiert, Game Over mit „Diese Stelle üben“. Abzug C3: Fehler 1,08/0,83/1,13/0,46, Bomben 0,29/0,50/0,71/0,17, Finale in beidem am leichtesten.
- **D Belohnung 4/5:** Laut Code naher Abschuss bis ×2, Nahkampf ×3, Graze erhöht, Treffer halbiert den Multiplikator, Bombe ×0,75. Popups, Ergebnisbonus, Rang, Erfolge, Ausbauwahl funktionieren; Übung, Gelübde, Tagesritus vorhanden. Abzug D2: Multiplikator oft blass, Graze-Leiste winzig und unbeschriftet. Punktevorteil riskanten Spiels nicht durch Vergleichsläufe gemessen.
- **E Abwechslung 4/5:** Jede Stage eigene Gegner und Set-Piece; Ruhe und Warnung vor dem Boss in allen vier Zeitleisten; alle 20 Bossphasen als Einzelbild angesehen. Abzug: senkrechte Kugelwand mit Lücke in mindestens fünf Phasen bei vier Bossen; Schlachtkreuzer, Pontifex und Wächter als graue Blöcke sehr ähnlich; Popcorn-Typen bis 39 % (Seraph) bzw. 36 % (Wraith) der Spawns.
- **F Visuell 4/5:** Gegnerkugeln unterscheiden sich in Farbe und Form, auch in Graustufen klar. Abzug F2: Asteroiden in S3 verschwinden in Graustufen fast; Bosse unter Dauerfeuer oft ausgebleicht. Abzug F3/F5: Hinweise am unteren Rand unter Kugeln schwer lesbar; frühe Abschnitte von S2 und S3 ähnlich violett.
- **G Audio –:** nur Mensch; offline nur der vorhandene Test (SFX ohne Clipping und NaN, jeder Sound mit Stimmenbegrenzung). Gesamtmix und Musikpegel nicht gemessen.
- **H Einstieg 4/5:** Hinweise erklären laut Code alle Mechaniken, Menüs mit Rückweg. Abzug H1: Erststart Enter, Enter, Enter und Esc für den Prolog (≥ 4 statt ≤ 3). Abzug H3: Hauptmenü (9 Einträge) und „So wird gespielt“ sehr dicht.
- **I Zugänglichkeit 5/5:** Tastenbelegung, drei Lautstärken, Shake aus, Blitze reduzieren, Hintergrund dimmen, Übung, Continue; Shake „aus“ blieb nach Reload gespeichert. Deuteranopie/Protanopie: Kugeln durch Form unterscheidbar; rote Rauten werden gelblich und rücken an eigene Schüsse und Gegner.

**Ungeprüft:** hörbarer Klang, Spielgefühl mit Händen, Playtest-Fragen; Gamepad, Touch, Umbelegen im Spiel; echter 60-Hz-Monitor und schwächere Hardware; Long Tasks bei Boss-Auftritt mitten im Lauf nur teilweise; Replay und Geist; Screenshots bei `?t=95` und `?t=125` leer (vermutlich Debug-Sprung hinter das Boss-Ereignis), nicht gewertet.

**Nächste Schritte nach Wirkung:** 1. Schwierigkeit zum Finale anheben, beide Proben wiederholen. 2. Bosse stärker unterscheiden (Silhouetten), Kugelwand teils durch eigene Ideen ersetzen. 3. Überlagerungen entschärfen (große Popups, Banner und Bossnamen, Warnband von Kugeln absetzen). 4. Multiplikator und Graze-Leiste kräftiger. 5. Kaltstart-Long-Task profilen und aufteilen. 6. Prolog nicht vor die erste Steuerung. 7. Asteroiden-Kontrast anheben, Weißblitzen der Bosse dämpfen.

### 2026-11-30 · Commit f20cb96

Gemessen in Chrome (165-Hz-Monitor) am Dev-Server, A4 und A5 im Produktionsbuild.

- **A Technik 4/5:** `?stage=1&t=56`, Stage 2, Stage 3, Endboss Stage 4 und `?stress` (2.799 Bullets): 164,8 FPS, p99 höchstens 6,4 ms, 1-%-Low mindestens 145 FPS, schlimmster Frame 13 ms, Sim plus Render bei Stress ca. 0,52 ms, JS 279 kB gzip, erster Inhalt nach 284 ms. Abzug: Long Tasks von 57 und 54 ms beim Laden (Ziel höchstens 50); beim Auftritt des Stage-1-Endbosses keiner.
- **B Steuerung 4/5:** Rund 120 Ticks/s bei 165 Hz und `?hz=30/60/144`, Eingabelatenz 1,3 ms (Mittel 1,1, n=2), Trümmer, Popup und Treffermarkierung deutlich. Abzug: Funk-/Dialogbox belegt zeitweise rund 20 % der Feldhöhe, Kugeln über dem Text (obenauf).
- **C Fairness 4/5:** Ausweich-Probe schafft alle Stages mit 2/2/1/0 Fehlern; Treffer klar markiert; Game Over bietet „Diese Stelle üben“. Kurvenprobe steigt nicht: Fehler 1,08/0,83/1,13/0,46, Bomben 0,29/0,50/0,71/0,17.
- **D Belohnung 4/5:** Hilfeseite erklärt das Scoring, Ergebnisbildschirm mit Boni und Rang, Upgrades, Continue, Neustart. Graze-Leiste nur ein kleiner unbeschrifteter Strich; Replays nicht ausprobiert.
- **E Abwechslung 4/5:** Je Stage eigene Gegner, Stage-Moment, Musikpause, Boss-Warnung, eigene Boss-Tricks. Einzelne Typen dominant (Seraph 39 % in S4, Wraith 36 % in S2, Ember plus Mite 56 % in S1); die meisten Bossphasen nicht gesehen.
- **F Visuell 4/5:** In Graustufen heben sich Bullets (Kreis, Raute, Quadrat), Schiff und Boss klar ab. Dialogbox und HUD teils im Spielfeld; Stages 1, 3, 4 teilen einen dunkelvioletten Grundton.
- **G Audio –:** nur Mensch; Offline-Pegelprüfung nicht gemacht.
- **H Einstieg 4/5:** Menüs mit Rückweg, Tipps decken die Mechaniken ab (live nur der Hitbox-Tipp). Erststart 4 Tasten statt höchstens 3 (Enter, Enter, Enter, Esc für den Prolog).
- **I Zugänglichkeit 5/5:** Tastenbelegung, Gamepad-Anzeige, drei Lautstärken, Shake- und Blitz-Schalter, Übung, Continue; unter Deuteranopie (S3) und Protanopie (S2) Bullets klar erkennbar, Formen unterscheiden die Typen.

**Ungeprüft:** Audio, Spielgefühl mit Händen, Touch- und Gamepad-Hardware; echte 60/120/144-Hz-Monitore (120 auch nicht per `?hz`); Replays, Englisch, Umbelegen, Speichern der Einstellungen, Pausenmenü; die meisten Bossphasen und Stage-Momente live; Schonzeit und Schüsse von außerhalb. Szenen- und Treffertests mit per JavaScript gesetztem Zustand.

### 2026-12-01 · Commit 58dbf24

- **A (5):** `npm run build` grün. Headless-Chrome lief mit 164,8 Hz (nicht 60 Hz). `?stress`: Ø 164,8 fps, p99 6,2 ms, 1 %-Low 161 fps, max 6,3 ms, Step 0,03 ms + Render 0,63 ms (rund 11 % des Frames), maxB 1695, 0 Frames über 50 ms. Stage 1 `t=56` und Stage 4 Boss: p99 6,2 ms, max 8,2 ms, Render ≤ 1 ms. JS gesamt 280.549 B gzip (≤ 300 kB), Titel nach ≤ 2,5 s sichtbar (Screenshot-Zeitraster, keine genaue Messung). Abzug: keine Long-Task-Messung im Prod-Build, `?stress` unter 2000 Bullets. Ich vergebe trotzdem 5, die Messwerte haben große Reserve.
- **B (4):** Ticks/s 120,0 normal und 119,8 mit `?hz=60`. Juice im Bild: Graze-Text, Kette, Popups, Treffer-Splash. Das F3-Eingabelatenz-Overlay habe ich nicht gemessen. Hitstop und Shake sind per Screenshot nicht prüfbar.
- **C (4):** Dodge-Bot: Stage 1 bis 4 geschafft mit 0/1/0/0 Fehlern (Bomben 1/0/0/0). Kurve (24 Seeds): Fehler 0,38 / 0,29 / 0,25 / 0,75, Bomben 0,75 / 0,46 / 0,17 / 0,79, Bosszeit 47 / 71 / 84 / 98 s. Die Kurve ist nicht monoton (Stage 3 am leichtesten, Stage 4 springt), sonst moderat. C2 (Todesursache markiert) und C4 (Übungsmodus) per Code und Doku, nicht im Spiel gesehen.
- **D (4):** Graze-Anzeige, Multiplikator x1,0 bis x1,9, Kette und Rekordanzeige sichtbar. Erfolge, Replays und Sofort-Neustart sind laut Doku vorhanden, nur teilweise geprüft.
- **E (4):** Die 4 Stages sind per Screenshot klar unterscheidbar: Fabrik, grüne Flotte, Asteroiden-Festung, Kathedrale. Stage 4 zeigt Boss-Intro mit Funkzeile. Die Phasen der Bosse habe ich nicht durchgespielt.
- **F (4):** Rosa/rote Bullets mit hellem Kern heben sich überall ab. Im Graustufentest (Stage 2) heben sich Schiff und Gegner klar vom dunklen Hintergrund ab, Bullets bleiben als helle Punkte lesbar. Im `?stress`-Bild füllen die Bullets fast den ganzen Schirm, die Hitbox ist dort kaum noch zu finden (B4/F3-Abzug). Der HUD überdeckt keine Gegner.
- **G (–):** nur Mensch.
- **H (3):** Titel, dann Enter, dann Enter, dann Enter ergibt ≤ 3 Tastendrücke bis zur Steuerung, sofern das Auswahlmenü nicht übersprungen wird. Gesehen wurde nur die Hinweiszeile „Auto-Feuer · Shift L halten: Fokus“. Bombe, Death-Bomb und Multiplikator als Ingame-Hinweise habe ich nicht verifiziert. Menütexte sind lesbar (Pixelschrift, DE).
- **I (4):** Settings enthalten Master/Musik/SFX/Schuss-Lautstärke, Shake an/aus, Blitze reduzieren, Hintergrund dimmen und Tastenbelegung (`save.ts`). Das Gamepad ist laut Doku vorhanden, nicht geprüft. Der Deuteranopie-Screenshot (Stage 1) zeigte keine Gegner-Bullets im Bild, daher ist I2 nicht belegt. Continue und Übungsmodus sind laut Doku vorhanden.

**Ungeprüft:** Audio (G), echtes Spielgefühl, Eingabelatenz im F3-Overlay, Long Tasks im Prod-Build (`vite preview`), 60-Hz-Monitor (Headless lief mit 165 Hz), Gamepad, C2/C4/D4 im Spiel, Boss-Phasen, Deuteranopie/Protanopie mit sichtbaren Bullets, Ingame-Hinweise zu Bombe, Death-Bomb und Multiplikator.

### 2026-12-02 · Commit 2928cdc

Hinweis des Bewerters: Er hat die Verlaufstabelle versehentlich mitgelesen. Die Noten stammen aus seinen Messungen und Screenshots.

- **A (5,0):** Dev-Build, headless Chrome mit etwa 165 Hz (rAF-Zeiten quantisiert). Stage 1/2/3, Boss Stage 3, Boss Stage 4 und `?stress`: je 164,8 FPS, p99 6,2 ms, 1 %-Low 161 FPS, schlimmster Frame 6,2 ms, kein Frame über 50 ms. `?stress` Level 16: 8.165 Bullets, Sim max 0,3 ms und Render max 0,8 ms, zusammen etwa 18 % des Frames (Ziel ≤ 25 %). Build grün (137 bestanden, 5 übersprungen), JS 281.904 Byte gzip. Long Tasks im Prod-Build nur beim Kaltstart (270–283 ms bei etwa 120 ms, 87–91 ms bei etwa 450 ms), danach keine mehr. Der Kaltstart-Hänger bleibt ein kleiner Mangel.
- **B (4,3):** `?hz=60` hält einen 6,07-ms-Rhythmus, Sim 0,1–0,5 ms. Im Bild zu sehen: Treffer-Popups, Explosionen und Schüsse. Hitstop und Shake nicht im Detail geprüft. Die eigenen Schüsse dominieren das Bild, Gegner-Bullets in Stage 1 und 2 sind klein. Eingabelatenz im F3 nicht gemessen.
- **C (4,3):** Ausweich-Bot Stage 1–4: 0/0/1/0 Fehler. Kurve (24 Seeds, Fehler/Bomben): S1 0,38/0,75, S2 0,29/0,58, S3 0,38/0,29, S4 0,75/0,79. Boss-Dauer 47/72/85/98 s. C3 bleibt schwach, weil die Kurve nicht monoton steigt. C2 und C4 nicht geprüft.
- **D (–):** Nur Bot-Werte (Grazes 22/40/44/65, Rang A/S/A/S).
- **E (–):** Die Gegnerpalette unterscheidet sich je Stage. Spannungsbogen und Bosse nicht durchgespielt.
- **F (4,0):** Die Stage ist an einem Screenshot erkennbar. Der Boss in Stage 4 ist im Bullet-Gewirr lesbar, Stress-Spirale lesbar. In Graustufen (Stage 2) sind das eigene Schiff und kleine Gegner-Bullets schwach. Protanopie und Deuteranopie unterscheidbar, aber nur ein Screenshot je Modus. Das HUD-Label ist halbtransparent und verdeckt nichts.
- **G (–):** nur Mensch.
- **H (–):** "So wird gespielt" und Start-Hinweise vorhanden. Die Wirkung auf Neulinge nicht bewertet.
- **I (4,0):** Einstellungen und Steuerung im Titel. Remapping, Lautstärken und Shake nicht einzeln geprüft. Gamepad und Touch nicht geprüft.

**Ungeprüft:** Audio, Pegel, Spielgefühl, Eingabelatenz F3, Hitstop/Shake, Death-Bomb, echte 60/120/144-Hz-Monitore, Stage- und Boss-Frames im Prod-Build, D/E/H-Details.
