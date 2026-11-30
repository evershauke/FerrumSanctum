# Bullet Hell Shooter – Design-Dokument

Nov 27, 2026 · @Hauke

## Vision & Eckdaten

Ein horizontal scrollender Bullet-Hell-Shooter im Pixel-Retro-Look mit eigenem Grimdark-Gothic-Sci-Fi-Setting. Er läuft im Desktop-Browser und soll vor allem butterweich spielen.

| Punkt | Entscheidung |
| --- | --- |
| Genre | Bullet Hell / Shmup, horizontal scrollend |
| Plattform | Desktop-Browser, Tastatur (Gamepad optional) |
| Ziel | Eigene Ideen umsetzen, kein Lernprojekt; Umsetzung mit Claude Code |
| Scope | 4 Stages, je Mid-Boss und End-Boss; ganzer Lauf 10–15 Minuten |
| Qualitätsanspruch | Konstant flüssig auf 60/120/144 Hz, keine Ruckler |
| Hosting | GitHub Pages (statisch) |

## Gameplay

Der Spieler hat einige Leben und verliert beim Tod nur ein Leben, keine Upgrades. Das hält den Frust niedrig und den Fokus auf den Patterns.

| Taste | Funktion |
| --- | --- |
| Pfeiltasten / WASD | Bewegen |
| Feuer (z. B. Y/Z oder J) | Dauerfeuer, gedrückt halten |
| Shift | Fokus-Modus: langsamer, Hitbox wird sichtbar |
| Bombe (z. B. X oder K) | „Purgatio“: löscht alle Gegner-Bullets, Schaden an allen Gegnern, kurze Unverwundbarkeit |
| Esc | Pause |

- Hitbox: winziger Punkt in der Schiffsmitte, deutlich kleiner als das Sprite.
- Bomben: begrenzte Ladungen pro Leben (Vorschlag: 2), nach Tod wieder aufgefüllt.
- Nach Treffer: ca. 2 s Unverwundbarkeit mit Blinken, Bullets in der Nähe werden gelöscht.
- Leben: Vorschlag 3 Leben, Extra-Leben ab einer Punkteschwelle.

## Schiff & Upgrades

Es gibt ein Schiff, das sich durch Upgrades sichtbar verändert. Nach Stage 1–3 wählt der Spieler eins aus 3 **Kombi-Paketen** (`data/upgrades.ts`), jedes hebt das Schiff eine Stufe an. Die Wahl ist eine Frage der Spielweise:

| Paket | Inhalt | eher defensiv |
|---|---|---|
| Märtyrerzorn | Feuerrate + 1 Leben | |
| Eiserne Wacht | 1 Panzerung + 1 Begleitgeschütz | ja |
| Weiter Segen | Streuschuss + 1 Bombe pro Leben | |
| Gerichtslanze | Fokusschuss + 1 Panzerung | ja |
| Chor der Klingen | 2 Begleitgeschütze | |
| Letzte Ölung | 2 Leben + 1 Bombe pro Leben | ja |

Jedes Angebot enthält mindestens ein defensives Paket. Gezogen wird nur, was noch ganz aufs Schiff passt. Ein Gelübde streicht den betroffenen Teil, der Rest des Pakets bleibt.

Mögliche Upgrade-Kategorien:

- Hauptwaffe: breiterer Streuschuss, höhere Feuerrate, mehr Schaden
- Seitenkanonen bzw. Reliquien-Türmchen, die mitfeuern
- Zielsuchende Raketen
- Mehr Bomben-Ladungen oder ein Extra-Leben
- Defensiv: kleiner Schild, der einen Treffer abfängt

Sichtbare Ausbaustufen des Schiffs:

1. Grundschiff
2. Mit Seitenkanonen
3. Mit Flügeln und Reliquien-Türmchen
4. Voll ausgebaute Kathedralen-Fregatte

Jede Stufe ist eine eigene Sprite-Variante. Mit 4 Stages gibt es 3 Auswahlen vor der letzten Stage. Jede Auswahl hebt das Schiff eine Ausbaustufe an, in Stage 4 fliegt also die voll ausgebaute Kathedralen-Fregatte.

## Feste Regel: Ein Lauf dauert 10–15 Minuten

Ein kompletter Durchlauf (4 Stages samt Bossen, Dialogen, Upgrade-Wahl und Übergängen) dauert höchstens 10–15 Minuten. Abwechslung entsteht durch Dichte, nicht durch Länge: viele Gegnertypen, Aufgaben und Momente auf wenig Zeit. Neue Features verlängern die Laufzeit nicht, sie ersetzen Vorhandenes oder machen es dichter. Die gemessene Laufzeit steht in `docs/status.md`.

