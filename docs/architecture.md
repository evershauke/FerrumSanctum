# Architektur & Gameplay Loop

Ergänzt `docs/design.md`. Hier steht, **wie** das Spiel gebaut wird und **warum** sich der Kern-Loop gut anfühlen soll.
Alle Zahlen sind Startwerte für das Tuning und liegen zentral in `src/sim/tuning.ts`.

---

## 1. Gameplay Loop

Ein Shmup braucht vier ineinandergreifende Schleifen. Jede belohnt die nächstgrößere.

| Ebene | Dauer | Was der Spieler tut | Belohnung |
|---|---|---|---|
| **Moment** | 1–3 s | ausweichen, grazen, schießen, abschießen | Explosion, Zahlen, Sound, Multiplikator steigt |
| **Welle** | 5–20 s | eine Formation schnell auslöschen | leerer Bildschirm, Bullet-Cancel zu Punkten |
| **Stage** | 3–4 min | Wellen → Mid-Boss → Landmarke → Boss | Boss-Spektakel, Ergebnisbildschirm |
| **Run** | Wiederholung | besser werden, Route lernen | Highscore, sichtbarer Fortschritt, „noch einmal“ |

### 1.1 Moment-Loop: Risiko gegen Belohnung

Jede Belohnung im Spiel zieht den Spieler **näher an die Gefahr**:

- **Grazing:** Bullet innerhalb des Graze-Radius, ohne die Hitbox zu treffen. Jede Bullet zählt **nur einmal** (Flag). Gibt Punkte und füllt den Multiplikator. Zusätzlich gibt es einen leisen „Tick“ und einen Funken am Schiff.
- **Nahkampf-Bonus:** Abschüsse aus kurzer Distanz geben mehr Punkte (bis ×2 bei < 48 px; Nahkampf-Abschuss bis 40 px vor dem Rumpf: fest ×3 mit Zuruf). Das belohnt aggressives Vorrücken statt Camping am linken Rand.
- **Bullet-Cancel (Kern-Idee, nach DoDonPachi):** Stirbt ein **Schütze, Tank oder Boss**, werden **seine** noch fliegenden Bullets zu Punkte-Items. Schnelles Töten räumt also direkt den Bildschirm frei und gibt Punkte. Damit hängen „schnelle Kills“ und „leerer Bildschirm“ mechanisch zusammen (jede Bullet merkt sich ihren Besitzer-Slot).
- **Items fliegen automatisch zum Spieler.** Der Spieler soll für Punkte nie in eine Bullet-Wand fliegen müssen. Das Risiko steckt im Grazen und Nahkampf, nicht im Einsammeln.

### 1.2 Multiplikator (ein Wert, gut lesbar)

Es gibt einen einzigen Wert von ×1.0 bis ×8.0, groß im HUD dargestellt:

- **Kill:** +0.1 (Popcorn +0.05), **Graze:** +0.02
- **Verfall:** Ohne Kill oder Graze sinkt der Wert nach 2 s langsam. Der Druck bleibt, ein Fehler kostet aber nicht alles.
- **Treffer:** Multiplikator halbiert (nicht auf ×1). Eine lange Kette darf nicht durch einen einzigen Fehler den ganzen Run ruinieren.
- **Bombe:** Multiplikator −25 %, von der Bombe gelöschte Bullets geben **keine** Punkte. Die Bombe ist eine Rettung, kein Werkzeug zum Punktesammeln.

### 1.3 Stage-Loop: Spannungskurve

```
Intensität
  ^            Mid-Boss                         Boss
  |              ██                          ███████
  |        ▄▄   ████       ▄▄▄  ▄▄▄▄        █████████
  |   ▄▄  ████  ████  ▄   █████ ██████      █████████
  |▄ ████ ████  ████ ███  ███████████████ . █████████
  +-----------------------------------------------------> Zeit
   Intro  Wellen   ↑    Atem  Landmarke/Steigerung  Ruhe+Warnung
                 blockiert Zeitleiste
```

