# Stand der Umsetzung

Was gebaut ist, eine Zeile je Punkt. Gezielt durchsuchen statt ganz lesen.

- Phase 1 und Phase 2 sind umgesetzt (alle 4 Stages, Upgrades, Menüs, Highscores, prozedurale Grafik/Audio).
- Dazu: Hintergrund-Set-Pieces, Replays des besten Laufs (Eingaben pro Tick, `sim/replay.ts`), Titel-Demo (Replay oder Autopilot `sim/bot.ts`), Stage-Rang S–D, 2.
- Durchlauf nach sauberem Sieg (schnellere Kugeln, Rache-Schüsse), Option „Hintergrund gedimmt“.
- Handgepixelte Sprites (Pixel-Maps in `render/sprites.ts`, Panzerplatten für große Rümpfe), je Stage eigene Zusatzgegner (Glutdrohne/Schmelzer, Treibwrack/Enterkapsel, Felsbrocken/Mörser, Glocke/Büßerschädel), Zerfall beim Tod (`EnemyDef.split`), Set-Piece-Abschnitte und weitere Hintergrund-Kulissen, 22 Erfolge (`ui/achievements.ts`) und Seite „Rekorde“ (Highscores, Bestwerte je Stage, Statistik, Erfolge).
- Die früher offenen Fragen sind entschieden (siehe unten), finale Grafik ist prozeduraler Platzhalter.
- Einstieg: Menüseite „So wird gespielt“ und einmalige Hinweiszeilen in Stage 1 (erste 5 Läufe, `ui/hud.ts`).
- Bosse rauchen und funken mit jeder verlorenen Phase, kleine Idle-Animationen (Flügelschlag, drehender Kern, Glutpuls), große Abschüsse mit Stage-eigenem Klang/Effekt, 4 sichtbar verschiedene Ausbaustufen je Klasse, Ergebnisbildschirm zeigt Stage-Rekord, Sieg/Game Over den Klassen-Rekord.
- Bossphasen ohne Fehler geben den Bonus „MAKELLOS“, Multiplikator-Stufen sind hörbar, Pattern „spokes“ (rotierende Kugelarme).
- Debug-Sprung: `?stage=N&boss=K&phase=P&cls=C` (K 1 = Mid-, 2 = End-Boss) oder `?stage=N&t=SEK`.
- Soundtrack: eigene Chiptune-Kompositionen in `audio/music.ts` (Puls/Orgel/Säge-Leads, Echo und synthetischer Hall, Riser/Crash), je Stage ein Atmosphäre-Track, ein gemeinsamer Mid-Boss-Track und vier Boss-Tracks mit zweiter Stimme und Portamento.
- Story laut `docs/story.md` (Synode, Vigil, Calyx).
- Zweisprachig DE/EN: alle Texte als Schlüssel in `src/i18n/de.ts`/`en.ts` (`t`/`tk`/`tf`), Test auf gleiche Schlüssel, Sprachwahl in den Einstellungen.
- Dialogsystem nur Text (`ui/dialogue.ts`, Daten in `src/data/dialogue/<sprache>/<klasse>.ts`, Slots `s<N>.start|<say>|mid.pre|end.post`): Funksprüche laufen nebenher, Boss-Dialoge halten die Sim an (Feuer = weiter, Bombe = überspringen, nichts davon landet in Sim oder Replay), Einstellung an/nur Bosse/aus, nur im 1.
- Durchlauf.
- Optionale Vertonung je Zeile (`Line.audio` → `public/assets/voice/<sprache>/<datei>`, Funk-/Bitcrusher-Filter, Chor aus verstimmten Kopien; fehlt die Datei, läuft nur Text).
- Ende nach Stage 4 (1.
- Durchlauf, kein Übungslauf): Weißblende, Stille, Abspann, neuer Büßer in Stage 1; haben alle drei Klassen gewonnen (`bests.clsWon`), folgt die Chor-Szene (`end.choir`).
- Debug: `?stage=4&ending&cls=C`.
- Touch: Menüeinträge antippen wählt (zweites Tippen bestätigt).
- Funksprüche werden durchsichtig, Boss-Dialoge weichen nach oben aus, wenn das Schiff unten steht.
- Bot schaut 0,6 s voraus (erreicht Wandlücken).
- Übung: Bossphase wählbar.
- Hinweiszeilen warten, solange ein Dialog läuft.
- Tests für gleiches Tempo bei 60–165 Hz und Eingabeflanken (`core/loop.test.ts`, `core/input.test.ts`).
- Der Vorgänger (E1, `sim/heir.ts`, `ui/heir.ts`): Nach einem Kampagnensieg werden Klasse, Ausbaustufe und der Weg im Pontifex-Kampf gespeichert (15 Hz, höchstens 2 min). In späteren Läufen (Kampagne und Übung, nicht Boss-Rush und Tagesritus) steht der geschlagene Pontifex als dieses Schiff wieder auf: eigene Muster, gespiegelter Weg. Ohne gespeicherten Sieg bleibt das Finale unverändert. Der Weg ist Teil des Replays. Debug: `?stage=4&boss=2&phase=5&heir&cls=C`.
- Replay-Format v:18.
- Items bremsen quer zur Flugrichtung (`ITEM_SIDE_DAMP`), damit sie das Schiff nicht umkreisen.
- Dialoge je Klasse in jeder Stage: Start, 2 Funksprüche, vor und nach beiden Bossen (Platzhalter); je Slot erst `common`, dann Klasse.
- Messhilfen: `?hz=60` (emuliert langsamere Monitore), F3 zeigt die Eingabelatenz.
- Spielerschiffe heller (Graustufen-Kontrast).
- SFX-Puffer entstehen nicht mehr synchron beim ersten Tastendruck (kein Long Task bei frühem Start).
- Eigene Schüsse halb durchsichtig ohne additives Leuchten, kleine rote Rauten größer mit breitem hellem Kern gezeichnet (Gefahr zuerst, Farbfehlsicht), Tastennamen übersetzt.
- Boss-Lanzen in späten Bossphasen (`sim/beams.ts`, Pattern „beam“: Warnlinie, dann tödlicher Strahl; der Boss hält dabei still).
- Boss-Ringe starten außerhalb des Rumpfs (`EmitterDef.start`), Boss-HUD einzeilig, Namen blenden aus.
- Das ganze HUD liegt unter den Gegner-Kugeln (`Renderer.hud`, gegen den Screen Shake verschoben).
- Erfolge auf zwei Unterseiten (Hoch/Runter).
- Kettenzwillinge in Stage 1 (`EnemyDef.tether`: nach Warnlinie tödliche Kette zwischen einem Paar) und Reliquienschreine in Stage 2 (`EnemyDef.shutter`: nur geöffnet verwundbar).
- Treibminen in Stage 2 (`EnemyDef.deathShot`: Ring beim Abschuss) und Rammengel in Stage 4 (Pfad „ram“: glühen, dann Sturzflug auf die gemerkte Schiffsposition).
- Eigene Treffer: 0,15 s Hitstop (`HITSTOP_HIT`), die treffende Kugel bleibt kurz groß mit Ring sichtbar, eine Bombe während des Stopps wird gemerkt.
- Kreisende Geschützkapseln am Boss (`EmitterDef.orbit`, Treffer bei Berührung): Festungskern P1 und P4 (Windrad); Pontifex P3 hat ein drehendes Lichtkreuz aus vier Lanzen.
- Was nur ein Mensch prüfen kann, steht in `docs/playtest-todo.md`.
- Abgeräumte Kugeln (großer Abschuss, gebrochene Bossphase, Boss-Tod) strömen nacheinander als Items zum Schiff (`ITEM_STAGGER_*`), mit Schweif und steigender Tonfolge.
- Graze-Leiste (unten links): nach `GRAZE_CHARGE_FULL` Grazes verwandelt der Sühnepuls alle Kugeln im Umkreis `PULSE_R` in Items.
- Nahkampf-Abschuss (Abstand zum Rumpf bis `POINT_BLANK_GAP`): Punkte ×3 mit Zuruf.
- Gelübde (Schiffswahl, Pfeil runter; nicht im Boss-Rush; `&vows=1..7` im Debug-Link): ohne Bombe, ohne Panzer, nur Fokus; Punktefaktor (`VOW_BONUS`), Siegel im HUD und in der Bestenliste, Teil des Replays (`World.setVows`).
- Stage-Momente (`data/moments.ts`, Ereignis `{ t, moment }`, `sim/moments.ts`, `render/moments.ts`): tödliche Rechtecke mit Zeitleiste und Warnmarke; die Stage-Uhr wartet, der Multiplikator verfällt dabei nicht, nichts davon im Boss-Rush. S1 kippende Gießerei (t=73,5), S2 Breitseite in sechs Bahnen (t=72,5), S3 enger Festungsschlund (t=73), S4 Blick der Vigil auf 3×2 Felder (t=137,5). `sim/moments.test.ts` beweist je Moment, dass von jeder Startposition ein Weg bleibt (mit 90 px/s).
- Bosssprache je Stage (`EmitterDef.trick`, `sim/tricks.ts`, nur Bosse, ergänzt dort die Wände mit Lücke): S1 Schlackegranaten platzen in drei, S2 Wrackteile bremsen, hängen, werden rot und fliegen aufs Schiff, S3 Querschläger (einmal an Ober-/Unterkante, gezielt wird aufs Spiegelbild des Schiffs), S4 schwingende Bahnen (Weihrauch).
- Boss-Rush „Prüfung der Wächter“ (Hauptmenü, `data/rush.ts`, `World.stages`): alle 8 Bosse in Folge, Weihe nach je zwei, kein Continue, keine Dialoge; eigene Bestwerte je Klasse (`fs1.rush`), zählt nicht für Highscores, Statistik, Erfolge, Replay oder Ende.
- Wracks früherer Läufe (`ui/wrecks.ts`, `render/wrecks.ts`): Jeder Lebensverlust in einem normalen Lauf (nicht Übung, Rush, Demo) wird gemerkt (`fs1.wrecks`, höchstens 3 je Stage, Tode näher als 8 s zusammengefasst). In späteren Läufen und in der Übung treibt das zerbrochene Schiff (Klasse, Ausbaustufe) zu dieser Zeit hinter den Gegnern vorbei, auf Höhe des eigenen Schiffs steigt ein blasses Echo auf; ab Stage 2 nennt der Chor die Klasse (`ui/choir.ts`, je Lauf einmal pro Klasse). Reine Darstellung ohne Einfluss auf Sim und Replays; Debug: `?stage=N&t=SEK&wreck=SEK`.
- Der Chor reagiert auf die Spielweise (`ui/choir.ts`, Zeilen `choir.*` in `data/dialogue/<sprache>/common.ts`, Platzhalter): ab Stage 2 bei 60 Grazes oder 3 Bomben in einer Stage, ab dem 2. Continue und nach einer makellosen Bossphase. Nur bei höchstens 6 Gegner-Kugeln ohne Strahl (1 s lang), außer dem Phasenlob nur ohne Boss, 75 s Abklingzeit, jede Zeile einmal je Lauf, nur bei Dialog-Einstellung „an“ im 1. Durchlauf; die Sim bleibt unverändert.
- Übung nach Game Over (`ui/retry.ts`): Der Game-Over-Bildschirm bietet die gescheiterte Stelle direkt als Übung an (Bossphase, sonst 10 s vorher), mit Klasse und Weihen des Laufs.
- Punkte-Etiketten (ui/score-tags.ts): GRAZE, KETTE (3. Abschuss innerhalb 1 s) und NAH ×1,5 bis ×2 (Nähe-Bonus mit echtem Faktor; Bild dazu in der Hilfe) in den ersten Kampagnen- und Übungsläufen (bis Lauf 5), je Art höchstens 5-mal pro Lauf mit 4 s Pause; HUD-Ebene, also unter den Gegner-Kugeln.
- Geist (ui/ghost.ts + ghost-view.ts): jeder Kampagnenlauf wird mit 15 Positionen und Punkteständen je Sekunde pro Stage aufgezeichnet; der höchste volle Lauf ohne Continue liegt in fs1.ghost. Einstellung GEIST (BESTLAUF), Standard aus: kaltes, halb durchsichtiges Schiff unter Schüssen und Kugeln, nahe am eigenen Schiff fast weg, dazu Punkteabstand unter dem Rekord. Nicht in Übung, Boss-Rush, Replays. An die Replay-Version gebunden.
- Tagesritus (ui/daily.ts, daily-screen.ts; Hauptmenü, Debug ?daily): aus dem UTC-Datum Startwert, Stage, Klasse und Stage+1 Weihen; ein Lauf über genau diese Stage ohne Dialoge und ohne Continue. Eigene Werte in fs1.daily (Tagesbestwert, bester Tag, Tagesserie); nur beendete Versuche (Game Over oder Sieg) zählen. Läuft als Übung: keine Highscores, Statistik, Erfolge, Replay, Geist. Eine Änderung an dailySpec oder an den Stage-Daten ändert den Ritus eines Tages.
- Replay-Dateien (ui/replay-file.ts): vierte Seite REPLAYS unter REKORDE - Bestlauf ansehen, als Datei speichern, fremde Datei laden und ansehen. Geprüft werden Größe (5 MB), Format, Replay-Version, Wertebereiche und mögliche Stage-Wechsel/Weihen; Fehler stehen auf der Seite. Geladene Läufe werden nie gespeichert und zählen nirgends. Der Dateidialog öffnet nur per Taste, Klick oder Tippen, nicht per Gamepad.

