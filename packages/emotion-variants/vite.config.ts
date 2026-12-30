import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/index.ts'],
    format: ['cjs', 'esm'],
    dts: {
      sourcemap: false,
    },
    sourcemap: true,
    fixedExtension: false,
    minify: true,
    publint: true,
    attw: true,
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      reporter: [
        'text',
        [
          'lcov',
          {
            projectRoot: fileURLToPath(new URL('../..', import.meta.url)),
          },
        ],
      ],
    },
  },
});
