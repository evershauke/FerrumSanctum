# CLAUDE.md – Bullet Hell Shooter (Arbeitstitel)

Horizontal scrollender Bullet-Hell-Shooter im Pixel-Retro-Look für den Desktop-Browser.
Eigenes Grimdark-Gothic-Sci-Fi-Setting (Kathedralen-Schiffe, Totenschädel, Rost, Bronze, Pergament).
Oberstes Ziel: **butterweich und sofort spaßig.** Gamefeel geht vor Feature-Menge.

Das vollständige Design-Dokument liegt in `docs/design.md`, Architektur und Gameplay Loop in `docs/architecture.md` (verbindlich für die Umsetzung). Diese Datei ist die Kurzfassung.

## Harte Regeln

- **Keine Warhammer-/Games-Workshop-IP**: keine Namen, Fraktionen, Logos, Aquila, Space Marines oder eindeutig erkennbare Designs. Nur der Stil ist erlaubt, Name und Lore sind eigen.
- **Kein Phaser, keine Physik-Engine.** Eigenes schlankes Bullet- und Kollisionssystem.
- **Keine Allokationen im Game Loop** (kein `new`, keine Array-/Objekt-Literale, keine Closures pro Frame). Alles läuft über Pools.
- Assets nur mit dokumentierter Lizenz (CC0 bevorzugt) → Eintrag in `CREDITS.md`.
- Kleine, lauffähige Schritte. Nach jedem Schritt muss `npm run dev` ein spielbares Ergebnis zeigen.

## Stack

- TypeScript 6.0 (strict; nicht 7, typescript-eslint braucht die JS-API), Vite, PixiJS v8 (WebGL)
- Dev: Vitest (Tests für `sim/`, z. B. Determinismus), ESLint (erzwingt: `sim/` ohne Pixi/DOM/`Math.random`)
- `npm run build` = Typecheck + Lint + Tests + Vite-Build; muss vor jedem Merge grün sein
- Deployment: GitHub Pages per GitHub Action, Vite `base` auf den Repo-Namen setzen
- Persistenz: `localStorage` (Highscores, Einstellungen, Tastenbelegung)
- Keine weiteren Laufzeit-Abhängigkeiten ohne Rückfrage

## Technik-Eckdaten

- **Interne Auflösung 384×216**, ganzzahlig skaliert (5× auf 1080p, 10× auf 4K), `image-rendering: pixelated`, Letterboxing bei krummen Fenstergrößen.
- **Fixed Timestep 120 Hz** für die Logik, Rendern mit Interpolation zwischen den letzten zwei Zuständen. Gleiches Tempo auf 60/120/144-Hz-Monitoren.
- **Object Pools** für Bullets, Gegner, Partikel, Pickups. Struct-of-Arrays (Typed Arrays) für Bullets ist erwünscht.
- **Ein Texture-Atlas** für alle Sprites, wenige Draw Calls.
- **Kreis-Kollision**, bei Bedarf ein Spatial Grid.
- **Performance-Ziel:** 2.000+ gleichzeitige Gegner-Bullets ohne Framedrops. Es gibt eine Debug-Anzeige (F3) mit FPS, Frame-Zeit, Bullet-Anzahl und Pool-Auslastung.
- Audio über die Web Audio API, Start erst nach Nutzeraktion („Press Start“-Screen).

## Architektur-Kernregeln (Details: `docs/architecture.md`)

- **`src/sim/` importiert nie PixiJS, DOM oder Audio.** Die Simulation meldet Events über einen Ringpuffer, Renderer/Audio/Effekte reagieren darauf.
- **Deterministisch:** Logik in ganzen Ticks, kein `Math.random()` in `sim/`, nur der seeded RNG aus `core/rng.ts`.
- Bullets/Items/Partikel: dichte SoA-Stores mit Swap-Remove. Gegner: vorab allokierter Objekt-Pool.
- Hitstop über `world.freezeTicks`, Auto-Pause bei Tab-Wechsel/Blur, Input-Flanken werden bis zum nächsten Tick gehalten.
- Rendern in voller Auflösung mit ganzzahlig skaliertem Welt-Container und `nearest`-Texturen, Positionen nicht runden (Subpixel-Bewegung).
- Tuning-Werte nur in `src/sim/tuning.ts`. Daten (Gegner, Bosse, Stages) nur in `src/data/`.

