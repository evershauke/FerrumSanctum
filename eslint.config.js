import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', '.claude/worktrees'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // The simulation must stay headless and deterministic.
    files: ['src/sim/**/*.ts', 'src/data/**/*.ts'],
    ignores: ['src/**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['pixi.js', 'pixi.js/*'], message: 'sim/ darf PixiJS nicht importieren.' },
          { group: ['**/render/**', '**/ui/**', '**/audio/**'], message: 'sim/ darf nur core/ und sim/ importieren.' },
        ],
      }],
      'no-restricted-properties': ['error',
        { object: 'Math', property: 'random', message: 'In sim/ nur den seeded RNG aus core/rng.ts verwenden.' },
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'performance'],
    },
  },
);
