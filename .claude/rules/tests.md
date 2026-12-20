---
paths:
  - "packages/emotion-variants/tests/**"
---

# Tests

- Runtime behavior goes in `packages/emotion-variants/tests/ev.test.ts`. Type inference goes in `packages/emotion-variants/tests/types.test.ts` and uses `expectTypeOf`.
- A change to public behavior updates both files.
- Import from `../src/ev` and `../src/types`, and build class names with `createClassName(css)` using `css` from `@emotion/css`.
- Name `describe` blocks as `'<api> - <area>'`, for example `'ev - Slots'` or `'createEv - responsive variants'`. Name `it` blocks as lowercase sentences, for example `'applies base styles only'`.
- Cover the edge cases: empty variants, boolean variants, compound variants, and missing default variants.
- Run one file with `pnpm --filter emotion-variants test tests/ev.test.ts`.