## Z1 · Laufzeit-Messung (30.11.2026, Replay v16, vor dem Kürzen)

Probe: `VITE_RUNTIME=12 npx vitest run src/sim/runtime.test.ts --silent=false` (`VITE_NORATE=1` ohne Feuerraten-Upgrade). Bot(15), verwundbar, ganze Kampagne, 12 Seeds je Klasse, immer die erste angebotene Karte. Menschenzeiten sind geschätzt: Lesen 17 Zeichen/s + 0,4 s je Zeile, Stage-Abschluss 1,8 s, Ergebnis 6 s, Upgrade-Wahl 6 s. Nicht enthalten: Schlusssequenz (ca. 35 s), Titel und Schiffswahl, der Vorgänger (E1, bis 60 s).

| Klasse | Median gesamt (min–max) | Stage | Boss | Dialog | Menüs | ohne Feuerrate |
|---|---|---|---|---|---|---|
| Pilger | 19,3 min (18,5–20,3) | 11,1 | 5,1 | 2,5 | 0,7 | 20,0 min, Boss 5,7 |
| Zelot | 19,9 min (18,5–20,1) | 11,1 | 5,7 | 2,4 | 0,7 | 19,9 min, Boss 5,7 |
| Bastion | 20,2 min (18,9–20,4) | 11,1 | 6,0 | 2,4 | 0,7 | 20,2 min, Boss 6,0 |

