import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/cli.ts', 'src/transforms/*.ts'],
    format: ['cjs'],
    platform: 'node',
    dts: false,
  },
  test: {
    environment: 'node',
  },
});
