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

**Steuerung:** Pfeiltasten/WASD bewegen, Shift Fokus, J/Z/Y Feuer, K/X Bombe, Esc Pause, F3 Debug-Overlay.
**Stresstest:** `+` / `-` ändert die Anzahl der Emitter.

Deployment läuft per GitHub Action auf GitHub Pages (Repo-Einstellung *Pages → Source: GitHub Actions*).