Median je Boss in Sekunden (Pilger/Zelot/Bastion): Frachter 20/19/20, Geschützplattform 60/60/60, Fregatte 25/37/39, Schlachtkreuzer 42/53/58, Belagerungspanzer 25/31/31, Festungskern 60/60/60, Wächter 23/23/33, Pontifex 53/56/60.

Phasen im Timeout: nur bei der Geschützplattform (mit Standardwahl 22/8/6 %, ohne Feuerrate 22/8/6 %), kein Boss ist entkommen. **Ergebnis: rund 5 bis 8 Minuten über dem Ziel, es muss gekürzt werden.**

## B1 · Boss-Timeout und Flucht (30.11.2026, Replay v17)

- **Ursache für „Boss verschwindet“ war auch ein Fehler:** Das Alterslimit für Nachzügler (`ENEMY_MAX_AGE_TICKS`, 60 s) galt auch für Bosse. Jeder Boss wurde 60 s nach dem Auftauchen kommentarlos entfernt (betraf Geschützplattform, Festungskern, Pontifex und damit auch den Vorgänger E1). Bosse sind jetzt davon ausgenommen (`sim/enemies.test.ts`).
- Läuft eine Phase ab: Banner „ZEIT ABGELAUFEN“ bzw. „ENTKOMMEN“, eigener Klang (`Snd.Escape`), langsamer Abflug (`BOSS_FLEE_SPEED` 32 px/s statt 90), Timer ab 10 s doppelt so groß und rot, Ergebnis-Bildschirm zeigt „BOSS ENTKOMMEN“.
- Messung nach dem Fix (12 Seeds je Klasse, Standardwahl): Median gesamt Pilger 20,7 / Zelot 20,5 / Bastion 20,2 min. Boss-Median in s: Frachter 20/19/20, Geschützplattform 78/73/66, Fregatte 36/34/32, Schlachtkreuzer 58/55/52, Belagerungspanzer 32/30/28, Festungskern 83/83/68, Wächter 23/24/23, Pontifex 54/61/52. Die Z1-Zahlen oben für Plattform und Kern waren durch den Fehler bei 60 s gedeckelt.
- Timeouts: nur Geschützplattform (22/8/6 % der Phasen), ohne Feuerrate dieselben Anteile (Messung vor dem Fix). Kein Boss ist in der Probe nach der letzten Phase entkommen.