```
src/
  main.ts   core/ (loop, input, rng, events)   sim/ (world, tuning, player, bullets, enemies,
  boss, emitters, paths, collision, scoring, stage-runner)   patterns/   data/   render/   audio/   ui/
public/assets/   docs/design.md   docs/architecture.md
```

## Gameplay-Entscheidungen

- **Steuerung:** Pfeiltasten/WASD bewegen, **Auto-Feuer** (Standard AN, Einstellung; Leertaste halten = Feuerpause, bei AUS = Dauerfeuer, frei belegbar), **Shift = Fokus** (⅔ Tempo, Hitbox sichtbar, konzentrierter stärkerer Schuss), Bombe, Esc = Pause. Gamepad optional. **Touch** (`ui/touch.ts`): ein Finger steuert relativ und feuert, Knöpfe Fokus/Bombe/Pause, in Menüs Tippen = OK und Wischen = Richtung; Vollbild + Querformat-Hinweis.
- **Schiffsklassen** (`data/ships.ts`, Auswahl vor dem Lauf): Pilger (1 schneller Strahl, wendig, 3 Bomben), Zelot (3er-Fächer, Referenz fürs Balancing), Bastion (schwere Geschosse, langsam, +1 Panzerung). Upgrades gleich für alle, eine gemeinsame Highscore-Liste mit Klassenkürzel.
- **Bewegung:** gleiches Tempo auf allen Achsen, Diagonale normalisiert, **keine Trägheit**. Weichheit nur über Optik (Trails, Neigungs-Frames). Weicher Übergang beim Fokus-Tempo.
- **Hitbox:** winziger, mittiger, leuchtender Punkt, der nicht wie ein Bullet aussieht.
- **Leben:** 3 Leben, Extra-Leben an Punkteschwellen. Jedes Leben hat **Panzerung** (`ARMOR_START` = 2, +1 je Schild-Upgrade): die ersten Treffer kosten nur ein Panzer-Pip, erst der Treffer ohne Panzerung kostet das Leben. Grüne Reparatur-Kreuze (große Gegner, Boss-Phasenwechsel) geben ein Pip zurück. Beim Tod geht **nur ein Leben** verloren, keine Upgrades. Jeder Treffer zählt als Fehler und senkt den Multiplikator.
- **Nach Tod/Treffer:** treffende Kugel kurz markieren, alle Gegner-Bullets löschen, ca. 2 s Unverwundbarkeit mit Blinken (nach Panzer-Treffer halb so lang).
- **Bombe („Purgatio“):** 2 Ladungen pro Leben, löscht alle Gegner-Bullets, Flächenschaden, kurze Unverwundbarkeit. **Death-Bomb-Puffer:** Bombe innerhalb weniger Frames nach dem Treffer hebt den Tod auf.
- **Eigene Schüsse:** Startschuss eher schmal (Breite kommt über Upgrades), schnell, dick, dicht, etwas chaotisch, große Hitbox, Einschlag-Splash.

## Fairness & Lesbarkeit

- Gegner-Bullets werden **immer über allem** gezeichnet, auch über Explosionen.
- Bullets: heller Kern, dunkler Rand, **Rot/Pink/Violett**. Kein Gelb/Orange (kollidiert mit Explosionen und Items und der rostigen Welt).
- Jedes Pattern hat eine passierbare Lücke. Gleichzeitige Patterns unterscheiden sich in Farbe oder Form.
- Gegner schießen nie von außerhalb des Bildschirms und haben beim Erscheinen eine kurze Schonzeit.
- Horizontal = wenig vertikaler Platz: Wände mit Lücken, Wellen, gezielte Salven und Fächer statt vollflächiger Kreisspiralen.

## Gamefeel (Pflicht in Phase 1)

