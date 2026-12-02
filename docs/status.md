# Stand der Umsetzung

Was gebaut ist, eine Zeile je Punkt. Gezielt durchsuchen statt ganz lesen.

- Phase 1 und Phase 2 sind umgesetzt (alle 4 Stages, Upgrades, Menüs, Highscores, prozedurale Grafik/Audio).
- Dazu: Hintergrund-Set-Pieces, Replays des besten Laufs (Eingaben pro Tick, `sim/replay.ts`), Titel-Demo (Replay oder Autopilot `sim/bot.ts`), Stage-Rang S–D, 2.
- Durchlauf nach sauberem Sieg (schnellere Kugeln, Rache-Schüsse), Option „Hintergrund gedimmt“.
- Handgepixelte Sprites (Pixel-Maps in `render/sprites.ts`, Panzerplatten für große Rümpfe), je Stage eigene Zusatzgegner (Glutdrohne/Schmelzer, Treibwrack/Enterkapsel, Felsbrocken/Mörser, Glocke/Büßerschädel), Zerfall beim Tod (`EnemyDef.split`), Set-Piece-Abschnitte und weitere Hintergrund-Kulissen, 22 Erfolge (`ui/achievements.ts`) und Seite „Rekorde“ (Highscores, Bestwerte je Stage, Statistik, Erfolge).
- Grafikdetails (nur Renderer): Triebwerksflammen und pulsende Kerne der Gegner (`Pix.lamps`), Trümmer aus den vier Vierteln des Sprites (`render/shards.ts`), Klassenfarben und Beschläge je Ausbaustufe (`shipDetails` in `render/sprites.ts`), kleine bewegte Elemente in den Kulissen (`render/parallax.ts`).
- Die früher offenen Fragen sind entschieden (siehe unten), finale Grafik ist prozeduraler Platzhalter.
- Story-Einstieg (`ui/prologue.ts`, Texte `prolog.<klasse>.<bild>`): 5 Standbilder je Klasse vor dem ersten Kampagnenlauf (gemerkt in `fs1.bests.prolog`), überspringbar, im Hauptmenü unter „Prolog“ wiederholbar. Die Funkbox nennt je Lauf beim ersten Auftritt die Rolle (`role.*`), die Stage-Titelkarte zeigt den Auftrag (`stage.sN.task`).
- Versionsanzeige oben rechts im Titelbild: Commit-Zahl und Datum des letzten Commits, beim Build gesetzt (`vite.config.ts`; die Action lädt dafür die ganze Git-Historie).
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
- Funksprüche laufen ohne Rahmen, durchscheinend und nur so hoch wie ihr Text; bei Schiff oder Gegner darunter treten sie weiter zurück. Boss-Dialoge weichen nach oben aus, wenn das Schiff unten steht.
- Bot schaut 0,6 s voraus (erreicht Wandlücken).
- Übung: Bossphase wählbar.
- Hinweiszeilen warten, solange ein Dialog läuft.
- Tests für gleiches Tempo bei 60–165 Hz und Eingabeflanken (`core/loop.test.ts`, `core/input.test.ts`).
- Der Vorgänger (E1, `sim/heir.ts`, `ui/heir.ts`): Nach einem Kampagnensieg werden Klasse, Ausbaustufe und der Weg im Pontifex-Kampf gespeichert (15 Hz, höchstens 2 min). In späteren Läufen (Kampagne und Übung, nicht Boss-Rush und Tagesritus) steht der geschlagene Pontifex als dieses Schiff wieder auf: eigene Muster, gespiegelter Weg. Ohne gespeicherten Sieg bleibt das Finale unverändert. Der Weg ist Teil des Replays. Er übernimmt einen Teil der letzten Pontifex-Phase (`HEIR_SHARE`), das Finale bleibt etwa gleich lang. Debug: `?stage=4&boss=2&phase=4&heir&cls=C`.
- Replay-Format v:18.
- Items bremsen quer zur Flugrichtung (`ITEM_SIDE_DAMP`), damit sie das Schiff nicht umkreisen.
- Dialoge je Klasse in jeder Stage: Start, 2 Funksprüche, vor und nach beiden Bossen (Platzhalter); je Slot erst `common`, dann Klasse.
- Messhilfen: `?hz=60` (emuliert langsamere Monitore), F3 zeigt die Eingabelatenz.
- Spielerschiffe heller (Graustufen-Kontrast).
- SFX-Puffer entstehen nicht mehr synchron beim ersten Tastendruck (kein Long Task bei frühem Start).
- Eigene Schüsse halb durchsichtig ohne additives Leuchten, kleine rote Rauten größer mit breitem hellem Kern gezeichnet (Gefahr zuerst, Farbfehlsicht), Tastennamen übersetzt.
- Punkte-Items sind hohle Goldringe (Kugeln haben immer einen vollen Kern), damit sie bei Farbfehlsicht nicht wie rote Rauten wirken.
- Hauptmenü: Prüfung der Wächter, Tagesritus, Übung, Rekorde und Prolog zeigen unten eine Zeile Erklärung statt des Tastenhinweises.
- HUD: Verliert der Multiplikator schlagartig (Treffer, Bombe), ruckt er, wird orange und der Verlust fällt als Zahl darunter heraus.
- Punktzahlen, Zurufe und Punkte-Wörter erscheinen von vornherein neben dem Schiff (`clearOfShip`, Zahlen darüber, Wörter darunter).
- Punktzahlen und Zurufe, die über dem Schiff liegen, werden blass (`render/ship-dim.ts`).
- Boss-Lanzen in späten Bossphasen (`sim/beams.ts`, Pattern „beam“: Warnlinie, dann tödlicher Strahl; der Boss hält dabei still).
- Stufenübergang (`ui/transit.ts`): nach der Upgrade-Wahl (3,0 s, vorher 4,8 s) fliegt das Schiff vor der alten Kulisse in der alten Ausbaustufe ein, die neuen Beschläge rasten bei 1,1 s ein (Blitz, Funken, Klick-Sound; ohne Upgrade kein Umbau), bei 1,9 s zündet der Nachbrenner (Sound `Snd.Ignite`, `AudioEngine.transitBoost`, Flammenschweif, Funken), bei 2,4 s blendet der Hintergrund auf die nächste Stage über und eine dunkle Silhouette des Ziels (Schlachtkreuzer, Kern, Pontifex) taucht rechts auf, deren Name steht darunter. Überspringbar (OK/Esc, die ersten 0,4 s gesperrt). Auch in der Prüfung der Wächter; Replays zeigen ihn nicht.
- Boss-Ringe starten außerhalb des Rumpfs (`EmitterDef.start`), Boss-HUD einzeilig, Namen blenden aus.
- Das ganze HUD liegt unter den Gegner-Kugeln (`Renderer.hud`, gegen den Screen Shake verschoben).
- Erfolge auf zwei Unterseiten (Hoch/Runter).
- Kettenzwillinge in Stage 1 (`EnemyDef.tether`: nach Warnlinie tödliche Kette zwischen einem Paar) und Reliquienschreine in Stage 2 (`EnemyDef.shutter`: nur geöffnet verwundbar).
- Treibminen in Stage 2 (`EnemyDef.deathShot`: Ring beim Abschuss) und Rammengel in Stage 4 (Pfad „ram“: glühen, dann Sturzflug auf die gemerkte Schiffsposition).
- Eigene Treffer: 0,15 s Hitstop (`HITSTOP_HIT`), die treffende Kugel bleibt kurz groß mit Ring sichtbar, eine Bombe während des Stopps wird gemerkt.
- Kreisende Geschützkapseln am Boss (`EmitterDef.orbit`, Treffer bei Berührung): Festungskern P1 und P4 (Windrad); Pontifex P3 hat ein drehendes Lichtkreuz aus vier Lanzen.
- Was nur ein Mensch prüfen kann, steht in `docs/playtest-todo.md`.
- Abgeräumte Kugeln (großer Abschuss, gebrochene Bossphase, Boss-Tod) strömen nacheinander als Items zum Schiff (`ITEM_STAGGER_*`), mit Schweif und steigender Tonfolge.
- Banner mitten im Kampf (MAKELLOS, ENTKOMMEN, Abschnittstitel) stehen klein unter der Boss-Leiste; groß in der Mitte bleiben nur Warnungen, Stage-Titel und der neue Durchlauf (`updateBanner` in `ui/hud.ts`).
- Überholt ein gewerteter Lauf den Highscore, mit dem er begonnen hat, ruft das HUD einmal „NEUER REKORD!“ und die Rekordzeile wird golden (nicht in Übung, Debug-Sprüngen oder nach einem Continue).
- Fliegende Punkte-Items werden als dünne Goldstriche in Flugrichtung gezeichnet (ab `ITEM_STREAK_SPEED2`), erst langsame als Ringe; Ketten sehen so nicht wie Bullet-Wände aus.
- Graze-Leiste (unten links): nach `GRAZE_CHARGE_FULL` Grazes verwandelt der Sühnepuls alle Kugeln im Umkreis `PULSE_R` in Items.
- Nahkampf-Abschuss (Abstand zum Rumpf bis `POINT_BLANK_GAP`): Punkte ×3 mit Zuruf.
- Gelübde (Schiffswahl, Pfeil runter; nicht im Boss-Rush; `&vows=1..7` im Debug-Link): ohne Bombe, ohne Panzer, nur Fokus; Punktefaktor (`VOW_BONUS`), Siegel im HUD und in der Bestenliste, Teil des Replays (`World.setVows`).
- Stage-Momente (`data/moments.ts`, Ereignis `{ t, moment }`, `sim/moments.ts`, `render/moments.ts`): tödliche Rechtecke mit Zeitleiste und Warnmarke; die Stage-Uhr wartet, der Multiplikator verfällt dabei nicht, nichts davon im Boss-Rush. S1 kippende Gießerei (t=48,5), S2 Breitseite in sechs Bahnen (t=49,5), S3 enger Festungsschlund (t=49), S4 Blick der Vigil auf 3×2 Felder (t=85,5). `sim/moments.test.ts` beweist je Moment, dass von jeder Startposition ein Weg bleibt (mit 90 px/s).
- Bosssprache je Stage (`EmitterDef.trick`, `sim/tricks.ts`, nur Bosse, ergänzt dort die Wände mit Lücke): S1 Schlackegranaten platzen in drei, S2 Wrackteile bremsen, hängen, werden rot und fliegen aufs Schiff, S3 Querschläger (einmal an Ober-/Unterkante, gezielt wird aufs Spiegelbild des Schiffs), S4 schwingende Bahnen (Weihrauch). Die Eröffnungen der Endbosse S1, S2 und S4 bestehen nur aus dieser Sprache (Replay v19): Granaten-Breitseite, zwei hängende Wrack-Sicheln, zwei geflochtene Weihrauchbänder; S3 öffnet mit Geschützkapseln und Querschlägern.
- Boss-Rush „Prüfung der Wächter“ (Hauptmenü, `data/rush.ts`, `World.stages`): alle 8 Bosse in Folge, Weihe nach je zwei, kein Continue, keine Dialoge; eigene Bestwerte je Klasse (`fs1.rush`), zählt nicht für Highscores, Statistik, Erfolge, Replay oder Ende.
- Wracks früherer Läufe (`ui/wrecks.ts`, `render/wrecks.ts`): Jeder Lebensverlust in einem normalen Lauf (nicht Übung, Rush, Demo) wird gemerkt (`fs1.wrecks`, höchstens 3 je Stage, Tode näher als 8 s zusammengefasst). In späteren Läufen und in der Übung treibt das zerbrochene Schiff (Klasse, Ausbaustufe) zu dieser Zeit hinter den Gegnern vorbei, auf Höhe des eigenen Schiffs steigt ein blasses Echo auf; ab Stage 2 nennt der Chor die Klasse (`ui/choir.ts`, je Lauf einmal pro Klasse). Reine Darstellung ohne Einfluss auf Sim und Replays; Debug: `?stage=N&t=SEK&wreck=SEK`.
- Der Chor reagiert auf die Spielweise (`ui/choir.ts`, Zeilen `choir.*` in `data/dialogue/<sprache>/common.ts`, Platzhalter): ab Stage 2 bei 60 Grazes oder 3 Bomben in einer Stage, ab dem 2. Continue und nach einer makellosen Bossphase. Nur bei höchstens 6 Gegner-Kugeln ohne Strahl (1 s lang), außer dem Phasenlob nur ohne Boss, 75 s Abklingzeit, jede Zeile einmal je Lauf, nur bei Dialog-Einstellung „an“ im 1. Durchlauf; die Sim bleibt unverändert.
- Übung nach Game Over (`ui/retry.ts`): Der Game-Over-Bildschirm bietet die gescheiterte Stelle direkt als Übung an (Bossphase, sonst 10 s vorher), mit Klasse und Weihen des Laufs.
- Der Game-Over-Bildschirm zeigt, wie knapp es war (`howFar` in `ui/retry.ts`): im Bosskampf das übrige Boss-Leben, sonst den geflogenen Anteil der Stage bis zum Endboss.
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
- Seit 2026-12-02 (Replay v30): 14 Pakete und drei Angriffsart-Bausteine (`pierce`: `flags` zählt die restlichen Durchschläge, `owner` merkt den zuletzt getroffenen Gegner; `seek`: jede 4. Salve Suchfunken, `ShotKind.Seek`, Lenkung in `World.steerSeeker`; `flank`: zwei Schrägschüsse und ein Heckschuss; `laser`: `World.updateLaser` setzt `laserEnd`, Schaden je Tick am ersten Gegner, Replay v31). Jedes Schutzpaket trägt einen Angriffsteil. Eine Karte zeigt höchstens zwei verschiedene Bausteine.
- **Grenzen der Probe:** Der Bot fliegt immer im Fokus, der Streuschuss aus Weiter Segen wirkt deshalb gar nicht (Werte identisch mit Letzte Ölung). Der Verteidigungswert ist nicht messbar (0 Continues bei jedem Paket). Beides braucht den Playtest.

