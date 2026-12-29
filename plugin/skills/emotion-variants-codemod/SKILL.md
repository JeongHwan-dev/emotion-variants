---
name: emotion-variants-codemod
description: Runs the emotion-variants upgrade codemods. v3-class-name moves the v2 class-name calls, button.className() and button.classNames, to the v3 className(button) and classNameMap(button) helpers and renames the EvClassNames type to EvClassNameMap. Use when a project upgrades emotion-variants from v2 to v3, when code still calls .className() or reads .classNames on an ev() result, when TypeScript reports those members as missing after an upgrade, or when someone asks how to do the migration.
license: MIT
metadata:
  author: JeongHwan-dev
---

# emotion-variants-codemod

## When to use this

| Transform       | Run it when                                                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `v3-class-name` | The project upgrades `emotion-variants` from `2.x` to `^3` and calls `.className()` or reads `.classNames` on `ev()` results |

Do **not** run it when the code only uses the `css` prop. That code needs no change for v3. Do not run it either when the user only asked a question about the migration. Answer from this file and `https://emotion-variants.org/md/docs/migration.md` instead.

## Preconditions

- Node.js 22 or later.
- The working tree is committed or stashed. The command rewrites files in place and has no undo of its own.
- The helpers module exists. The codemod adds imports of `className` and `classNameMap` but does not create the module they come from. Create it first:

  ```ts
  // src/class-name.ts
  import { css } from '@emotion/css';
  import { createClassName } from 'emotion-variants';

  export const { className, classNameMap } = createClassName(css);
  ```

## Commands

Always pass the transform, at least one path, and `--helpers`.

Preview first. This writes nothing:

```bash
npx @emotion-variants/codemods@latest v3-class-name src --helpers ./src/class-name.ts --dry
```

Apply:

```bash
npx @emotion-variants/codemods@latest v3-class-name src --helpers ./src/class-name.ts
```

| Option               | Meaning                                                                                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--helpers <module>` | The module that exports `className` and `classNameMap`. A path that starts with `./`, `../`, or `/` is imported relative to each file. Anything else, such as `@/class-name`, is imported as written |
| `--dry`              | Reports what would change without writing any file                                                                                                                                   |
| `--print`            | Prints the transformed files                                                                                                                                                         |

Pass a relative helpers path with its leading `./`. `--helpers src/class-name.ts` exits `1` when that file exists, because a bare name is read as a module specifier. `node_modules` and `.d.ts` files are always skipped.

## What it rewrites

The codemod has no type information. It rewrites `.className()` and `.classNames` only on a receiver it can trace in the same file:

- a variable assigned from an `ev()` call
- an imported name, such as `button` from `./button.styles`
- a property of an imported name, such as `styles.button`

```diff
+ import { className, classNameMap } from './class-name';

- button.className({ size: 'large' });
+ className(button, { size: 'large' });

- button.classNames.variants.size.small;
+ classNameMap(button).variants.size.small;

- import type { EvClassNames } from 'emotion-variants';
+ import type { EvClassNameMap } from 'emotion-variants';
```

When the file already uses the name `className` or `classNameMap`, the helper is imported under another name, such as `evClassName`.

## Reading the output

The run is jscodeshift's, so its lines follow jscodeshift's format:

- ` REP <file> line <n>: left .className() unchanged because its receiver is not a known ev() result`, and the same for `.classNames`. This is a manual follow-up, for example an `ev()` result that a function receives as a parameter
- ` ERR <file> Transformation error (...)`. The file could not be parsed or transformed and was left untouched
- `Results:` with counts of `errors`, `unmodified`, `skipped`, and `ok`. `ok` is the number of files rewritten
- `[emotion-variants] <module> does not exist. Create it with: ...`. The `--helpers` file is missing. The run continues, so create the module afterwards
- `Not covered by this codemod:` is printed after every run and repeats the steps under After the run

## After the run

1. Act on every `REP` line by hand: change the call to `className(<receiver>, props)` or `classNameMap(<receiver>)` and add the import.
2. Run the type checker. It reports what the codemod cannot detect: destructuring (`const { classNames } = button`), computed access (`button['classNames']`), `typeof button.classNames`, and a re-export of `EvClassNames`.
3. Run the project's formatter over the changed files. The inserted code is not formatted to the project's style.
4. Uninstall `@emotion/css` if nothing but the helpers module needs it. It is no longer a peer dependency of `emotion-variants`.
5. Tell the user about the behavior change no codemod can make: `classNameMap()` injects `base` before the variants, and v2 injected it last. Code that relies on `base` winning over a variant needs a manual check.

## Failure handling

| Exit code | What to do                                                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `1`       | stderr starts with `[emotion-variants]` when the transform name is unknown, no path was passed, or `--helpers` was a bare file name. Otherwise some files failed. They are the `ERR` lines, and every other file was migrated. Fix those and rerun |
| `0`       | Done. Review the diff                                                                                                                                                                                  |
