import { defineConfig } from 'vite-plus';

export default defineConfig({
  fmt: {
    ignorePatterns: [
      '**/*.md',
      '**/*.mdx',
      '**/*.yml',
      '**/*.yaml',
      '**/*.html',
      '**/routeTree.gen.ts',
    ],
    printWidth: 100,
    singleQuote: true,
  },
  lint: {
    plugins: ['typescript', 'unicorn', 'oxc', 'import'],
    jsPlugins: [
      {
        name: 'vite-plus',
        specifier: 'vite-plus/oxlint-plugin',
      },
    ],
    options: {
      reportUnusedDisableDirectives: 'error',
    },
    rules: {
      'array-callback-return': 'error',
      eqeqeq: ['error', 'always'],
      'no-console': [
        'error',
        {
          allow: ['warn', 'error'],
        },
      ],
      'no-else-return': 'error',
      'no-implicit-coercion': 'error',
      'no-nested-ternary': 'error',
      'no-param-reassign': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-const': 'error',
      'prefer-template': 'error',
      'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
      'typescript/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports',
        },
      ],
      'typescript/no-explicit-any': 'error',
      'unicorn/no-array-for-each': 'error',
      'unicorn/prefer-object-from-entries': 'error',
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    overrides: [
      {
        files: ['packages/emotion-variants/src/**/*.ts'],
        plugins: ['jsdoc'],
        rules: {
          'jsdoc/check-tag-names': [
            'error',
            {
              definedTags: ['typeParam'],
            },
          ],
          'jsdoc/no-defaults': 'error',
          'jsdoc/require-param': 'error',
          'jsdoc/require-returns': 'error',
        },
      },
      {
        files: ['docs/scripts/**', 'packages/codemods/src/cli.ts'],
        rules: {
          'no-console': 'off',
        },
      },
      {
        files: ['packages/*/tests/**/*.ts', 'packages/*/tests/**/*.tsx'],
        rules: {
          'typescript/no-explicit-any': 'off',
        },
      },
    ],
  },
  staged: {
    '*.{js,jsx,mjs,cjs,ts,tsx,mts,json,css}': 'vp check --fix',
  },
});
