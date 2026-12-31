# @emotion-variants/codemods

Codemods that rewrite your code for a new [emotion-variants](https://emotion-variants.org) version.

```bash
npx @emotion-variants/codemods <transform> <path...> [options]
```

Commit or stash your work first, so the result is easy to review and to undo. Needs Node.js 22 or later.

## Transforms

### v3-class-name

Moves the v2 class-name calls to the v3 helpers.

```bash
npx @emotion-variants/codemods v3-class-name src --helpers ./src/class-name.ts
```

```diff
+ import { className, classNameMap } from './class-name';

- button.className({ size: 'large' });
+ className(button, { size: 'large' });

- button.classNames.variants.size.small;
+ classNameMap(button).variants.size.small;

- import type { EvClassNames } from 'emotion-variants';
+ import type { EvClassNameMap } from 'emotion-variants';
```

`--helpers` is the module that exports the `createClassName(css)` result. The codemod does not create it.

## Options

| Option               | Description                                                                                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--helpers <module>` | A path that starts with `./`, `../`, or `/` is imported relative to each file. Anything else, such as `@/class-name`, is imported as written.            |
| `--dry`              | Reports what would change without writing any file.                                                                                                         |
| `--print`            | Prints the transformed files.                                                                                                                               |

The [Codemods guide](https://emotion-variants.org/docs/codemods) lists what each transform rewrites and what it leaves to you.

Using an AI assistant? Install the [`emotion-variants-codemod` agent skill](https://emotion-variants.org/docs/ai-integration/). It covers how to run the codemods, how to read their output, and what to finish by hand afterwards.

## License

MIT © [Jeonghwan Park](https://github.com/JeongHwan-dev/emotion-variants/blob/main/LICENSE.md)
