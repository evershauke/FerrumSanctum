# Ferrum Sanctum

Horizontal scrollender Bullet-Hell-Shooter im Pixel-Retro-Look mit eigenem Grimdark-Gothic-Sci-Fi-Setting.
Läuft im Browser (TypeScript, Vite, PixiJS v8). Grafik, Soundeffekte und Musik entstehen im Code.

**Spielen:** https://evershauke.github.io/FerrumSanctum/

```sh
npm install
npm run dev      # http://localhost:5173/FerrumSanctum/
npm test         # Vitest (Simulation, Loop, UI-Logik)
npm run lint     # ESLint (u. a.: sim/ ohne Pixi, DOM, Math.random)
npm run build    # Typecheck + Lint + Tests + Build (muss vor jedem Merge grün sein)
```

## Inhalt

- **Kampagne:** 4 Stages mit Mid-Boss (2 Phasen) und End-Boss (3 Phasen). Ein Lauf dauert rund 14 Minuten (Bot-Messung, Menschenzeiten geschätzt). Jede Stage hat eigene Gegner, einen besonderen Moment und eigene Boss-Tricks.
- **3 Schiffsklassen:** Pilger (flink, ein schneller Strahl, 3 Bomben), Zelot (3er-Fächer), Bastion (schwere Geschosse, langsam, mehr Panzerung).
- **Upgrades:** nach Stage 1–3 eines aus 3 Angeboten (insgesamt 6 Kombi-Pakete). Jede Wahl hebt das Schiff eine sichtbare Ausbaustufe an.
- **Überleben und Punkte:** Panzerung, Reparatur-Kreuze, Bombe mit Death-Bomb-Puffer, Graze mit Sühnepuls, Multiplikator bis ×8, Nahkampf-Bonus, Boss-Kugeln werden zu Punkten.
- **Modi:** Prüfung der Wächter (Boss-Rush), Tagesritus (Lauf des Tages), Übungsmodus ab Stage oder Bossphase, 2. Durchlauf nach einem sauberen Sieg, freiwillige Gelübde (Schiffswahl, Pfeil runter).
- **Wiederkommen:** Highscores, Bestwerte und 22 Erfolge, Replay des besten Laufs (als Datei speichern und laden), Geist des Bestlaufs, Wracks früherer Läufe, das Siegerschiff kehrt als Vorgänger zurück, Ergebnis zum Kopieren.
- **Story und Sprache:** Funksprüche und Boss-Dialoge je Klasse (Texte teils noch Platzhalter), Deutsch und Englisch.
- **Zugänglichkeit:** Lautstärken getrennt, Screen Shake und Blitze reduzierbar, Hintergrund dimmbar, Tasten frei belegbar.

## Steuerung (Standard, im Menü umbelegbar)

| Taste | Funktion |
|---|---|
| Pfeiltasten / WASD | Bewegen |
| Shift | Fokus: langsamer, Hitbox sichtbar, gebündelter stärkerer Schuss |
| Leertaste / J | Feuer. Auto-Feuer ist an, Halten = Feuerpause; bei ausgeschaltetem Auto-Feuer Halten = Dauerfeuer |
| K / X | Bombe |
| Esc | Pause |
| R | Neustart (Pause, Game Over, Sieg) |
| F3 | Debug-Anzeige (oder `?debug` in der Adresse) |

Gamepad ist optional. **Touch:** Ein Finger steuert relativ, dazu Knöpfe für Fokus, Bombe und Pause; in Menüs Tippen = OK, Wischen = Richtung.

## Debug

An die Adresse des Dev-Servers anhängen. Läufe über `stage`, `t` oder `stress` zählen als Übung.

- `?stage=N&t=SEK&cls=C`: Stage N ab Sekunde SEK (C: 0 Pilger, 2 Bastion, 1 = zuletzt gewähltes Schiff; ohne `cls` Pilger).
- `?stage=N&boss=K&phase=P&cls=C`: direkt in eine Bossphase (K 1 = Mid-, 2 = End-Boss).
- Zusätze: `&vows=1..7` (Gelübde), `&heir` (Vorgänger, mit `?stage=4&boss=2&phase=4`), `&wreck=SEK` (Wrack), `&ending` (Abspann, mit `?stage=4`).
- `?daily` (Tagesritus), `?hz=60` (langsameren Monitor nachstellen), `?stress` (Bullet-Stresstest, `+`/`-`).

Bot-Proben (laufen nur mit gesetzter Variable): `<VAR> npx vitest run src/sim/<Datei> --silent=false`

| Variable | Datei | Zweck |
|---|---|---|
| `VITE_PROBE=<Stage>` | `probe.test.ts` | Verlauf einer Stage |
| `VITE_DODGE=15` | `dodge.test.ts` | Ist jede Stage ausweichbar? |
| `VITE_CURVE=1` | `curve.test.ts` | Schwierigkeitskurve |
| `VITE_RUNTIME=12` | `runtime.test.ts` | Länge eines ganzen Laufs |
| `VITE_VERIFY=2` | `verify.test.ts` | Ganze Läufe als Replay nachspielen (exakter Punktestand) |

## Dokumente

| Datei | Inhalt |
|---|---|
| `CLAUDE.md` | Kurzfassung und harte Regeln |
| `docs/design.md` | Design |
| `docs/architecture.md`, `docs/contracts.md` | Aufbau, Gameplay Loop, Modul-Schnittstellen |
| `docs/status.md` | Was gebaut ist, Messwerte |
| `docs/playtest-todo.md` | Was nur ein Mensch prüfen kann |
| `docs/review-criteria.md` | Bewertungskriterien und Verlauf |
| `docs/story.md`, `docs/t1-texte.md` | Story-Bibel, Textentwurf zur Freigabe |
| `docs/feature-ideen.md` | Ideen mit Status |
| `CREDITS.md` | Lizenzen |

## Deployment

Jeder Push auf `main` baut und veröffentlicht per GitHub Action auf GitHub Pages (Repo-Einstellung: Pages → Source: *GitHub Actions*).
