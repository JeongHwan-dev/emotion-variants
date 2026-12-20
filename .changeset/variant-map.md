---
'emotion-variants': minor
---

feat(core): expose variant values and default variants

- `variantMap()` returns the declared values of each variant, in their string form.
- `defaultVariants()` returns the default variant values.

Both include what a config inherits through `extend`, and both return a new object on every call.

```typescript
button.variantMap(); // { size: ['small', 'large'], disabled: ['true'] }
button.defaultVariants(); // { size: 'small' }
```