- Gegner blitzen und wackeln bei Treffern. Unverwundbare Gegner reagieren sichtbar nicht.
- Explosionen deutlich größer als der Gegner, mit Trümmern. Boss-Tod als Spektakel mit grellem Blitz.
- Kurzer Hitstop bei großen Abschüssen. Screen Shake **sparsam**.
- Kräftige Schuss- und Explosions-Sounds. Eigener Tod mit eindeutigem, unangenehmem Sound.
- Große, aufblinkende Punktzahlen bei Abschüssen.

## Scoring

- **Grazing:** Bullet streift knapp an der Hitbox vorbei → Punkte und Multiplikator steigt.
- **Kill-Kette:** Abschüsse kurz hintereinander erhöhen den Multiplikator, ein Treffer senkt ihn.
- **Boss-Tod:** alle Gegner-Bullets werden zu Punkte-Items.

## Stages & Bosse (Gesamtspiel)

4 Stages à 3–4 Minuten, jeweils Mid-Boss und End-Boss mit 2–4 Phasen und Lebensbalken je Phase.
Nach Stage 1–3 wählt der Spieler 1 aus 3 Upgrades. Jede Wahl hebt das Schiff eine sichtbare Ausbaustufe an (4 Stufen bis zur Kathedralen-Fregatte). Upgrades steigern vor allem Breite, Tempo, Farbe und Sound, Schaden nur leicht (~×1.1 pro Stufe).

| Stage | Setting | Mid-Boss | End-Boss |
|---|---|---|---|
| 1 | Orbit um eine brennende Fabrikwelt | Bewaffneter Frachter | Große Geschützplattform |
| 2 | Trümmerfeld einer gefallenen Flotte | Gerüstete Gegner-Fregatte | Wiedererwachendes Schlachtkreuzer-Wrack |
| 3 | Asteroiden-Festung | Mobiler Belagerungspanzer | Festungskern mit rotierenden Geschützringen |
| 4 | Im/am Kathedralen-Schiff (ganze Stage als ein Bosskampf) | Mehrteiliger Wächter | Mehrphasiger Endgegner |

**Stage-Design:** Gegner mit Rollen (Druck, Raum blockieren, Herausforderung). Viele Popcorn-Gegner mit einem Treffer. Wellen erzwingen Zickzack-Bewegung über den ganzen Bildschirm. Schnelle Kills = leererer Bildschirm, zu langsame Gegner fliegen davon. Intensität wechselt, Ruhe vor dem Boss, Boss-Warnung mit Sound.

**Stages sind Daten:** Eine Stage ist eine Zeitleiste („bei t=12 s: 5× Gegnertyp X von rechts, Pfad Y, Pattern Z“). Neue Stages dürfen keinen Engine-Code erfordern.

## Look

- Feste Palette mit 16–32 Farben für alles. Grundtöne: Rostrot, Bronze, Knochenweiß, dunkles Grün, Schwarz-Violett. Dunkle, kontrastarme Hintergründe.
- Bullets, Glow, Explosionen und Partikel werden im Code erzeugt.
- Schiffe/Gegner: zunächst Platzhalter (Formen in Palette), später CC0-Assets angepasst oder KI-generiert und nachgepixelt.
- Parallax mit 2–3 Ebenen pro Stage.

## Stand

