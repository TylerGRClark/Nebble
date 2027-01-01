import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset paths, so the build works from any folder on a static host.
  base: './',
  // Three.js is most of the bundle; warn only if it grows well past today.
  build: { chunkSizeWarningLimit: 700 },
  test: { include: ['tests/*.test.ts'] },
});
