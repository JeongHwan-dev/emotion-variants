---
'emotion-variants': minor
---

feat(core): accept both Boolean values on an axis that declares one

An axis that declares only `true` (or only `false`) now accepts both values, so a `boolean` prop can be passed straight through. The value without a style applies nothing.

```ts
const button = ev({
  variants: {
    disabled: {
      true: {
        opacity: 0.5,
      },
    },
  },
});

button({ disabled: props.disabled }); // was a type error for `false`
```

- `VariantValueFor`, `VariantProps`, compound conditions, and `defaultVariants` all widen to `boolean` for such an axis.
- `EvClassNameMap` still lists only the declared values.
