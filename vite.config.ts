// defineConfig comes from vitest/config, not vite: it is the one that knows
// about the `test` key below, so the config typechecks under `tsc --noEmit`.
import { defineConfig } from 'vitest/config';

// base './' is the whole GitHub Pages story.
//
// The site is served from https://<user>.github.io/<repo>/ — a subpath — and
// from http://localhost:5173/ in dev, which is not. An absolute '/assets/…'
// is correct in exactly one of those. Relative references are correct in
// both, so nothing here is configured per target and there is no environment
// variable naming the repository.
//
// The same rule is why the site never uses a router with absolute paths:
// every in-page link is a #fragment.
export default defineConfig({
  base: './',
  build: {
    // The whole site is one page and a few kB of behaviour; a chunk graph
    // would be ceremony. Inline anything small enough to save a round trip.
    assetsInlineLimit: 8192,
  },
  test: {
    // Vitest covers src/ only: the arithmetic a screenshot cannot see.
    // Layout is checked by eye, in the app — see the app-screenshots skill.
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
