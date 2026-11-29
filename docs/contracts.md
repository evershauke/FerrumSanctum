# Modul-Verträge (Sim ↔ Render ↔ Audio ↔ UI)

Gilt zusätzlich zu `CLAUDE.md` und `docs/architecture.md`. Hier steht, über welche Schnittstellen die Module reden.

## Frame-Ablauf (`src/main.ts`)

```
Loop-Tick (120 Hz, nur Szene "game" und nicht pausiert):
  input.latchTick(); world.step(input)
Render (pro Bildschirm-Frame, dtMs = echte Frame-Zeit, 0 wenn pausiert):
  renderer.consume(world.events)     // Partikel, Shake, Blitze, Popups
  audio.handle(world.events, world)  // SFX, Musikwechsel über world.music
  ui.update(world, dtMs)             // HUD, Screens
  world.events.clear()
  renderer.draw(world, alpha, dtMs)
```

Ohne laufendes Spiel (Titel) wird `renderer.draw(null, 0, dtMs)` aufgerufen (Hintergrund läuft als Attract-Szene).

## Simulation (`src/sim/`, nur lesen!)

Render, Audio und UI **lesen** den `World`-Zustand und schreiben nie hinein. Ausnahmen, die nur `main.ts`/UI aufrufen:
`new World(seed)`, `world.startStage(i, startS)`, `world.offerUpgrades(out)`, `world.chooseUpgrade(id)`, `world.continueRun()`.

Wichtige Felder:

| Feld | Bedeutung |
|---|---|
| `world.state` | `'play' \| 'clear' \| 'gameover'` |
| `world.player` | `x,y,px,py` (interpolieren!), `focusT` 0..1, `tilt` −1..1, `firing`, `lives`, `bombs`, `maxBombs`, `invuln` (Ticks, >0 = blinken), `hitTimer` (>0 = gerade getroffen), `respawn`, `bombTicks` (>0 = Bombe aktiv), `dead`, `level` 0..3 (Ausbaustufe), `drones` 0..2, `shield`/`shieldMax` |
| `world.enemyBullets` | SoA-Store `x,y,px,py,kind,age,count`; `kind = size*3 + color` (size 0..2 → Radius 2/3/5 px, color 0 rot, 1 pink, 2 violett) |
| `world.playerShots` | SoA-Store, `kind`: 0 normal, 1 Fokus, 2 Drohne |
| `world.items` | SoA-Store der Punkte-Items, `age` |
| `world.enemies` | Pool, nur `active` zeichnen: `x,y,px,py`, `def.sprite`, `def.radius`, `flash` (Ticks, >0 = weiß blitzen + wackeln), `glow` 0..1 (Telegraphing), `invuln`, `isBoss`, `hp`, `maxHp`, `phase`, `phaseTimeLeft` |
| `world.boss` | aktiver Boss oder `null`; `def.boss.name`, `def.boss.phases[i].name/hp`, `phase`, `hp`, `maxHp`, `phaseTimeLeft` |
| `world.scoring` | `score`, `mult` 1..8, `maxMult`, `grazes`, `kills` |
| `world.bg`, `world.music` | Hintergrund- und Musik-ID, vom Stage-Skript gesetzt |
| `world.banner`, `world.bannerTicks`, `world.bannerWarning` | Schriftzug (Stage-Name, Warnung) |
| `world.result` | `StageResult` nach Stage-Ende |
| `world.stageIndex`, `world.stage.seconds`, `world.continues` | |

Events: `src/core/events.ts` (`Ev.*`, Bedeutung von `a` steht dort).

## IDs

- **Hintergründe:** `forge`, `refinery` (S1) · `wreckfield`, `wreck_core` (S2) · `asteroids`, `fortress` (S3) · `cathedral_hull`, `cathedral_nave` (S4)
- **Musik:** `title`, `stage1..4`, `boss1..4`, `results`, `gameover`, `none` (Stille)
- **Sprites:** S1 `mite`, `gunner`, `censer`, `chorister`, `reliquary`, Bosse `freighter`, `platform` · S2 `wraith`, `lancer`, `bulwark`, Bosse `frigate`, `battlecruiser` · S3 `rock`, `turret`, `sentinel`, Bosse `siege`, `core` · S4 `seraph`, `gargoyle`, `templar`, Bosse `warden`, `pontifex`. Unbekannte IDs → generischer Platzhalter nach Radius.

## Renderer (`src/render/`)

```ts
class Renderer {
  constructor(app: Application)
  readonly ui: Container          // oberste Ebene in Spielpixeln 384×216, wird nicht geschüttelt
  options: { shake: boolean; reduceFlash: boolean }
  consume(ev: EventQueue): void
  draw(w: World | null, alpha: number, dtMs: number): void
}
```

## Audio (`src/audio/`)

```ts
class AudioEngine {
  unlock(): void                  // bei der ersten Nutzeraktion (Press Start)
  handle(ev: EventQueue, w: World | null): void   // SFX, Dauerfeuer-Loop über w.player.firing, Musik über w.music
  playMusic(id: string): void     // für Menüs (title, results, gameover)
  ui(kind: 'move' | 'select' | 'back'): void      // Menü-Sounds
  setPaused(p: boolean): void
  volumes: { master: number; music: number; sfx: number }  // 0..1, wirkt sofort über applyVolumes()
  applyVolumes(): void
}
```

## UI (`src/ui/`)

Zeichnet HUD und alle Screens in `renderer.ui` mit eigener Pixel-Schrift. Besitzt die Szenensteuerung
(Title → Game → Pause/Results/Upgrade/GameOver → …), Einstellungen und Highscores (`localStorage`).
