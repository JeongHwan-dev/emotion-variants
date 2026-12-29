---
name: emotion-variants
description: Writes and reviews component styles with emotion-variants, the type-safe variant API for Emotion (ev, createEv, createClassName, VariantProps, RequiredVariantProps, splitVariantProps). Use when styling a component with Emotion that has variants such as size or color, boolean variants, compound variants, default variants, multi-part components with slots, one variant function extending another, responsive variant values per breakpoint, class names from a variant function, or one-off style overrides, and whenever the project depends on emotion-variants.
license: MIT
metadata:
  author: JeongHwan-dev
---

# emotion-variants

`emotion-variants` turns one config object into a function that returns Emotion styles for a set of variant props. It has three functions, `ev`, `createEv`, and `createClassName`, and one entry point.

## Critical rules

- **Pass the result straight to the `css` prop.** `button({ size: 'large' })` returns `SerializedStyles[]`. It needs no `css()` call around it. Do not spread it into `style`.
- **One import path, named imports only**: `import { ev, type VariantProps } from 'emotion-variants'`. There is no subpath and no default export.
- **Write styles as objects** in `base`, `slots`, `variants`, and the `style` of `compoundVariants` and `compoundSlots`. Newer versions also take the result of Emotion's `css` and an array of styles there. Check the `EvStyle` type in the installed declarations before writing one, and leave existing ones as they are. The config has no `class` or `className` key.
- **Responsive values need `createEv`.** `button({ size: { initial: 'small', md: 'large' } })` only works on a function built with the `ev` that `createEv({ breakpoints })` returns. Create it once, export it, and import that `ev` everywhere instead of the one from `emotion-variants`.
- **Class names come from helpers, not from the result.** Create `className` and `classNameMap` once with `createClassName(css)` and call `className(button, props)`. `button.className()` and `button.classNames` were removed in v3. If the code still has them, use the `emotion-variants-codemod` skill.
- **A slots config returns one function per slot.** Call the variant function first, then each slot: `const { root, title } = card(props)` and `css={root()}`.
- **Derive prop types, never retype them.** Use `VariantProps<typeof button>`, or `RequiredVariantProps<typeof button, 'color'>` to make an axis required.
- **Override at the call site, last in the array**: `css={[button(props), { width: '100%' }]}`. An override placed before the variant result loses.
- **Never guess a signature.** Read the installed type declarations as described under Grounding.

## Common needs → use

Each page is at `https://emotion-variants.org/md/docs/<page>.md`.

| Need                                                      | Use                                                 | Page                |
| --------------------------------------------------------- | --------------------------------------------------- | ------------------- |
| Styles that change with a prop (size, color)              | `variants` in `ev()`                                | `variants`          |
| An on/off prop                                            | a variant with a `true` key, and `false` if needed  | `variants`          |
| A fallback when a prop is omitted                         | `defaultVariants`                                   | `default-variants`  |
| A style for a combination of variants                     | `compoundVariants`                                  | `compound-variants` |
| A component with several styled parts                     | `slots`                                             | `slots`             |
| The same style on several slots                           | `compoundSlots`                                     | `slots`             |
| A one-off style on one instance                           | an array in the `css` prop, override last           | `overrides`         |
| A variant function built on another one                   | `extend`                                            | `extending`         |
| A different variant value per breakpoint                  | `createEv({ breakpoints })`                         | `responsive`        |
| Prop types for the component                              | `VariantProps`, `RequiredVariantProps`              | `typescript`        |
| Separate variant props from the rest of the props         | `button.splitVariantProps(props)`                   | `ev`                |
| A real class name, for `className` props or non-React code | `createClassName(css)` → `className`, `classNameMap` | `ev`                |
| List the axes, their values, or the defaults at runtime   | members of the `ev()` result                        | `ev`                |
| Every exported type                                       |                                                     | `types`             |

## Grounding

The installed version is the source of truth. Run this from the package that depends on `emotion-variants`, which in a monorepo is a workspace package and not the repository root:

```bash
node -e "console.log(require.resolve('emotion-variants'))"
```

Read `index.d.ts` next to the printed file. It holds the TSDoc and an example for every export, and it always matches the installed version.

For a concept rather than a signature, fetch the page from the table above. `https://emotion-variants.org/llms.txt` lists every page.

If the package does not resolve, say that the installed version cannot be verified. Do not invent an option.

## Patterns

### Variants, compound variants, and defaults

```tsx
import type { ComponentPropsWithoutRef } from 'react';
import { ev, type VariantProps } from 'emotion-variants';

const button = ev({
  base: {
    padding: '10px 20px',
    borderRadius: 8,
  },
  variants: {
    size: {
      small: {
        fontSize: 12,
      },
      large: {
        fontSize: 16,
      },
    },
    color: {
      primary: {
        background: '#d36ac2',
        color: 'white',
      },
      secondary: {
        background: '#475569',
        color: 'white',
      },
    },
  },
  compoundVariants: [
    {
      variants: {
        size: 'large',
        color: 'primary',
      },
      style: {
        fontWeight: 700,
      },
    },
  ],
  defaultVariants: {
    size: 'small',
    color: 'primary',
  },
});

type ButtonProps = ComponentPropsWithoutRef<'button'> & VariantProps<typeof button>;

function Button(props: ButtonProps) {
  const [variantProps, rest] = button.splitVariantProps(props);

  return <button css={button(variantProps)} {...rest} />;
}
```

### Slots

```tsx
const card = ev({
  slots: {
    root: {
      borderRadius: 12,
      padding: 16,
    },
    title: {
      fontWeight: 600,
    },
  },
  variants: {
    size: {
      large: {
        root: {
          padding: 24,
        },
        title: {
          fontSize: 20,
        },
      },
    },
  },
});

const { root, title } = card({
  size: 'large',
});

<section css={root()}>
  <h3 css={title()}>Weekly report</h3>
</section>;
```

### Responsive variants

```ts
import { createEv } from 'emotion-variants';

export const { ev } = createEv({
  breakpoints: {
    md: '@media (min-width: 768px)',
    lg: '@media (min-width: 1024px)',
  },
});
```

```tsx
<button
  css={button({
    size: {
      initial: 'small',
      md: 'large',
    },
  })}
/>;
```

### Class names

```ts
import { css } from '@emotion/css';
import { createClassName } from 'emotion-variants';

export const { className, classNameMap } = createClassName(css);
```

```ts
className(button, {
  size: 'large',
});
```

`@emotion/react` is the only peer dependency. Add `@emotion/css` only for this helpers module.