1. **Intro (10 s):** nur Popcorn und keine gezielten Schüsse. Steuerung fühlen.
2. **Wellen:** jede neue Gegner-Art wird erst **allein** gezeigt, danach kombiniert.
3. **Mid-Boss:** die Zeitleiste pausiert, bis er tot ist oder seine Zeit abläuft (dann fliegt er weg, es gibt keinen Bonus).
4. **Atempause → Landmarke:** ein Hintergrundmoment (z. B. Flug an brennender Raffinerie vorbei).
5. **Steigerung:** dichteste Wellen der Stage.
6. **Ruhe (3–5 s) → Warnung** (Sound und Schriftzug) **→ Boss** mit Phasen und Phasen-Timer.
7. **Ergebnisbildschirm:** Punktzahl, Graze-Anzahl, max. Multiplikator, No-Miss-/No-Bomb-Bonus und Bonus für übrige Bomben, Zahlen zählen hoch.

### 1.4 Run-Loop: „noch einmal“

- **Sofort-Neustart:** Taste R im Pause- und Game-Over-Screen startet die Stage in < 1 s neu. Wiederholbarkeit entsteht vor allem durch eine kurze Zeit bis zum nächsten Versuch.
- Highscore und persönliche Bestwerte (max. Multiplikator, Grazes) auf dem Ergebnisbildschirm, Vergleich mit dem letzten Versuch.
- Deterministische Simulation (siehe 2.2) → **Replays** und ein **Übungsmodus „ab Boss“** lassen sich später nahezu gratis bauen (Phase 2).

### 1.5 Fairness-Regeln (technisch durchgesetzt, nicht nur Konvention)

- **Schonzeit:** Gegner feuern frühestens 0.5 s nach dem Betreten des Bildschirms und nie, solange ihr Mittelpunkt außerhalb liegt. Der Emitter prüft das selbst.
- **Kein Spawn am Spieler:** Bullets entstehen nie innerhalb von 24 px um die Hitbox (sie werden verworfen). Jede Bullet wächst in 4 Ticks aus einem Mündungsblitz heraus, statt plötzlich da zu sein.
- **Telegraphing:** Starke Angriffe kündigen sich an. Gegner glühen 0.3–0.5 s vor einer Salve auf, Laser zeigen vorher eine dünne Warnlinie.
- **Tempo-Regel:** dichte Patterns sind langsam, schnelle Patterns sind dünn. Nie beides gleichzeitig aus derselben Richtung.
- **Gezielte Schüsse zielen auf die aktuelle Position, ohne Vorhalt.** Spieler können sie so durch langsames Seitwärtsfliegen „streamen“, eine Kerntechnik des Genres.
- **Bullet-Hitbox kleiner als die Grafik** (~60 % des sichtbaren Radius). Knappe Situationen sollen sich wie Glück anfühlen, nie wie ein unfairer Tod.
- **Hitbox des Spielers:** Radius 1.5 px, ein leuchtender Punkt mit Ring. Im Fokus ist er immer sichtbar, sonst schwach.

### 1.6 Startwerte

| Wert | Start | Begründung |
|---|---|---|
| Spieler-Tempo normal / Fokus | 160 / 105 px/s | ~1.3 s für die volle Höhe, Fokus ≈ ⅔ |
| Fokus-Übergang | 80 ms | weich, aber nicht träge |
| Spieler-Hitbox / Graze-Radius | 1.5 / 12 px | |
| Gegner-Bullet-Tempo | 45–150 px/s | eher langsam, Dichte statt Tempo |
| Eigene Schüsse | 720 px/s, ~30/s | dick, dicht, Streuung ±2° |
| Unverwundbarkeit nach Tod | 2.0 s | |
| Death-Bomb-Fenster | 15 Ticks (125 ms) | ~8 Frames bei 60 Hz, wie im Genre üblich |
| Hitstop großer Abschuss / Boss | 40 / 250 ms | |

---

## 2. Architektur

### 2.1 Grundprinzip: Simulation und Darstellung trennen

```
 Input ──► [ SIMULATION 120 Hz ]  ──Events──►  [ Audio ]
              reines TS, kein Pixi              [ Effekte/Partikel ]
              deterministisch                   
                   │ liest Zustand (prev + cur)
                   ▼
           [ RENDERER pro Frame ]  interpoliert mit alpha
```

- **`sim/`** kennt weder PixiJS noch DOM noch Audio. Er bekommt pro Tick einen Input-Zustand und verändert die `World`. Dadurch ist er ohne Browser testbar und deterministisch.
- **Die Simulation meldet nach außen nur Events** (Ringpuffer aus Typed Arrays: `typ, x, y, param`), z. B. `ENEMY_KILLED`, `GRAZE`, `PLAYER_HIT`, `BOMB`. Audio, Screen Shake und Partikel hängen an diesen Events. Es gibt keine Callbacks und keine Closures.
- **Der Renderer** liest den Zustand nur und schreibt nie hinein.