## N1 · Scorecard

- Am Laufende (Game Over, Sieg, Boss-Rush, Tagesritus; nicht in der Übung) kopiert „ERGEBNIS KOPIEREN“ einen Textblock in der Spielsprache (`ui/scorecard.ts`); beim Tagesritus mit Datum und Tagesnummer (#1 = 29.11.2026). Ist die Zwischenablage gesperrt, steht der Text markiert in einem Feld (Esc oder Tippen daneben schließt).

## B2 · Upgrade-Pakete (30.11.2026, Replay v18)

- 6 Kombi-Pakete (`data/upgrades.ts` `PACKAGES`), 3 zur Wahl, mindestens eines eher defensiv, nur was noch ganz passt. Panzerung ist jetzt zweimal ausbaubar (sonst schlössen sich Eiserne Wacht und Gerichtslanze aus). Gelübde streichen nur den betroffenen Teil. Ist unter „Ohne Panzer“ kein Schutzpaket mehr übrig, springt ein anderes Paket mit Verteidigungsteil ein. Tagesritus zieht ebenfalls Pakete. Alte Bestenlisten-Einträge tragen „v1“.
- Bot-Vergleich (`VITE_PACK=<id> VITE_RUNTIME=12`, genau ein Paket vor Stage 2, sonst keines; gleiche Seeds). Boss-Zeit je Lauf in Minuten, Pilger/Zelot/Bastion: Chor der Klingen 4,9/5,1/5,6 · Gerichtslanze 5,7/5,6/5,3 · Märtyrerzorn 5,8/6,1/6,2 · Eiserne Wacht 6,0/6,0/6,3 · Weiter Segen 8,0/7,8/7,3 · Letzte Ölung 8,0/7,8/7,3.
- Einordnung: Die vier Angriffspakete liegen nah beieinander, der reine Angriff (Chor) vorn, Letzte Ölung (kein Angriff) wie gewollt hinten.
- **Grenzen der Probe:** Der Bot fliegt immer im Fokus, der Streuschuss aus Weiter Segen wirkt deshalb gar nicht (Werte identisch mit Letzte Ölung). Der Verteidigungswert ist nicht messbar (0 Continues bei jedem Paket). Beides braucht den Playtest.
