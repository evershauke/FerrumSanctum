import { defineConfig } from 'vitest/config';

// GitHub Pages serves the site under /<repo>/.
export default defineConfig({
  base: '/FerrumSanctum/',
  // Agent worktrees are full copies of the repo; their tests must not run from here.
  test: { exclude: ['**/node_modules/**', '**/dist/**', '.claude/worktrees/**'] },
});
