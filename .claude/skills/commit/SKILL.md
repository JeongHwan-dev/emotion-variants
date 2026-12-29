---
name: commit
description: Creates a commit that follows this repository's convention. Use when committing changes or writing a commit message.
allowed-tools: Bash, Read, Glob, Grep, AskUserQuestion
---

# Commit

## Message format

```text
<type>(<scope>): <description>
```

Type and scope are lowercase English, and the description is English. **The scope is required.** Never drop it, as in `ci: ...`.

`commitlint` checks the type and the scope in the `commit-msg` hook (`.vite-hooks/commit-msg`, `commitlint.config.ts`).

## Type

| Type | Use for |
| --- | --- |
| `feat` | A new feature |
| `fix` | A bug fix |
| `build` | Build system, bundler, dependencies |
| `chore` | Other housekeeping that does not touch a package's `src` or `tests` |
| `ci` | CI configuration and workflows |
| `docs` | Documentation only |
| `style` | Formatting with no effect on behavior |
| `refactor` | A structural change with no behavior change |
| `perf` | A performance improvement |
| `test` | Adding or changing tests |
| `revert` | Reverting an earlier commit |

These are the default types of `@commitlint/config-conventional`. `commitlint.config.ts` does not override them.

## Scope

| Scope | Use for |
| --- | --- |
| `core` | `packages/emotion-variants/` (`src/`, `tests/`, and the library README). Also the fallback when a change spans the project |
| `codemods` | `packages/codemods/` |
| `plugin` | The agent plugin under `plugin/` and its marketplace manifests |
| `site` | The documentation site under `docs/` |
| `examples` | `examples/` |
| `package` | `package.json` metadata, workspace layout, and version bumps |
| `deps` | Dependency changes and overrides |
| `workflows` | `.github/workflows/` |
| `github` | Other files under `.github/` |
| `claude` | `CLAUDE.md` and `.claude/` |

- Before inventing a scope, check which ones `git log --oneline -30` already uses. Nothing checks scope names, so a typo or a near-duplicate goes straight in.
- Add a new scope to this table when you start using it.
- Never use a scope that repeats the type, as in `ci(ci)` or `docs(docs)`.

## Examples

```text
feat(core): add extend to build one ev() result on another
fix(core): apply default variants when a prop is undefined
refactor(core): build ev() results with expressions instead of mutation
build(deps): override glob and uuid to clear Dependabot alerts
ci(workflows): set read-only token permissions
docs(site): use "Emotion Variants" as site name
```

## Description

- Start with a lowercase imperative verb: `add`, `fix`, `remove`, `use`, `move`.
- No trailing period.
- The whole header (`type(scope): description`) is 100 characters at most.

## Several things changed

- With two or three targets, list the scopes with commas: `docs(site,examples): rename the size variant`.
- With more, use the area that covers them, or `core` when none does. Never drop the scope.
- When the changes are different in kind, split them into separate commits.

## Body and footer

Leave a blank line after the header. Use the body to say why the change was made.

```text
feat(core): add createEv for responsive variant values

- accept an object of breakpoint keys as a variant value
- leave an axis with a responsive value out of compound matching
```

Mark a breaking change with `!` in the header and a `BREAKING CHANGE:` footer that says what users must change.

```text
feat(core)!: take the Emotion css function through createClassName

BREAKING CHANGE: className() and classNames are no longer members of the
ev() result. Create them with createClassName(css).
```

## Steps

1. `git status`: check the current branch and the changed files.
2. **On `main`, do not commit.** Create a branch first (see the `branch` skill). Uncommitted changes follow to the new branch with `git switch -c`.
3. `git diff`: read the changes (`git diff --staged` for staged ones).
4. Decide the type, scope, and description.
5. Stage with `git add`. Stage only the files that belong to this commit.
6. **Final confirmation** (below). Never skip it.
7. Run `git commit` after approval.

## Final confirmation

Always get approval with `AskUserQuestion` before running `git commit`. Show these first:

- the full commit message
- the staged files (`git diff --staged --stat`)

| Option | Action |
| --- | --- |
| Confirm | Run `git commit` as shown |
| Edit | Change the message as requested and **come back to this step** |
| Cancel | Stop without committing. Leave the files staged |

If the user picks Edit without saying what to change, ask. Do not guess.

## Never

- Commit directly to `main`.
- Commit `.env` files or credentials.
- Create an empty commit.
- Push unless the user asked for it.
- Use `--amend` or `--no-verify` when a hook fails. Fix the cause and make a new commit.
