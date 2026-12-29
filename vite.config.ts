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
    ignorePatterns: ['**/routeTree.gen.ts'],
    plugins: ['typescript', 'unicorn', 'oxc', 'import'],
    jsPlugins: [
      {
        name: 'vite-plus',
        specifier: 'vite-plus/oxlint-plugin',
      },
      {
        name: '@stylistic',
        specifier: '@stylistic/eslint-plugin',
      },
    ],
    options: {
      reportUnusedDisableDirectives: 'error',
      typeAware: true,
      typeCheck: true,
    },
    rules: {
      '@stylistic/padding-line-between-statements': [
        'error',
        {
          blankLine: 'always',
          prev: '*',
          next: ['if', 'for', 'while', 'do', 'switch', 'try', 'throw', 'return'],
        },
        {
          blankLine: 'always',
          prev: 'block-like',
          next: '*',
        },
        {
          blankLine: 'always',
          prev: [
            'multiline-const',
            'multiline-let',
            'multiline-expression',
            'class',
            'interface',
            'type',
          ],
          next: '*',
        },
        {
          blankLine: 'always',
          prev: '*',
          next: [
            'multiline-const',
            'multiline-let',
            'multiline-expression',
            'class',
            'interface',
            'type',
            'function',
          ],
        },
      ],
      '@stylistic/object-curly-newline': [
        'error',
        {
          ObjectExpression: {
            minProperties: 1,
          },
        },
      ],
      'array-callback-return': 'error',
      curly: ['error', 'all'],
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
      'import/newline-after-import': 'error',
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
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  group: ['@emotion/css', '@emotion/css/*'],
                  message:
                    'Users pass their own `css` through `createClassName(css)`. Take it as a parameter instead of importing it.',
                },
              ],
            },
          ],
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
          'typescript/unbound-method': 'off',
        },
      },
    ],
  },
  staged: {
    '*.{js,jsx,mjs,cjs,ts,tsx,mts,json,css}': 'vp check --fix',
  },
});
