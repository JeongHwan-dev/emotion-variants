# emotion-variants

Type-safe variant API for Emotion, with slots, extend, and responsive variants.

## Commands

```bash
pnpm build          # vp pack (tsdown) -> packages/*/dist/
pnpm test           # vp test run (Vitest)
pnpm check          # vp check: Oxfmt + Oxlint + type check (check:fix to write)
pnpm knip           # unused files, exports, dependencies
pnpm sherif         # consistent package.json across the workspace
pnpm docs:dev       # build the library, then run the docs site
pnpm changeset      # add a changeset for a published change
```

## Done criteria

A change is done when `pnpm check`, `pnpm test`, `pnpm knip`, and `pnpm sherif` all pass.

## Architecture

- pnpm workspace with two published packages: the library in `packages/emotion-variants/` and the codemod CLI `@emotion-variants/codemods` in `packages/codemods/`. The workspace also holds `docs/` (TanStack Start + Fumadocs site, five locales) and `examples/design-system/` (Vite + Storybook).
- In `packages/emotion-variants/`, `src/ev.ts` holds the implementation, `src/types.ts` holds every public type, and `src/index.ts` is the only entry point.
- `vp pack` (tsdown) builds ESM (`.js`) and CJS (`.cjs`) with type definitions.
- The root `vite.config.ts` holds the `lint`, `fmt`, and `staged` config for the whole repo. Each package's own `vite.config.ts` holds `pack` and `test`. Git hooks live in `.vite-hooks/`.
- Root scripts delegate to the packages, so every command above runs from the repo root.
- The library has no runtime dependencies. Its only peer dependency is `@emotion/react ^11`.
- In `packages/codemods/`, `src/cli.ts` is the `bin` entry and each file in `src/transforms/` is one jscodeshift transform, built to CJS because jscodeshift loads transforms with `require`. Transform tests are inline input and output strings in `tests/`. `tests/cli.test.ts` runs the built `dist/cli.cjs`, so this package's `test` script packs first.
- The repo develops on Node 26 (`.nvmrc`) and TypeScript 7, but the published packages support Node 22, TypeScript 5.0, and `@emotion/react@11.0.0`. Only CI checks these floors (`.github/workflows/ci.yml`), so write `packages/*/src` against Node 22 APIs and type syntax that TypeScript 5.0 parses.
- `docs/` and `examples/design-system/` resolve `emotion-variants` to `packages/emotion-variants/src/index.ts` through tsconfig `paths`, so a public API change reaches them without a build.
- `plugin/` is the agent plugin for Claude Code and Codex. It holds two hand-written skills in `plugin/skills/` and is not an npm package. `.claude-plugin/marketplace.json` and `.agents/plugins/marketplace.json` at the repo root list it.
- Tests live in `packages/emotion-variants/tests/`, not next to the source: `ev.test.ts` for runtime behavior, `types.test.ts` for type inference.

## Conventions

- Never import `@emotion/css` in `packages/emotion-variants/src`. Users pass their own `css` function through `createClassName(css)`.
- Named exports only, except the transforms in `packages/codemods/src/transforms/`, which jscodeshift loads through a default export. Import types with `import type`.
- The library declares `sideEffects: false`. Define each export directly instead of computing it with a top-level call, so a bundler can drop the ones an app does not import.
- Change a public API in this order: `src/types.ts`, `src/ev.ts`, `src/index.ts`, `tests/` (all in `packages/emotion-variants/`), then `docs/`.
- Prefix thrown error messages with `[emotion-variants]`.
- A change to the flags, output, or exit codes of the `packages/codemods` CLI also updates `plugin/skills/emotion-variants-codemod/SKILL.md`. A public API change that adds or removes a rule or pattern also updates `plugin/skills/emotion-variants/SKILL.md`.
- A change to a package's `src/` or the published fields of its `package.json` needs a changeset file (`pnpm changeset`) in the same PR. Changes to `README.md`, the docs site, examples, CI, and tooling do not. A `README.md` change reaches npm with the next release.
- A changeset names the package it changes: `emotion-variants` or `@emotion-variants/codemods`.
- The first line of a changeset is the commit header of the change (`type(scope): subject`, the same as the PR title). Details, lists, and code snippets go below it as a description, after a blank line. `CONTRIBUTING.md` has an example.
- Commits follow `type(scope): subject` with a required scope and a lowercase imperative English subject. Branches are named `type/short-topic` and PRs target `main`.

Path-scoped rules in `.claude/rules/` add detail for the library's `src/` and `tests/`, and for `docs/content/`.

## Agents & Skills

- `.claude/skills/commit`, `branch`, `pr`: the git workflow for this repo. Each one shows a draft and waits for approval before it acts.
- `.claude/agents/code-reviewer`: read-only review of the current branch against the conventions above.
- `.claude/agents/doc-writer`: writes and fixes TSDoc without touching code.
