# Ferrum Sanctum

Horizontal scrollender Bullet-Hell-Shooter im Pixel-Retro-Look (TypeScript, Vite, PixiJS v8).
Design: `docs/design.md`, Architektur: `docs/architecture.md`.

```bash
npm install
npm run dev      # http://localhost:5173/FerrumSanctum/
npm test         # Vitest
npm run lint     # ESLint
npm run build    # Typecheck + Lint + Tests + Build nach dist/
```

**Inhalt:** 4 Stages mit je Mid- und End-Boss (mehrphasig), Upgrade-Wahl nach Stage 1–3 mit sichtbaren Schiffsstufen,
Grazing/Kill-Ketten-Multiplikator, Bomben mit Death-Bomb-Puffer, prozedurale Grafik und Musik/Sounds, Highscores,
Übungsmodus, Einstellungen, Tastenbelegung und Gamepad.

**Steuerung:** Pfeiltasten/WASD bewegen, Shift Fokus, J/Z/Y Feuer, K/X Bombe, Esc Pause, R Neustart (in Pause/Game Over), F3 Debug-Overlay.
Tasten sind im Menü umbelegbar.

**Debug:** `?stage=N&t=SEK` springt in Stage N (0-basiert) zur Sekunde SEK, `?stress` startet den Bullet-Stresstest
(`+` / `-` ändert die Anzahl der Emitter). Balancing-Probe: `VITE_PROBE=<stage> npx vitest run src/sim/probe.test.ts --silent=false`.

Deployment läuft per GitHub Action auf GitHub Pages (Repo-Einstellung *Pages → Source: GitHub Actions*).