## Stages & Bosse

Es gibt 4 Stages mit je etwa 3 Minuten samt Bossen, jeweils mit einem Mid-Boss in der Mitte und einem End-Boss.

| Stage | Setting (Vorschlag) | Mid-Boss | End-Boss |
| --- | --- | --- | --- |
| 1 | Orbit um eine brennende Fabrikwelt | Bewaffneter Frachter | Große Geschützplattform |
| 2 | Trümmerfeld einer gefallenen Flotte | Gerüstete Gegner-Fregatte | Wrack eines Schlachtkreuzers, das wieder erwacht |
| 3 | Asteroiden-Festung voller Abwehrtürme | Mobiler Belagerungspanzer | Festungskern mit rotierenden Geschützringen |
| 4 | Im Inneren eines Kathedralen-Schiffs | Mehrteiliger Wächter | Mehrphasiger Endgegner mit dichtesten Patterns |

Pattern-Regeln für horizontales Scrollen:

- Wenig vertikaler Platz: eher Wände mit Lücken, Wellen, gezielte Salven und Fächer als vollflächige Kreisspiralen.
- Gegner kommen meist von rechts, gelegentlich von oben/unten oder von hinten als Überraschung.
- Mid-Bosse haben 2, End-Bosse höchstens 3 Phasen mit eigenen Patterns und Lebensbalken je Phase.
- Dichte steigert sich von Stage zu Stage; dichte Phasen im Wechsel mit Luft zum Atmen.

Idee für Stage 4 nach R-Type-Vorbild: Die ganze Stage ist ein einziger Bosskampf. Man fliegt am riesigen Kathedralen-Schiff entlang und zerlegt es Stück für Stück, bis man den Kern erreicht.

## Look & Grafik

Der Stil ist an Warhammer 40k angelehnt, das Setting ist aber komplett eigen: Gothic-Sci-Fi, Kathedralen-Schiffe, Totenschädel, Rost, Bronze, Pergament-Rollen.

- Interne Auflösung: 384×216, ganzzahlig skaliert (5× auf 1080p, 10× auf 4K), `image-rendering: pixelated`.
- Feste Palette mit 16–32 Farben für alles, damit Assets aus verschiedenen Quellen einheitlich wirken. Grundtöne: Rostrot, Bronze, Knochenweiß, dunkles Grün, tiefes Schwarz-Violett; Gegner-Bullets in Rot, Pink und Violett, damit sie sich von der rostig-bronzenen Welt abheben.
- Bullets müssen auf jedem Hintergrund klar lesbar sein; Hintergründe eher dunkel und kontrastarm.
- Bullets, Explosionen, Glow und Partikel werden im Code erzeugt.
- Schiffe, Gegner und Bosse: CC0-Assets (Kenney.nl, OpenGameArt; Lizenz je Asset prüfen), in LibreSprite oder Aseprite umgefärbt und mit Gothic-Details versehen. Alternativ KI-generiert und nachgepixelt.
- Parallax-Hintergrund mit 2–3 Ebenen pro Stage.

## Sound

Der Soundtrack wird KI-generiert und klingt nach Chiptune, mit einem eigenen Track pro Stage und pro Boss.

- Musik: KI-Tool wie Suno oder Udio. Vor der Veröffentlichung die Lizenz prüfen, denn bei Gratis-Tarifen liegen die Nutzungsrechte oft beim Anbieter.
- Benötigte Tracks: Titel, 3 Stages, Boss-Theme(s), Game Over, Abspann. Alle Stage-Tracks müssen nahtlos loopen.
- Soundeffekte: jsfxr (Schuss, Treffer, Explosion, Pickup, Bombe).
- Audio über die Web Audio API; Format OGG oder MP3.
- Browser spielen Audio erst nach einer Nutzeraktion ab, daher startet das Spiel mit einem „Press Start“-Screen.

## Technik

Stack: TypeScript, Vite und PixiJS (WebGL), dazu ein eigenes schlankes Bullet- und Kollisionssystem. Phaser wird bewusst nicht genutzt, weil seine Physik bei tausenden Bullets zu langsam wird.

Performance-Regeln:

