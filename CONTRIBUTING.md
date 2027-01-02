# Contributing to emotion-variants

Thanks for your interest in contributing! Bug reports, docs fixes, and pull requests are all welcome.

For anything bigger than a small fix, please [open an issue](https://github.com/JeongHwan-dev/emotion-variants/issues) first so we can agree on the approach before you write code.

## Getting started

You need Node.js, pnpm, and [gitleaks](https://github.com/gitleaks/gitleaks#installation). CI runs on the Node.js version in `.nvmrc`, and `nvm install` picks the same one. The published packages still support Node.js 22, so do not use newer Node.js APIs in them. Install pnpm with `npm install -g pnpm`. It switches to the version pinned in the `packageManager` field of the root `package.json` by itself.

```bash
git clone https://github.com/<your-username>/emotion-variants.git
cd emotion-variants
pnpm install
```

`pnpm install` also sets up the git hooks in `.vite-hooks/`. Before a commit they scan the staged changes for secrets with gitleaks, format the staged files, and lint the commit message. A commit fails when gitleaks is not installed. Before a push they run `pnpm audit --audit-level high`, and a high-risk vulnerability in the dependencies blocks the push.

## Project layout

The repository is a pnpm workspace with two published packages: the library in `packages/emotion-variants/` and the codemod CLI in `packages/codemods/`.

| Path                                     | Contents                                                     |
| ---------------------------------------- | ------------------------------------------------------------ |
| `packages/emotion-variants/src/ev.ts`    | The implementation                                           |
| `packages/emotion-variants/src/types.ts` | Every public type                                            |
| `packages/emotion-variants/src/index.ts` | The only entry point                                         |
| `packages/emotion-variants/tests/`       | `ev.test.ts` for runtime behavior, `types.test.ts` for types |
| `packages/codemods/src/cli.ts`           | The `@emotion-variants/codemods` command                     |
| `packages/codemods/src/transforms/`      | One jscodeshift transform per file                           |
| `docs/`                                  | The docs site (TanStack Start + Fumadocs, five locales)      |
| `examples/design-system/`                | An example design system (Vite + Storybook)                  |

The library has no runtime dependencies. The only peer dependency is `@emotion/react`.

## Commands

Run these from the repository root.

```bash
pnpm build          # build ESM, CJS, and type definitions to dist/
pnpm test           # run the tests (Vitest)
pnpm check          # format, lint, and type check (check:fix to write)
pnpm knip           # find unused files, exports, and dependencies
pnpm sherif         # check that package.json files agree across the workspace
pnpm docs:dev       # build the library, then run the docs site
pnpm changeset      # add a changeset for a published change
```

## Coding conventions

- Never import `@emotion/css` in `packages/emotion-variants/src`. Users pass their own `css` function through `createClassName(css)`.
- Use named exports only, and import types with `import type`.
- Prefix thrown error messages with `[emotion-variants]`.
- Change a public API in this order: `src/types.ts`, `src/ev.ts`, `src/index.ts`, `tests/` (all in `packages/emotion-variants/`), then `docs/`.
- Cover runtime changes in `packages/emotion-variants/tests/ev.test.ts` and type inference changes in `tests/types.test.ts` next to it.

## Working on the docs

```bash
pnpm docs:dev     # start the docs dev server
pnpm docs:build   # prerender to docs/dist/client, then a link check
```

Pages live in `docs/content/docs/<lang>/`: `en` (English), `ko` (Korean), `ja` (Japanese), `zh` (Simplified Chinese), and `es` (Spanish).

- `en` is the source. Edit the same page in all five locales in one change.
- Adding, renaming, or removing a page also updates `meta.json` in each locale.
- Code samples must match the current public API, and stay the same in every locale. Only prose and code comments are translated.
- Run `pnpm docs:build` after adding or renaming a page or heading to catch broken links.

If you can't translate a page, open the pull request anyway and say so. We'll help fill in the rest.

## Commits and branches

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) and are checked by commitlint:

```
type(scope): subject
```

- The scope is required, for example `core`, `docs`, `ci`, or `deps`.
- Write the subject in lowercase imperative English, such as `fix(core): handle boolean default variants`.

Name branches `type/short-topic`, such as `feat/slots` or `fix/boolean-default-variant`.

## Pull requests

1. Branch from `main` and open the pull request against `main`.
2. Fill in the pull request template. A short briefing a reviewer can read in a minute is enough.
3. Make sure these pass locally. CI runs the same checks:

   ```bash
   pnpm check
   pnpm test
   pnpm knip
   pnpm sherif
   ```

4. Add a changeset if your change affects the published package (see below).

Pull requests are squash-merged, so the title becomes the commit on `main`. Use the same `type(scope): subject` format for it.

### CI on your pull request

Workflows on a pull request from a fork do not start by themselves. A maintainer looks over the diff and approves the run, and this happens again for each new push. Until then the checks show as waiting for approval, so there is nothing you need to fix.

Once approved, CI runs these:

| Check                            | What it does                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------ |
| `Check`                          | `pnpm check`, tests with coverage, build, `pnpm knip`, and `pnpm sherif`       |
| `TypeScript 5.0 to 6.0`          | Type checks the built type definitions with older TypeScript versions          |
| `Lowest @emotion/react`          | Runs the library tests against `@emotion/react@11.0.0`                         |
| `Codemods on Node 22 / 24`       | Runs the codemods tests on the supported Node.js versions                      |
| `Lint PR Title`                  | Checks the pull request title with commitlint                                  |
| `Publish Preview Packages`       | Publishes a preview of both packages, so the change can be installed and tried |
| `Report Compressed Size`, `Docs` | Run only when the library or the docs change                                   |

A pull request that only changes files the build and tests do not read, such as Markdown or the agent plugin, shows the CI jobs as skipped and can still be merged.

`Done` must pass before a pull request can be merged. It fails when `Check`, a `TypeScript` job, `Lowest @emotion/react`, or a `Codemods` job fails. A maintainer merges it, and that merge is the approval.

## Changesets and releases

This project uses [changesets](https://github.com/changesets/changesets) for versioning and the changelog.

A change to a package's `src/` or the published fields of its `package.json` needs a changeset in the same pull request. Changes to `README.md`, the docs site, examples, CI, and tooling don't. A `README.md` change reaches npm with the next release.

1. Run `pnpm changeset`, then pick the package and a bump type.
2. Write the summary in the format below.
3. Commit the generated file in `.changeset/` along with your change.
4. Once merged into `main`, a `chore(package): version packages` pull request is opened automatically, carrying the version bump and the changelog entry.
5. Merging that pull request publishes the new version to npm and creates the git tag and GitHub release.

### Changeset format

The first line is the commit header of the change, which is also the pull request title. Anything more goes below it as a description, after a blank line: details, a list of changes, or a code snippet. Leave the description out when the first line says everything.

```md
---
'emotion-variants': patch
---

fix(core): handle three edge cases found in review

- A compound condition whose value is `undefined` is ignored instead of never matching.
- `variants()` returns a copy, so changing it no longer affects the function.
```

## Code of conduct

Everyone who takes part in this project is expected to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Reporting security issues

Please don't open a public issue for a vulnerability. Follow [SECURITY.md](./SECURITY.md) instead.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](./LICENSE.md).
