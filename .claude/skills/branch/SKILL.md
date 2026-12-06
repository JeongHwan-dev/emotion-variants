---
name: branch
description: Creates a branch that follows this repository's naming convention. Use when creating a branch or starting new work.
allowed-tools: Bash, AskUserQuestion
---

# Branch

## Format

```
type/short-topic
```

- **type**: the same list as commits, the default types of `@commitlint/config-conventional` (see the commit skill).
- **short-topic**: English, lowercase letters, digits, and hyphens only, three or four words at most.

Examples: `feat/slots`, `docs/fumadocs`, `ci/ci-permissions`, `fix/boolean-default-variant`.

## Steps

1. Run `git status --porcelain`. If there are uncommitted changes, ask whether to carry them to the new branch or stash them. Do not decide for the user.
2. Pick the type and topic from the request. Translate a non-English description to English.
3. If the branch already exists, switch to it with `git switch <name>` and stop.
4. Otherwise update `main` and branch from it:

   ```bash
   git switch main && git pull --ff-only
   git switch -c <type>/<short-topic>
   ```

5. Report the branch name.

## Never

- Push the new branch unless the user asked for it.
- Discard uncommitted changes.
