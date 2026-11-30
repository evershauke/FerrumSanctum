// @ts-expect-error no @types/node (not worth a dependency); Vite runs this file in Node
import { execSync } from 'node:child_process';
import { defineConfig } from 'vitest/config';

/** Counts up by itself: number of commits and date of the newest one. Needs the full history (CI: fetch-depth 0). */
function version(): string {
  try {
    const git = (args: string): string => execSync('git ' + args).toString().trim();
    return 'V' + git('rev-list --count HEAD') + ' · ' + git('log -1 --format=%cs');
  } catch {
    return 'DEV';
  }
}

// GitHub Pages serves the site under /<repo>/.
export default defineConfig({
  base: '/FerrumSanctum/',
  define: { __VERSION__: JSON.stringify(version()) },
  // Agent worktrees are full copies of the repo; their tests must not run from here.
  test: { exclude: ['**/node_modules/**', '**/dist/**', '.claude/worktrees/**'] },
});
