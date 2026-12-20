---
'emotion-variants': patch
---

fix(core): treat empty slots as no slots

- `ev({ slots: {} })` now returns styles like a config without `slots`, matching its type. It used to return an empty object and drop `base`.
- The `Ev` TSDoc lists `config.slots` and `config.compoundSlots`.