### 2.2 Determinismus (kostet jetzt nichts, bringt später viel)

- Logik nur in **ganzen Ticks**, Zeitangaben in den Daten werden beim Laden in Ticks umgerechnet.
- **Kein `Math.random()` in der Simulation**, sondern ein eigener seeded RNG (`core/rng.ts`, z. B. mulberry32). Optische Zufälle (Partikel) bekommen einen eigenen zweiten RNG.
- Gleicher Seed + gleiche Eingaben pro Tick = gleicher Spielverlauf. Darauf bauen Replays, der Übungsmodus und reproduzierbare Bug-Reports auf.

### 2.3 Game Loop

```ts
// Pseudocode core/loop.ts
onFrame(now):
  frameDt = min(now - last, 250ms)        // Schutz vor „Spiral of Death“
  if (!paused) acc += frameDt
  steps = 0
  while (acc >= TICK && steps < 8):        // TICK = 1/120 s
    input.latchTick()                       // Tasten-Flanken übernehmen
    sim.step()                              // speichert vorher prevX/prevY
    acc -= TICK; steps++
  render(alpha = acc / TICK)
```

- **Hitstop** läuft in der Simulation (`world.freezeTicks`), nicht über Zeitskalierung: Gegner und Bullets stehen still, Partikel laufen weiter. So bleibt der Hitstop deterministisch.
- **Auto-Pause** bei `visibilitychange` und `blur`. Wer im Bullet Hell den Tab wechselt, darf nicht sterben.
- **Input:** Tastendruck-Events setzen Flags, die erst beim nächsten Tick verbraucht werden. Ein kurzer Tipp auf die Bombe zwischen zwei Ticks geht so nie verloren. Bewegung wird pro Tick als Zustand gelesen.
- **Latenz:** Die Darstellung folgt direkt auf den letzten Tick im selben Frame, es gibt keine zusätzliche Pufferung.

### 2.4 Datenhaltung: dichte Structure-of-Arrays

Für Bullets, Items und Partikel gibt es je einen Store mit fester Kapazität:

```ts
class BulletStore {           // einmal beim Start allokiert
  count = 0
  x, y, prevX, prevY, vx, vy  : Float32Array(CAP)
  accel, angVel, radius       : Float32Array(CAP)
  kind, owner, flags, age     : Uint16Array / Uint8Array(CAP)
}
```

- **Dicht gepackt mit Swap-Remove:** Beim Entfernen rückt der letzte Eintrag in die Lücke. Die Iteration läuft dann einfach über `0..count`, ohne Free-List und ohne Lücken-Checks. Bullets haben keine Identität, die Reihenfolge ist also egal.
- **Verhalten über `kind`** (kleiner `switch`: gerade, beschleunigend, kurvend, verzögert zielend), nicht über Funktionsobjekte pro Bullet.
- **Gegner** (max. ~64 gleichzeitig) sind vorab allokierte Objekte in einem Pool. Sie sind wenige und komplex, hier ist Lesbarkeit wichtiger als SoA.
- Kapazitäten: 8.192 Gegner-Bullets, 512 eigene Schüsse, 2.048 Partikel, 1.024 Items. Die Auslastung zeigt das F3-Overlay an.

### 2.5 Kollision: einfacher als gedacht

- **Gegner-Bullets gegen Spieler:** Es gibt nur **einen** Spieler, also eine Schleife über alle Bullets mit Abstandsquadrat. Treffer- und Graze-Test laufen in derselben Schleife. Das ist O(n) und bei 8.000 Bullets trivial (gemessen: 8.127 Bullets ≈ 0,16 ms Sim für 2 Ticks). **Ein Spatial Grid ist hier unnötig.**
- **Eigene Schüsse gegen Gegner:** ~150 × ~40 Paare, Brute Force reicht.
- Ein Grid kommt erst, wenn das Profiling es verlangt (wahrscheinlich nie).

### 2.6 Patterns und Emitter