Phase 1 und Phase 2 sind umgesetzt (alle 4 Stages, Upgrades, Menüs, Highscores, prozedurale Grafik/Audio). Dazu: Hintergrund-Set-Pieces, Replays des besten Laufs (Eingaben pro Tick, `sim/replay.ts`), Titel-Demo (Replay oder Autopilot `sim/bot.ts`), Stage-Rang S–D, 2. Durchlauf nach sauberem Sieg (schnellere Kugeln, Rache-Schüsse), Option „Hintergrund gedimmt“. Handgepixelte Sprites (Pixel-Maps in `render/sprites.ts`, Panzerplatten für große Rümpfe), je Stage eigene Zusatzgegner (Glutdrohne/Schmelzer, Treibwrack/Enterkapsel, Felsbrocken/Mörser, Glocke/Büßerschädel), Zerfall beim Tod (`EnemyDef.split`), Set-Piece-Abschnitte und weitere Hintergrund-Kulissen, 22 Erfolge (`ui/achievements.ts`) und Seite „Rekorde“ (Highscores, Bestwerte je Stage, Statistik, Erfolge). Die früher offenen Fragen sind entschieden (siehe unten), finale Grafik ist prozeduraler Platzhalter. Einstieg: Menüseite „So wird gespielt“ und einmalige Hinweiszeilen in Stage 1 (erste 5 Läufe, `ui/hud.ts`). Bosse rauchen und funken mit jeder verlorenen Phase, kleine Idle-Animationen (Flügelschlag, drehender Kern, Glutpuls), große Abschüsse mit Stage-eigenem Klang/Effekt, 4 sichtbar verschiedene Ausbaustufen je Klasse, Ergebnisbildschirm zeigt Stage-Rekord, Sieg/Game Over den Klassen-Rekord. Bossphasen ohne Fehler geben den Bonus „MAKELLOS“, Multiplikator-Stufen sind hörbar, Pattern „spokes“ (rotierende Kugelarme). Debug-Sprung: `?stage=N&boss=K&phase=P&cls=C` (K 1 = Mid-, 2 = End-Boss) oder `?stage=N&t=SEK`. Soundtrack: eigene Chiptune-Kompositionen in `audio/music.ts` (Puls/Orgel/Säge-Leads, Echo und synthetischer Hall, Riser/Crash), je Stage ein Atmosphäre-Track, ein gemeinsamer Mid-Boss-Track und vier Boss-Tracks mit zweiter Stimme und Portamento. Story laut `docs/story.md` (Synode, Vigil, Calyx). Zweisprachig DE/EN: alle Texte als Schlüssel in `src/i18n/de.ts`/`en.ts` (`t`/`tk`/`tf`), Test auf gleiche Schlüssel, Sprachwahl in den Einstellungen. Dialogsystem nur Text (`ui/dialogue.ts`, Daten in `src/data/dialogue/<sprache>/<klasse>.ts`, Slots `s<N>.start|<say>|mid.pre|end.post`): Funksprüche laufen nebenher, Boss-Dialoge halten die Sim an (Feuer = weiter, Bombe = überspringen, nichts davon landet in Sim oder Replay), Einstellung an/nur Bosse/aus, nur im 1. Durchlauf. Optionale Vertonung je Zeile (`Line.audio` → `public/assets/voice/<sprache>/<datei>`, Funk-/Bitcrusher-Filter, Chor aus verstimmten Kopien; fehlt die Datei, läuft nur Text). Ende nach Stage 4 (1. Durchlauf, kein Übungslauf): Weißblende, Stille, Abspann, neuer Büßer in Stage 1; haben alle drei Klassen gewonnen (`bests.clsWon`), folgt die Chor-Szene (`end.choir`). Debug: `?stage=4&ending&cls=C`. Touch: Menüeinträge antippen wählt (zweites Tippen bestätigt). Funksprüche werden durchsichtig, Boss-Dialoge weichen nach oben aus, wenn das Schiff unten steht. Bot schaut 0,6 s voraus (erreicht Wandlücken). Übung: Bossphase wählbar. Hinweiszeilen warten, solange ein Dialog läuft. Tests für gleiches Tempo bei 60–165 Hz und Eingabeflanken (`core/loop.test.ts`, `core/input.test.ts`). Replay-Format v:13. Items bremsen quer zur Flugrichtung (`ITEM_SIDE_DAMP`), damit sie das Schiff nicht umkreisen. Dialoge je Klasse in jeder Stage: Start, 2 Funksprüche, vor und nach beiden Bossen (Platzhalter); je Slot erst `common`, dann Klasse. Messhilfen: `?hz=60` (emuliert langsamere Monitore), F3 zeigt die Eingabelatenz. Spielerschiffe heller (Graustufen-Kontrast). SFX-Puffer entstehen nicht mehr synchron beim ersten Tastendruck (kein Long Task bei frühem Start). Eigene Schüsse halb durchsichtig ohne additives Leuchten, kleine rote Rauten 1 px größer gezeichnet (Gefahr zuerst, Farbfehlsicht), Tastennamen übersetzt. Boss-Lanzen in späten Bossphasen (`sim/beams.ts`, Pattern „beam“: Warnlinie, dann tödlicher Strahl; der Boss hält dabei still). Boss-Ringe starten außerhalb des Rumpfs (`EmitterDef.start`), Boss-HUD einzeilig, Namen blenden aus. Das ganze HUD liegt unter den Gegner-Kugeln (`Renderer.hud`, gegen den Screen Shake verschoben). Erfolge auf zwei Unterseiten (Hoch/Runter). Kettenzwillinge in Stage 1 (`EnemyDef.tether`: nach Warnlinie tödliche Kette zwischen einem Paar) und Reliquienschreine in Stage 2 (`EnemyDef.shutter`: nur geöffnet verwundbar). Treibminen in Stage 2 (`EnemyDef.deathShot`: Ring beim Abschuss) und Rammengel in Stage 4 (Pfad „ram“: glühen, dann Sturzflug auf die gemerkte Schiffsposition). Eigene Treffer: 0,15 s Hitstop (`HITSTOP_HIT`), die treffende Kugel bleibt kurz groß mit Ring sichtbar, eine Bombe während des Stopps wird gemerkt. Kreisende Geschützkapseln am Boss (`EmitterDef.orbit`, Treffer bei Berührung): Festungskern P1 und P4 (Windrad); Pontifex P3 hat ein drehendes Lichtkreuz aus vier Lanzen. Was nur ein Mensch prüfen kann, steht in `docs/playtest-todo.md`.

