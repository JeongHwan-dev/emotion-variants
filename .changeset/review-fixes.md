---
'emotion-variants': patch
---

fix(core): handle three edge cases found in review

- A compound condition whose value is `undefined` is ignored instead of never matching.
- `variants()` returns a copy, so changing it no longer affects the function.
- `className()` returns an empty string instead of `css-0` when no style applies.