- Fixed Timestep für die Logik (z. B. 120 Hz), Rendern mit Interpolation. So läuft das Spiel auf jedem Monitor gleich schnell und flüssig.
- Object Pools für Bullets, Gegner, Partikel; keine Allokationen im Game Loop, damit der Garbage Collector nicht ruckelt.
- Alle Sprites in einem Texture-Atlas, damit wenige Draw Calls nötig sind.
- Kreis-Kollision; bei sehr vielen Objekten ein einfaches Spatial Grid.
- Ziel: mindestens 2.000 gleichzeitige Bullets bei stabilen Frameraten.

Architektur:

| Modul | Aufgabe |
| --- | --- |
| Game Loop | Fixed Timestep, Interpolation, Pause |
| Input | Tastatur, optional Gamepad, Tastenbelegung |
| Entities | Spieler, Gegner, Bosse, Bullets, Pickups (gepoolt) |
| Patterns | Wiederverwendbare Schussmuster als Funktionen (Winkel, Tempo, Anzahl, Timing) |
| Stage-Skripte | Datengetriebene Zeitleiste: wann welcher Gegner mit welchem Pattern erscheint |
| Boss-Phasen | Zustandsmaschine pro Boss mit Phasen und Lebensbalken |
| Rendering | PixiJS, Parallax, Effekte, Screen Shake |
| Audio | Musik, SFX, Lautstärke |
| Persistenz | Highscores und Einstellungen im localStorage |

Stages sind reine Daten bzw. Skripte. Neue Stages sind dann Content und kein Engine-Code.

## Hosting & Rechtliches

Das Spiel läuft komplett statisch auf GitHub Pages, gebaut und deployt per GitHub Action.

- Vite mit passendem `base`-Pfad für das Repo konfigurieren.
- Highscores bleiben lokal im Browser. Eine globale Bestenliste bräuchte einen externen Dienst.
- IP: keine Warhammer- oder Games-Workshop-Namen, -Logos, -Fraktionen oder eindeutig erkennbaren Designs. Nur den Stil nutzen, Name und Lore sind eigen.
- Assets: Lizenz jedes Assets dokumentieren (CREDITS-Datei), CC0 bevorzugen.
- Musik: Lizenz des KI-Tools für öffentliche Nutzung prüfen, bevor das Repo öffentlich wird.

## Was gute Bullet Hells ausmacht

Diese Regeln aus Genre-Leitfäden und Klassikern (CAVE-Spiele, Touhou, R-Type, Gradius) entscheiden, ob es sich gut anfühlt. Alles hier gehört schon in die Grundversion (Phase 1).

### Steuerung & Schiff

- Gleiche Geschwindigkeit auf allen Achsen, diagonal normalisiert, keine Trägheit. Flüssigkeit kommt aus der Optik: Nachbilder, Triebwerks-Trails, Neigungs-Animation.
- Hitbox mittig, konstant und gut sichtbar als eigener leuchtender Punkt, der nicht wie ein Bullet aussieht.
- Eigene Schüsse schnell, dick, dicht und etwas chaotisch, mit großer Hitbox und Einschlag-Splash.
- Normalschuss breit, Fokus-Schuss konzentriert und stärker (z. B. Laser). Fokus-Tempo etwa ⅔ vom Normaltempo, mit weichem Übergang.
- Upgrades wirken stärker, als sie sind: mehr Breite, Tempo, Farbe und Sound statt großer Schadenssprünge. Das hält das Balancing im Griff.

### Fairness & Lesbarkeit

- Gegner-Bullets sind immer sichtbar und werden über allem anderen gezeichnet, auch über Explosionen.
- Bullets: heller Kern mit dunklem Rand, bevorzugt Rot, Pink, Violett. Gelb und Orange vermeiden, die kollidieren mit Explosionen und Items.
- Jedes Pattern lässt eine passierbare Lücke. Gleichzeitige Patterns unterscheiden sich in Farbe oder Form.
- Gegner feuern nicht von außerhalb des Bildschirms und haben beim Erscheinen einen kurzen Moment, bevor sie schießen.
- Nach einem Tod werden alle Gegner-Bullets gelöscht, dazu großzügige Unverwundbarkeit gegen Ketten-Tode.
- Death-Bomb-Puffer: Wird die Bombe wenige Frames nach dem Treffer gedrückt, zählt der Tod nicht.

### Treffer-Feedback

