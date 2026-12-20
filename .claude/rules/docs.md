---
paths:
  - "docs/content/**"
---

# Documentation content

- Content lives in `docs/content/docs/<lang>/*.mdx` for `en`, `ko`, `ja`, and `zh`. Every locale has the same set of pages.
- Edit the same page in all four locales in one change. Adding, renaming, or removing a page also updates `meta.json` in each locale.
- `en` is the default locale and the source for translations. Translate prose and the comments inside code samples, and keep the code itself the same in every locale.
- Korean pages use the 해요체 register (`~해요`, `~예요`), never `~합니다`.
- Code samples match the current public API in `packages/emotion-variants/src/index.ts`. When an API changes, search all locales for the old name.
- `pnpm docs:build` runs the link checker. Run it after adding or renaming a page or heading.
