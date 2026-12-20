---
name: pr
description: Drafts a pull request title and body from the commits on the current branch, then creates the PR after approval. Use when opening a pull request.
allowed-tools: Bash, Read, Glob, Grep, AskUserQuestion
---

# Pull request

## Checks before drafting

| Check | Command | If it fails |
| --- | --- | --- |
| Not on `main` | `git branch --show-current` | Stop. Create a branch first. |
| No uncommitted changes | `git status --porcelain` | Ask whether to commit them first. |
| Branch has commits | `git log main..HEAD --oneline` | Stop. There is nothing to open. |
| GitHub CLI is signed in | `gh auth status` | Stop and report it. |
| Changeset present | `git diff main...HEAD --name-only -- .changeset` | If the branch changes a package's `src/` or the published fields of its `package.json`, ask whether to add one with `pnpm changeset`. Its first line is the PR title, and details go below it as a description (see `CLAUDE.md`). |
| No PR yet | `gh pr view --json url` | If a PR exists, push only and report its URL. |

## Title

Use the commit format: `type(scope): subject`. With one commit on the branch, reuse its subject. PRs are squash-merged, so the title becomes the commit on `main`.

## Body

Read `.github/pull_request_template.md` and fill in its structure as it is. Keep the section headings (emoji included) and their order, and delete the HTML comments after using them as guidance. If the template changes, the template wins over the table below.

The body is a briefing a reviewer reads in one minute.

- Keep it under 40 lines.
- Delete a section, heading included, when there is nothing to say.
- Put long logs and big tables in a PR comment or a link, not in the body.

| Section | Content |
| --- | --- |
| 🎯 Background | The goal of the PR in the first sentence, then two or three lines on why it is needed. |
| 📝 Changes | Bullets based on `git log main..HEAD --oneline` and `git diff main...HEAD --stat`. For a public API change, add a before/after code snippet. For a changed flow, add a mermaid diagram. |
| 📦 Scope | What the PR includes, what it leaves out on purpose, and what is deferred. |
| ⚖️ Trade-offs | Only the alternatives a reviewer would ask about, and why they were not chosen. If the commits and diff do not show the intent, ask the user instead of guessing. |
| 💥 Impact | What could break outside the diff. Grep the changed exports in `packages/`, `docs/`, and `examples/`, and say why the change is safe. |
| 🧪 Verification | The `Item / Command or method / Result` table. List only what was actually run (`pnpm test`, `pnpm test:types`, `pnpm check`, `pnpm knip`, `pnpm sherif`), including checks that failed or were skipped. |

## Steps

1. Run the checks above.
2. Read `git log main..HEAD` and `git diff main...HEAD`.
3. Write the title and body.
4. Final confirmation (below).
5. After approval, write the body to a temporary file, then push and create the PR:

   ```bash
   git push -u origin HEAD
   gh pr create --base main --title "<title>" --body-file <tmp-file>
   ```

6. Report the PR URL.

## Final confirmation

Always ask with AskUserQuestion before pushing. Show the full title and body.

- **Confirm**: push and create the PR.
- **Edit**: apply the requested change and ask again.
- **Cancel**: stop without pushing.

## Never

- Use `--fill` or an inline `--body`.
- Force push.
- Open a PR against a branch other than `main` unless the user asked for it.
