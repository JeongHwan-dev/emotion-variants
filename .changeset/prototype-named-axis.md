---
'emotion-variants': patch
---

fix(core): support an axis named like an Object.prototype member

An axis such as `constructor` never applied, because the lookup found the inherited member before the value that was passed. Variant values and defaults are now read as own properties only.