## Z1 · Kürzen (30.11.2026, Replay v18)

Gleiche Probe (`VITE_RUNTIME=12`, 12 Seeds je Klasse). „Vorher“ ist der Stand mit B2, in Minuten:

| Klasse | Median gesamt (min–max) vorher | nachher | Stage | Boss | Dialog | Menüs |
|---|---|---|---|---|---|---|
| Pilger | 20,1 (18,1–20,9) | 13,7 (13,0–14,2) | 11,1 → 7,5 | 5,8 → 3,1 | 2,5 → 2,4 | 0,7 → 0,6 |
| Zelot | 18,9 (18,3–20,5) | 13,7 (13,1–14,1) | 11,1 → 7,5 | 4,7 → 3,3 | 2,4 → 2,3 | 0,7 → 0,6 |
| Bastion | 19,4 (18,6–20,2) | 13,8 (13,5–14,3) | 11,1 → 7,5 | 5,2 → 3,3 | 2,4 → 2,4 | 0,7 → 0,6 |

„Stage“ enthält die Momente (je 17–22 s). Etwa 9 s der Ersparnis stecken in den angepassten Menschen-Schätzwerten der Probe (Stage-Abschluss 1,2 s, Ergebnis 4,5 s, Dialog-Nachlauf 0,9 s). Ein früherer Lauf desselben Stands hatte beim Zeloten ein Maximum von 14,8 min.

