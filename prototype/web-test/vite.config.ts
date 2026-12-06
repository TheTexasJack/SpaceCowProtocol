import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };

// Art lives at the repository root in art/source/, two folders up from here.
const repoRoot = fileURLToPath(new URL('../..', import.meta.url));

export default defineConfig({
  // Relative paths, so the built page works from any folder or host.
  base: './',
  define: {
    // The on-screen version comes from package.json.  Bump it there on every change.
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: {
    fs: { allow: [repoRoot] },
  },
  build: {
    target: 'es2022',
    // Phaser is about 1.4 MB minified.  That is expected, so quiet the size warning.
    chunkSizeWarningLimit: 2000,
  },
});
