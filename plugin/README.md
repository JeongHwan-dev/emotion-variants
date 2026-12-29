# emotion-variants plugin

Agent skills for [emotion-variants](https://emotion-variants.org). Two ship in this plugin:

- **`emotion-variants`**: the rules for `ev`, `createEv`, and `createClassName`, a table that maps a need to the API for it, and a step that reads the type declarations of the installed version. With it installed, an agent passes the result to the `css` prop, creates the responsive `ev` once, and takes class names from the helpers.
- **`emotion-variants-codemod`**: how to run the upgrade codemods (`npx @emotion-variants/codemods <transform> <path...>`), how to read the jscodeshift output, and what to finish by hand afterwards.

## Install

### skills.sh (Claude Code, Codex, Cursor, and other agents)

```bash
npx skills add JeongHwan-dev/emotion-variants --skill emotion-variants
npx skills add JeongHwan-dev/emotion-variants --skill emotion-variants-codemod
```

Pass `--skill`. The repository also holds the skills its maintainers use, and without the flag they are offered too.

### Claude Code

```bash
claude plugin marketplace add JeongHwan-dev/emotion-variants
claude plugin install emotion-variants@emotion-variants
```

### Codex

```bash
codex plugin marketplace add JeongHwan-dev/emotion-variants
```

Then install `emotion-variants` from the plugin list.

## Uninstall

```bash
# Claude Code
claude plugin uninstall emotion-variants@emotion-variants
claude plugin marketplace remove emotion-variants

# Codex
codex plugin marketplace remove emotion-variants
```

## Local development

```bash
claude --plugin-dir ./plugin
claude plugin validate .
```

## Contributing

Both skills are written by hand.

- `skills/emotion-variants/SKILL.md` states rules and shows patterns. It leaves signatures to the installed `index.d.ts`, so it changes only when a rule or a pattern changes, such as a new config key or a removed member.
- `skills/emotion-variants-codemod/SKILL.md` documents the CLI in `packages/codemods`. A change to the CLI's flags, output, or exit codes has to be carried into it by hand.
- The Claude Code manifest has no `version`, so every commit on `main` reaches users. Raise `version` in `.codex-plugin/plugin.json` when a skill changes.

## License

MIT