Boss-Median in s (Pilger/Zelot/Bastion), vorher → nachher: Frachter 20/19/20 → 19/19/19, Geschützplattform 78/73/66 → 43/34/38, Fregatte 37/22/24 → 20/23/16, Schlachtkreuzer 54/39/42 → 29/34/32, Belagerungspanzer 25/20/23 → 18/19/18, Festungskern 60/48/63 → 22/29/28, Excubitor 20/21/23 → 12/15/14, Pontifex 47/41/45 → 27/28/30.

Timeouts: nur die Geschützplattform, 22/8/6 % → 8/0/0 % der Phasen. Kein Boss entkommen. Pontifex-Kampf mit Ersatz-Vorgänger gegen ohne (Start vor dem Boss, 12 Seeds, Median s): 28,6/27,8/31,4 gegen 29,3/31,2/30,9.

Gestrichen bzw. geändert:

- **Phasen:** Festungskern „Geschützkranz“ (nur Ringe und Wellen, ohne Kapseln und Querschläger), Excubitor „Untere Klinge“, die alte Pontifex-„Zweite Litanei“ (die frühere dritte heißt jetzt so). Mid-Bosse 2, End-Bosse 3 Phasen. HP und Phasenzeiten aller Bosse gekürzt. Boss-Rush nutzt dieselben Bosse und ist mit gekürzt.
- **Vorgänger:** Mit `w.heir` hat die letzte Pontifex-Phase nur `HEIR_SHARE` = 0,7 ihrer HP, der Vorgänger ersetzt den Rest.
- **Stage-Zeitleisten:** Boss-Auftritt jetzt bei S1 89 s, S2 90 s, S3 91 s, S4 91 s (vorher rund 142 s). Wiederholungswellen gestrichen, Späteres vorgezogen, Spawn-Gruppen 43/46/45/41 → 34/36/38/35. Alle Gegnertypen, Momente, Funk-Cues, Banner und Warnungen sind noch da (gegen HEAD verglichen). Die zwei späten Glutdrohnen-Schwärme in Stage 1 wurden von 12 auf 8 verkleinert und entzerrt.
- **Übergänge:** Stage-Ende 3 → 2 s (`STAGE_CLEAR_DELAY_TICKS`), Wartezeit bis zum Ergebnis 1,8 → 1,2 s, Ergebnis-Zeilen 420 → 260 ms, Dialog-Nachlauf 1,2 → 0,9 s.
- **Rang:** `RANK_MULT` 5/7 → 6/8, `RANK_GRAZES` 50/120 → 25/60. Grazes je Lauf haben sich halbiert (Bot 148 → 74). Verteilung über 96 Stage-Wertungen S/A/B/C/D: vorher 16/36/14/24/6, nachher 17/38/13/15/13.
- **Unverändert:** Extra-Leben-Schwellen und Punkte-Erfolge (Punktemedian 6,82 → 7,03 Mio., gleich viele Extra-Leben, gemessen vor dem letzten Feinschliff an Heir-Anteil und Stage 1), Graze-Erfolge 100/500 (500 ist mit halb so vielen Gelegenheiten schwerer geworden).
- **Rang, jetzt gestuft** (2026-11-30, ersetzt die Zeile darüber): Treffer 0/1/2–3 = 3/2/1 Punkte, Bomben 0/1–2 = 2/1, höchster Multiplikator ab ×3/×5 je 1, Grazes ab 10/30 je 1; D 0–2, C 3–4, B 5, A 6–7, S 8–9. Vorher bekamen Läufe ohne fehlerfreie Stage fast immer D. Dodge-Bot (S1–S4): A, S, S, A.
- **Dialoge:** nicht geändert. In `common.ts` hat `s4.end.post` 3 Zeilen (über dem Ziel von 1–2); Textänderungen brauchen die Freigabe.