- Gegner blitzen, wackeln oder sprühen Funken bei Treffern. Unverwundbare Gegner reagieren sichtbar nicht.
- Explosionen deutlich größer als der Gegner, mit Trümmern. Boss-Explosion mit grellem Blitz als Spektakel.
- Eigener Tod mit eindeutigem, unangenehmem Sound.
- Screen Shake sparsam einsetzen, damit er wirkt.

### Gegner & Stages

- Gegner haben Rollen: Druck machen, Raum blockieren, direkte Herausforderung. Viele Popcorn-Gegner mit einem Treffer, wenige zähe.
- Wellen zwingen zu Bewegung im Zickzack über den ganzen Bildschirm statt Stillstand.
- Schnelle Abschussbelohnung: Wer zügig tötet, hat einen leereren Bildschirm. Wer zu langsam ist, dem fliegen die Gegner davon.
- Intensität wechseln: dichte Phasen, Atempausen, eine Ruhe vor dem Boss.
- Boss-Ankunft mit Warnung, Sound und Lebensbalken. Die Lebensenergie von Gegnern ist sichtbar oder an Größe und Panzerung ablesbar.
- Sichtbare Landmarken und Interaktion mit dem Hintergrund, damit jede Stage einen eigenen Moment hat.

### Scoring

Ein Scoring-System gibt Tiefe über reines Ausweichen hinaus und bringt Wiederspielwert. Vorschlag, bewusst einfach:

- Grazing: Bullets knapp an der Hitbox vorbeistreifen lassen gibt Punkte und füllt den Multiplikator. Das belohnt riskantes, nahes Spielen.
- Kill-Kette: Abschuss kurz hintereinander erhöht den Multiplikator, ein Treffer senkt ihn.
- Beim Boss-Tod werden alle Gegner-Bullets zu Punkte-Items.
- Große aufblinkende Zahlen bei Abschüssen, Extra-Leben bei Punkteschwellen.

## Meilensteine

Zuerst entsteht eine Grundversion, die sofort Spaß macht: Stage 1 komplett spielbar, mit Bossen und gutem Gamefeel. Weitere Stages und Feinschliff kommen danach, da darf es ruhig aufwändig werden.

### Phase 1: Grundversion

1. Setup: Vite, TypeScript, PixiJS, GitHub-Pages-Deploy, Game Loop mit Fixed Timestep
2. Spieler: Bewegung, Fokus-Modus, Schießen, Hitbox, Leben, Bombe
3. Bullet-System: Pools, Kollision, Stresstest mit 2.000+ Bullets
4. Gegner und erste Patterns (Salven, Fächer, Wellen, Wände)
5. Stage 1 als Skript, mit Mid-Boss und End-Boss inklusive Phasen
6. Gamefeel: Treffer-Aufblitzen, kurzer Hitstop, Screen Shake, kräftige Explosionen und Schuss-Sounds, Gegner-Bullets werden beim Boss-Tod zu Punkten
7. Platzhaltergrafik schon in der späteren Palette, ein Musik-Track, Press-Start-Screen

Fertig ist Phase 1, wenn man Stage 1 mehrmals hintereinander spielen will.

### Phase 2: Ausbau

1. Upgrade-Auswahl zwischen den Stages und Schiffs-Ausbaustufen
2. Stages 2 bis 4 mit Bossen
3. Finale Grafik: Assets anpassen, Parallax, Effekte
4. Kompletter Soundtrack und alle SFX
5. Menüs, Highscores, Einstellungen, Balancing, Veröffentlichung

## Offene Fragen

Entschieden (2026-11-28):

- [x] Alle Leben weg: Continue an Ort und Stelle (Punkte auf 0, nicht highscorefähig) oder Neustart.
- [x] Keine eigene Signatur-Mechanik.
- [x] Ein Schwierigkeitsgrad.
- [x] Name: „Ferrum Sanctum“.
- [x] Musik: prozeduraler Synth-Soundtrack im Code (kein KI-Tool, keine Lizenzfrage).

## Quellen

- [Boghog's bullet hell shmup 101 (Shmups Wiki)](https://shmups.wiki/library/Boghog's_bullet_hell_shmup_101)
- [The Anatomy of a Shmup (Game Developer)](https://gamedeveloper.com/design/the-anatomy-of-a-shmup)
- [Sparen's Danmaku Design Studio](https://sparen.github.io/ph3tutorials/danmakudesign.html)
- [Do's and Don'ts of a Good Shmup (shmups.system11.org)](https://shmups.system11.org/viewtopic.php?p=125021)
- [R-Type: Legacy & Influence (Den of Geek)](https://www.denofgeek.com/?p=40853)
