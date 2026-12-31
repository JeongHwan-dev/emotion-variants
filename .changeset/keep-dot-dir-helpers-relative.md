---
'@emotion-variants/codemods': patch
---

fix(codemods): keep ./ on a helpers path inside a dot directory

A `--helpers` path that reaches a directory whose name starts with a dot, such as `./src/.config/class-name.ts`, was imported as `.config/class-name`, which resolves as a package name. It is now imported as `./.config/class-name`.