Bot-Kurve (Zelot, 24 Seeds, Treffer/Bomben/Grazes/Boss-s), vorher → nachher: S1 1,21/0,38/72/91 → 1,33/0,54/32/54 · S2 0,92/1,00/64/106 → 0,33/0,75/38/68 · S3 1,21/0,96/76/147 → 1,13/0,71/31/80 · S4 0,96/0,13/88/154 → 0,50/0,33/64/107. **S2 und S4 sind für den Bot deutlich leichter geworden**; die Spitze liegt jetzt in S1 (Welle bei 78 s, Plattform P3). Nicht nachbalanciert, Playtest offen. Ausweichprobe (`VITE_DODGE=15`): alle 4 Stages geschafft, 0 Continues.

## N2 · Machbarkeitsprobe Online-Bestenliste (30.11.2026, kein Server gebaut)

Frage: Kann ein Server ein Replay nachspielen und so den Punktestand prüfen? **Ja.** Probe: `VITE_VERIFY=2 npx vitest run src/sim/verify.test.ts --silent=false` (Zeiten unter Vitest sind keine Benchmarks).

Gemessen am Stand B2, also **vor dem Z1-Kürzen** (damals rund 114.000 Ticks je Lauf, seit Z1 rund 77.000), Ryzen 9 5900X, Node 22.19, Bundle ohne Vitest:

- Sim + `ReplayPlayer` ohne Browser gebündelt: 131 KB ESM, 31 KB gzip, keine externen Importe. In nacktem `node:vm` (ohne DOM und `Math.random`) 9/9 Punktestände exakt, in `node:worker_threads` 9/9.
- Ein ganzes Replay: warm im Median 498 ms Wanduhr / 500 ms CPU (p95 593 ms Wanduhr), nach Kaltstart 666 ms Wanduhr / 969 ms CPU. Replay-JSON 27 KB (gzip 4,9 KB), Heap 27 MB, RSS 104 MB.
- Anbieter-Limits laut deren Doku (abgerufen 30.11.2026): Cloudflare Workers Free 10 ms CPU je Anfrage (reicht nicht, um das 50- bis 100-Fache), Workers Paid ab 5 $/Monat mit 30 s Standard-CPU (reicht gut), Supabase Edge Functions 2 s CPU (2- bis 4-fache Reserve, auf dem Desktop gemessen). Quellen: developers.cloudflare.com/workers/platform/limits/ und /pricing/, supabase.com/docs/guides/functions/limits.
- Nicht gemessen: echte Server-Hardware (workerd, Edge). Durable Objects im Free-Tarif: ob dort 30 s CPU gelten, sagt die Doku nicht ausdrücklich; wäre als Erstes zu testen (braucht ein Konto).

Offen vor einer Online-Liste:

- `ReplayPlayer` prüft nicht, ob das gewählte Upgrade-Paket angeboten wurde (`marksFit` in der UI prüft nur Reihenfolge und Passung); die Prüfung gehört nach `sim/`.
- `heir` ist ungeprüfte Eingabe des Spielers.
- Die Prüfung belegt nur Eingaben → Punktestand. Bots erkennt sie nicht (ein vom Server vergebener Seed würde vorbereitete Läufe erschweren).
- Dem Replay fehlt das Modus-Feld; Tagesritus-Läufe werden nicht aufgezeichnet.
- Der Server braucht exakt dieselbe Sim-Version. Abweichungen der `Math`-Funktionen in Firefox/Safari sind nicht getestet.
- Beim Hochladen: Tick-Zahl und Größe deckeln, Anfragen begrenzen.
