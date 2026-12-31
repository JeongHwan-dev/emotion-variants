# @emotion-variants/codemods

## 0.1.1

### Patch Changes

- [#171](https://github.com/JeongHwan-dev/emotion-variants/pull/171) [`4b50a06`](https://github.com/JeongHwan-dev/emotion-variants/commit/4b50a068ce3bcc5186f26d6c1a5254a60f7e0970) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(codemods): keep ./ on a helpers path inside a dot directory
  
  A `--helpers` path that reaches a directory whose name starts with a dot, such as `./src/.config/class-name.ts`, was imported as `.config/class-name`, which resolves as a package name. It is now imported as `./.config/class-name`.

## 0.1.0

### Minor Changes

- [#112](https://github.com/JeongHwan-dev/emotion-variants/pull/112) [`d68806e`](https://github.com/JeongHwan-dev/emotion-variants/commit/d68806e8ef6bbf8babc4d22c902687d7397c7ef0) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(codemods): add the v3 class-name codemod
  
  `npx @emotion-variants/codemods v3-class-name <path...> --helpers <module>` rewrites the v2 class-name API to the v3 helpers.
  
  - `button.className(variants)` becomes `className(button, variants)`.
  - `button.classNames` becomes `classNameMap(button)`.
  - The `EvClassNames` type becomes `EvClassNameMap`.
  - `--helpers` names the module that exports the `createClassName(css)` result. The codemod imports the helpers from it and does not create it.
