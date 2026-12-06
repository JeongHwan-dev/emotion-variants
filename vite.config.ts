import { defineConfig } from 'vite-plus';

export default defineConfig({
  fmt: {
    ignorePatterns: ['**/*.md', '**/*.mdx', '**/*.yml', '**/*.yaml', '**/*.html'],
    printWidth: 100,
    singleQuote: true,
  },
  lint: {
    jsPlugins: [
      {
        name: 'vite-plus',
        specifier: 'vite-plus/oxlint-plugin',
      },
    ],
    rules: {
      'typescript/no-explicit-any': 'error',
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    overrides: [
      {
        files: ['tests/**/*.ts', 'tests/**/*.tsx'],
        rules: {
          'typescript/no-explicit-any': 'off',
        },
      },
    ],
  },
  pack: {
    entry: ['src/index.ts'],
    format: ['cjs', 'esm'],
    dts: {
      sourcemap: false,
    },
    sourcemap: true,
    fixedExtension: false,
    minify: true,
  },
  staged: {
    '*.{js,jsx,mjs,cjs,ts,tsx,mts,json,css}': 'vp check --fix',
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'dist/', 'tests/', 'examples/'],
    },
  },
});
