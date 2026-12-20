# emotion-variants

Type-safe variant API for Emotion, with slots, extend, and responsive variants.

## Commands

```bash
pnpm build          # vp pack (tsdown) -> dist/
pnpm test           # vp test run (Vitest)
pnpm test:types     # tsc --noEmit (src + tests)
pnpm check          # vp check: Oxfmt + Oxlint (check:fix to write)
pnpm knip           # unused files, exports, dependencies
pnpm docs:dev       # build the library, then run the docs site
pnpm changeset      # add a changeset for a published change
```

## Done criteria

A change is done when `pnpm test:types`, `pnpm check`, `pnpm test`, and `pnpm knip` all pass.

## Architecture

- Single published package at the repo root, inside a pnpm workspace that also holds `docs/` (TanStack Start + Fumadocs site, four locales) and `examples/design-system/` (Vite + Storybook).
- `src/ev.ts` holds the implementation, `src/types.ts` holds every public type, and `src/index.ts` is the only entry point.
- `vp pack` (tsdown) builds ESM (`.js`) and CJS (`.cjs`) with type definitions.
- `vite.config.ts` holds the `pack`, `test`, `lint`, `fmt`, and `staged` config. Git hooks live in `.vite-hooks/`.
- No runtime dependencies. The only peer dependency is `@emotion/react ^11`.
- Tests live in `tests/`, not next to the source: `ev.test.ts` for runtime behavior, `types.test.ts` for type inference.

## Conventions

- Never import `@emotion/css` in `src`. Users pass their own `css` function through `createClassName(css)`.
- Named exports only. Import types with `import type`.
- Change a public API in this order: `src/types.ts`, `src/ev.ts`, `src/index.ts`, `tests/`, `docs/`.
- Prefix thrown error messages with `[emotion-variants]`.
- A change to `src/` or the published fields of `package.json` needs a changeset file (`pnpm changeset`) in the same PR. Changes to `README.md`, the docs site, examples, CI, and tooling do not. A `README.md` change reaches npm with the next release.
- The first line of a changeset is the commit header of the change (`type(scope): subject`, the same as the PR title). Details, lists, and code snippets go below it as a description, after a blank line. `CONTRIBUTING.md` has an example.
- Commits follow `type(scope): subject` with a required scope and a lowercase imperative English subject. Branches are named `type/short-topic` and PRs target `main`.

Path-scoped rules in `.claude/rules/` add detail for `src/`, `tests/`, and `docs/content/`.

## Agents & Skills

- `.claude/skills/commit`, `branch`, `pr`: the git workflow for this repo. Each one shows a draft and waits for approval before it acts.
- `.claude/agents/code-reviewer`: read-only review of the current branch against the conventions above.
- `.claude/agents/doc-writer`: writes and fixes TSDoc without touching code.
