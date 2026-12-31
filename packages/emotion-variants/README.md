<p align="center">
  <a href="https://emotion-variants.org/">
    <img src="https://raw.githubusercontent.com/JeongHwan-dev/emotion-variants/main/docs/public/banner.png" alt="emotion-variants" />
  </a>
</p>

<h1 align="center">emotion-variants</h1>

<p align="center">
  Type-safe variant API for <a href="https://emotion.sh/">Emotion</a>.<br />
  Compose component styles with multiple variants — no repetitive <code>css()</code> calls.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/emotion-variants"><img src="https://img.shields.io/npm/v/emotion-variants.svg" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/emotion-variants"><img src="https://img.shields.io/npm/dm/emotion-variants.svg" alt="npm downloads" /></a>
  <a href="https://codecov.io/gh/JeongHwan-dev/emotion-variants"><img src="https://codecov.io/gh/JeongHwan-dev/emotion-variants/graph/badge.svg" alt="codecov" /></a>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
</p>

<p align="center">
  <a href="https://emotion-variants.org/"><strong>Documentation</strong></a> ·
  <a href="https://emotion-variants.org/ko/">한국어</a> ·
  <a href="https://emotion-variants.org/ja/">日本語</a> ·
  <a href="https://emotion-variants.org/zh/">简体中文</a>
</p>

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
# npm
npm install emotion-variants @emotion/react

# pnpm
pnpm add emotion-variants @emotion/react

# yarn
yarn add emotion-variants @emotion/react

# bun
bun add emotion-variants @emotion/react
```

`@emotion/react` is the only peer dependency. Add `@emotion/css` if you use the [class-name helpers](https://emotion-variants.org/docs/ev/#createclassname). See [Installation](https://emotion-variants.org/docs/installation/) for setting up the `css` prop.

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