- Ein **Pattern** ist eine reine Funktion `fire(world, emitter, shotIndex)`. Sie spawnt Bullets anhand von Parametern (Anzahl, Winkel, Streuung, Tempo, Lücke, Farbe).
- Ein **Emitter** ist ein gepooltes Objekt mit eigenem Takt: hängt an einem Gegner (oder Boss-Teil), hat Pattern-ID, Parameter, Startverzögerung, Intervall, Wiederholungen und Rotation pro Schuss. Er löst den Takt und die Schonzeit aus, das Pattern definiert nur die Form.
- Bibliothek Phase 1: `aimed` (Salve), `fan` (Fächer), `wave` (Sinus-Welle), `wall` (Wand mit Lücke, Lücke zufällig oder auf den Spieler gerichtet), `ring` (sparsam), `stream` (gezielter Strom).
- **Pattern-Farbe nach Rolle:** Rot = gezielt, Pink = Fächer/Wellen, Violett = Wände und Ringe. Gleichzeitige Patterns sind so automatisch unterscheidbar.

### 2.7 Gegner, Bosse, Stages: alles Daten

```ts
// Gegnertyp (Daten)
{ id: 'gunner', hp: 12, radius: 8, sprite: 'gunner', score: 300,
  role: 'pressure', emitters: [{ pattern: 'aimed', every: 1.2, count: 3 }] }

// Stage-Zeitleiste (Daten)
[ { t: 2.0,  spawn: 'popcorn', n: 6, from: 'right', path: 'sine', y: 0.3, gap: 0.15 },
  { t: 14.0, spawn: 'gunner',  n: 2, path: 'enterStopLeave', y: [0.25, 0.75] },
  { t: 40.0, boss: 'freighter', blocking: true },
  { t: 50.0, bg: 'refinery' },
  { t: 85.0, warning: true },
  { t: 89.0, boss: 'platform', blocking: true } ]   // schematisch, echte Daten in data/stage1.ts
```

- **Pfade** sind parametrische Funktionen per ID: `linear`, `sine`, `enterStopLeave`, `arc`, `bezier`. Gegner, die ihre Zeit überleben, fliegen ab.
- **Boss = Phasenliste:** pro Phase HP, Bewegung, Emitter und ein Zeitlimit. Beim Phasenwechsel werden die Bullets zu Punkten, es gibt einen Blitz und 1 s Pause. Boss-Teile (Geschütze) sind normale Gegner mit Eltern-Verknüpfung, damit sie auch einzeln zerstörbar sind.
- `blocking: true` hält die Zeitleiste an, bis der Boss tot oder abgezogen ist.
- **Debug-Sprünge:** Mit `?t=180` oder Ziffern-Tasten startet man direkt an einer Zeitmarke. Vite-HMR lädt Stage-Daten neu. Ohne Sprung zum Boss ist Boss-Design zäh.

### 2.8 Rendering (PixiJS v8)

- **Interne Welt 384×216, Darstellung in voller Auflösung:** Die Spielwelt liegt in einem Container, der ganzzahlig skaliert wird (×5 auf 1080p). Texturen nutzen `scaleMode: 'nearest'`, die Pixel bleiben also scharf. Positionen werden **nicht** auf ganze Spielpixel gerundet. So bewegt sich alles in Subpixel-Schritten und wirkt trotz Pixel-Look butterweich. (Echtes Rendern in 384×216 würde jede Bewegung in 5-px-Sprüngen zeigen.)
- Bullets, Items und Partikel laufen über den **`ParticleContainer`** von v8 mit vorab erzeugten `Particle`-Objekten (eins pro Store-Slot). Pro Frame werden nur Position und Textur synchronisiert, unbenutzte Slots ausgeblendet.
- **Ebenen (unten → oben):** Parallax → Boss/Gegner → eigene Schüsse → Explosionen/Partikel → Items → Spieler → **Gegner-Bullets** → **Hitbox-Punkt** → HUD → Overlays (Warnung, Pause, F3).
- Bullet-Grafiken entstehen beim Start per Code in der Palette (heller Kern, dunkler Rand, Glow) und werden in einen Atlas gebacken.
- **Screen Shake** verschiebt nur den Welt-Container um ganze Pixel und klingt schnell ab. Er ist im Optionsmenü abschaltbar.

### 2.9 Audio

- Alle SFX werden zur Laufzeit synthetisiert (`audio/synth.ts`) und als `AudioBuffer` gehalten, die Wiedergabe läuft über eine Bus-Struktur (Master → Musik / SFX).
- **Stimmenbegrenzung pro Sound** (z. B. Explosion max. 6 gleichzeitig, Graze max. 1 alle 50 ms). Sonst übersteuert der Mix bei 30 Schüssen/s sofort.
- Das Dauerfeuer ist **ein geloopter Sound** solange die Taste gehalten wird, plus ein leiser Transient pro Salve, nicht 30 Einzelsounds pro Sekunde.
- Es gibt keine Audiodateien (außer optionaler Vertonung, siehe `docs/status.md`); die Musik kommt aus `audio/music.ts`.

