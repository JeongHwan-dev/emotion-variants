[![emotion-variants](https://raw.githubusercontent.com/JeongHwan-dev/emotion-variants/main/docs/public/banner.png)](https://emotion-variants.org/)

# emotion-variants

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?logo=opensourceinitiative&logoColor=white)](https://opensource.org/licenses/MIT) [![npm version](https://img.shields.io/npm/v/emotion-variants.svg?logo=npm)](https://www.npmjs.com/package/emotion-variants) [![npm downloads](https://img.shields.io/npm/dm/emotion-variants.svg?logo=npm&label=Downloads)](https://www.npmjs.com/package/emotion-variants) [![codecov](https://img.shields.io/codecov/c/github/JeongHwan-dev/emotion-variants.svg?logo=codecov&label=Codecov)](https://codecov.io/gh/JeongHwan-dev/emotion-variants)

[**Documentation**](https://emotion-variants.org/) · [한국어](https://emotion-variants.org/ko/) · [日本語](https://emotion-variants.org/ja/) · [简体中文](https://emotion-variants.org/zh/) · [Español](https://emotion-variants.org/es/)

Type-safe variant API for [Emotion](https://emotion.sh/). Compose component styles with multiple variants — no repetitive `css()` calls.

## Packages

| Package | Description | Version |
| --- | --- | --- |
| [emotion-variants](https://github.com/JeongHwan-dev/emotion-variants/tree/main/packages/emotion-variants) | Type-safe variant API for Emotion, with slots, extend, and responsive variants | [![npm](https://img.shields.io/npm/v/emotion-variants.svg?logo=npm)](https://www.npmjs.com/package/emotion-variants) |
| [@emotion-variants/codemods](https://github.com/JeongHwan-dev/emotion-variants/tree/main/packages/codemods) | Codemods that migrate code between emotion-variants versions | [![npm](https://img.shields.io/npm/v/@emotion-variants/codemods.svg?logo=npm)](https://www.npmjs.com/package/@emotion-variants/codemods) |

## Features

- **Type-safe variants** - Variant props are inferred from your config; extract them with [`VariantProps`](https://emotion-variants.org/docs/typescript/), require them with [`RequiredVariantProps`](https://emotion-variants.org/docs/typescript/#requiring-a-variant), split them from other props with [`splitVariantProps`](https://emotion-variants.org/docs/ev/#splitvariantprops)
- **No `css()` calls needed** - Write plain `CSSObject`s, get styles for the `css` prop; existing `css` results and arrays of styles [work too](https://emotion-variants.org/docs/types/#evstyle)
- **[Boolean variants](https://emotion-variants.org/docs/variants/)** - Pass a `boolean` prop straight through, even when the axis declares only `true`
- **[Compound variants](https://emotion-variants.org/docs/compound-variants/)** - Style combinations of variants, matching one value or any of several
- **[Default variants](https://emotion-variants.org/docs/default-variants/)** - Omitted or `undefined` props fall back to sensible defaults
- **[Slots](https://emotion-variants.org/docs/slots/)** - Style every part of a multi-part component from one config
- **[Extend](https://emotion-variants.org/docs/extending/)** - Build one variant function on top of another
- **[Responsive variants](https://emotion-variants.org/docs/responsive/)** - Give a variant prop one value per breakpoint with `createEv`
- **[Class names](https://emotion-variants.org/docs/ev/#createclassname)** - Get real class names for `className` props or non-React code with `createClassName`

## Installation

```bash
npm install emotion-variants @emotion/react
```

`@emotion/react` is the only peer dependency. Add `@emotion/css` if you use the [class-name helpers](https://emotion-variants.org/docs/ev/#createclassname). See [Installation](https://emotion-variants.org/docs/installation/) for other package managers and setting up the `css` prop.

## Quick Start

```tsx
import type { ComponentPropsWithoutRef } from 'react';
import { ev, type VariantProps } from 'emotion-variants';

const button = ev({
  base: {
    padding: '10px 20px',
    borderRadius: 8,
    border: 'none',
    cursor: 'pointer',
  },
  variants: {
    size: {
      small: {
        fontSize: 12,
        padding: '8px 16px',
      },
      large: {
        fontSize: 16,
        padding: '12px 24px',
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

function Button({ size, color, ...rest }: ButtonProps) {
  return <button css={button({ size, color })} {...rest} />;
}
```

Omitted props fall back to `defaultVariants`, so `<Button>` renders as `small` + `primary`.

## Beyond the basics

### Slots

One config styles every part of a component. The call returns one style function per slot.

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

### Extend

Build on an existing variant function. The new one inherits its base, variants, compound variants, and defaults.

```ts
const iconButton = ev({
  extend: button,
  base: {
    width: 44,
    height: 44,
  },
});

iconButton({
  size: 'large',
});
```

### Responsive variants

Declare breakpoints once with `createEv` and export the `ev` it returns.

```ts
import { createEv } from 'emotion-variants';

export const { ev } = createEv({
  breakpoints: {
    md: '@media (min-width: 768px)',
    lg: '@media (min-width: 1024px)',
  },
});
```

Build your components with this `ev` instead of the one from `emotion-variants`, and every variant prop accepts one value per breakpoint.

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

## Documentation

Full docs live at **[emotion-variants.org](https://emotion-variants.org/)**.

- **Getting Started** - [Introduction](https://emotion-variants.org/docs/introduction/) · [Installation](https://emotion-variants.org/docs/installation/) · [Quick Start](https://emotion-variants.org/docs/quick-start/)
- **Concepts** - [Variants](https://emotion-variants.org/docs/variants/) · [Default Variants](https://emotion-variants.org/docs/default-variants/) · [Compound Variants](https://emotion-variants.org/docs/compound-variants/) · [Slots](https://emotion-variants.org/docs/slots/) · [Overrides](https://emotion-variants.org/docs/overrides/) · [Extend](https://emotion-variants.org/docs/extending/) · [Responsive](https://emotion-variants.org/docs/responsive/)
- **Guides** - [TypeScript](https://emotion-variants.org/docs/typescript/) · [Migration](https://emotion-variants.org/docs/migration/) · [Codemods](https://emotion-variants.org/docs/codemods/) · [AI Integration](https://emotion-variants.org/docs/ai-integration/)
- **Reference** - [`ev`](https://emotion-variants.org/docs/ev/) · [`createEv`](https://emotion-variants.org/docs/create-ev/) · [Types](https://emotion-variants.org/docs/types/) · [Changelog](https://emotion-variants.org/docs/changelog/)

Using an AI assistant? Install the [agent skills](https://emotion-variants.org/docs/ai-integration/), or point it at [`llms.txt`](https://emotion-variants.org/llms.txt) or [`llms-full.txt`](https://emotion-variants.org/llms-full.txt).

## Contributing

Contributions are welcome! Read the [contributing guide](https://github.com/JeongHwan-dev/emotion-variants/blob/main/CONTRIBUTING.md) for setup, conventions, and the pull request workflow.

## License

MIT © [Jeonghwan Park](https://github.com/JeongHwan-dev/emotion-variants/blob/main/LICENSE.md)