## Bewertung des Stands

Jede Bewertung des aktuellen Stands läuft nach den festen Kriterien in `docs/review-criteria.md` (Schema 2: Technik, Steuerung, Herausforderung, Belohnung, Abwechslung, Visuell, Audio, Einstieg, Zugänglichkeit; je 1–5 Punkte, Messverfahren dort; Playtest-Fragen benotet nur der Mensch). Ergebnis als neue Zeile im Verlauf eintragen. **Die Bewertung macht immer ein Subagent** (nicht der Agent, der den Code gebaut hat). Er bekommt nur die Kriterien und das Messverfahren, keine Selbsteinschätzung, und sein Ergebnis wird unverändert übernommen.

## Ursprünglicher Auftrag: Phase 1 – Grundversion

Ziel: **Stage 1 komplett spielbar und so spaßig, dass man sie mehrmals hintereinander spielen will.**

1. Setup: Vite + TS + PixiJS, Skalierung 384×216, GitHub-Pages-Action, Debug-Overlay (F3)
2. Game Loop: Fixed Timestep 120 Hz + Interpolation, Input-Latching, Pause/Auto-Pause
3. Bullet-Stores + Renderer + Stresstest-Szene mit 2.000+ Bullets (muss flüssig laufen, bevor es weitergeht)
4. Spieler: Bewegung, Fokus, Normal-/Fokusschuss, Hitbox, Graze, Leben, Bombe inkl. Death-Bomb-Puffer
5. Emitter + Pattern-Bibliothek: Salve, Fächer, Welle, Wand mit Lücke, Strom, Ring (sparsam); Testszene zum Durchschalten
6. Gegner: 3–4 Typen (Popcorn, Schütze, Tank), Pfade, Schonzeit, Telegraphing, Treffer-Feedback, Bullet-Cancel bei Tod
7. Stage-Runner + Debug-Sprünge (`?t=`) + Stage 1 mit Mid-Boss und End-Boss (Phasen, Timer, Lebensbalken, Warnung)
8. Gamefeel und Scoring komplett (Multiplikator-Regeln siehe `docs/architecture.md` 1.2), Event-getriebenes Audio mit Stimmenbegrenzung
9. Platzhaltergrafik in der Palette, Musik-Platzhalter, Press-Start-Screen, HUD, Ergebnisbildschirm, Sofort-Neustart (R)

Phase 2 (umgesetzt): Upgrade-Auswahl und Ausbaustufen, Stages 2–4, finale Grafik, Soundtrack, Menüs, Highscores, Balancing.

## Entschiedene Fragen (vom Nutzer bestätigt, 2026-11-28)

- Alle Leben weg: Continue an Ort und Stelle (Punkte auf 0, Lauf nicht highscorefähig) oder Neustart.
- Ein Schwierigkeitsgrad.
- Keine eigene Signatur-Mechanik.
- Name: „Ferrum Sanctum“.