### 2.10 Barrierefreiheit (Pflicht, nicht optional)

- **Blitz-Reduktion:** Der grelle Boss-Blitz und das Treffer-Aufblitzen sind abschwächbar. Großflächige Vollbild-Blitze maximal 3 pro Sekunde (Photosensitivitäts-Richtlinie).
- Screen Shake abschaltbar, Lautstärke getrennt einstellbar, Tasten frei belegbar.

---

## 3. Ordnerstruktur

```
src/
  main.ts    Bootstrapping, Loop, Auto-Pause
  core/      loop, input, rng, events (Ringpuffer)
  sim/       world, tuning, player, bullets, enemies (inkl. Boss-Logik), patterns, paths, beams,
             moments, tricks, heir, scoring, stage-runner, replay, bot, stress, defs, Proben (*.test.ts)
  data/      stage1–4, stages, enemies, ships, upgrades, moments, rush, scenery, dialogue/
  render/    renderer, atlas, sprites, pixels, palette, parallax, scenery, effects, beams, moments, wrecks
  audio/     audio, synth, music
  ui/        ui (Szenen, Menüs), hud, screens, font, save, touch, dialogue, achievements, daily,
             ghost, wrecks, choir, retry, scorecard, score-tags, replay-file, debug (F3)
  i18n/      de, en
```

Die Pattern-Bibliothek ist eine Datei `sim/patterns.ts` (ein `switch` über die Pattern-ID, neben den oben genannten auch `spokes` und `beam`), damit dieselben Determinismus-Regeln greifen. Kollision liegt in `sim/world.ts` und `sim/bullets.ts`. Die Datenformate stehen in `sim/defs.ts`, die Modul-Schnittstellen in `docs/contracts.md`.

---

## 4. Auswirkung auf die Phase-1-Reihenfolge (historisch, umgesetzt)

1. Setup + F3-Overlay
2. Loop + Input + Auto-Pause
3. **Bullet-Stores + Renderer + Stresstest** (vor dem Spieler, weil alles darauf aufbaut)
4. Spieler inkl. Fokus, Hitbox, Graze, Bombe, Death-Bomb
5. Emitter + Pattern-Bibliothek (Testszene: Patterns per Taste durchschalten)
6. Gegner, Pfade, Schonzeit, Treffer-Feedback, Bullet-Cancel
7. Stage-Runner + Debug-Sprünge + Stage 1 mit beiden Bossen
8. Gamefeel + Scoring + Event-getriebenes Audio
9. Title, HUD, Ergebnisbildschirm, Sofort-Neustart, Platzhalter-Musik

---

## Quellen

- [Boghog's bullet hell shmup 101 (Shmups Wiki)](https://shmups.wiki/library/Boghog's_bullet_hell_shmup_101) – zentrierte Hitbox, dicke Spielerschüsse
- [The Anatomy of a Shmup (Game Developer)](https://gamedeveloper.com/design/the-anatomy-of-a-shmup) – sichtbare Hitbox, Zickzack-Leveldesign
- [The 1-Pixel Collision Box](https://significant-bits.com/the-1-pixel-collision-box) – Hitbox-Größe und Wahrnehmung
- [Sparen's Danmaku Design Studio](https://sparen.github.io/ph3tutorials/ddsga2.html) – Pattern-Theorie
- [Video Game Boss Design for Shmups (Game Developer)](https://gamedeveloper.com/design/video-game-boss-design-for-shmups) – Boss-Dynamik, auf Stage zugeschnitten
- [Level design patterns in 2D games](https://cxong.github.io/2019/10/level-design-patterns-in-2d-games) – Spannung vor dem Boss senken
- [What makes a great scoring system (itch.io)](https://itch.io/blog/810141/what-makes-a-great-scoring-system-lessons-from-the-arcade) – Risiko belohnen, Fehler nicht übermäßig bestrafen
- [shmups.system11.org: Chaining-Diskussion](https://shmups.system11.org/viewtopic.php?p=638910) – lange Ketten, die ein Fehler komplett ruiniert, frustrieren
- [Fix-your-timestep-Diskussion (gamedev.net)](https://gamedev.net/forums/topic/691776-fix-your-timestep) – Accumulator, Interpolation, Begrenzung der Schritte pro Frame
