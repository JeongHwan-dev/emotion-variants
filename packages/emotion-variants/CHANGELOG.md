# emotion-variants

## 3.4.2

### Patch Changes

- [#183](https://github.com/JeongHwan-dev/emotion-variants/pull/183) [`0c00e21`](https://github.com/JeongHwan-dev/emotion-variants/commit/0c00e21b6e6fcfd2eb08c13454b5fc41b937c7f5) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(core): build keyed records with one helper
  
  Records built from a list of keys now go through one internal `fromKeys` helper. Behavior and the public API are unchanged.

- [#181](https://github.com/JeongHwan-dev/emotion-variants/pull/181) [`12fda76`](https://github.com/JeongHwan-dev/emotion-variants/commit/12fda76b07211b7f860bad790d9fdb91d0fcd85d) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(core): name the branches of the merged variants type
  
  No behavior or public API change. The internal `Merged` type is split into `IsUndeclared`, `MergedAxes`, and `MergedWith`.

- [#182](https://github.com/JeongHwan-dev/emotion-variants/pull/182) [`2721060`](https://github.com/JeongHwan-dev/emotion-variants/commit/2721060587f943561fda1f0abb12d85522b42fb3) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(core): move variant resolution out of define
  
  No behavior or public API change. `resolve`, `stylesOf`, `atBreakpoint`, and `cellsOf` are now module-level functions that take the stored internals of an `ev()` result.

- [#179](https://github.com/JeongHwan-dev/emotion-variants/pull/179) [`9aa3d86`](https://github.com/JeongHwan-dev/emotion-variants/commit/9aa3d86ed7f7c6b9736be03a74eb7474efeb0ac4) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(core): tidy internal types and names
  
  No behavior or public API change. `EvFunction` and `EvSlotsFunction` now share their methods through one internal interface, and the `CompoundVariant` docs say that a variant given a responsive value matches no compound variant.

## 3.4.1

### Patch Changes

- [#166](https://github.com/JeongHwan-dev/emotion-variants/pull/166) [`bf2c92c`](https://github.com/JeongHwan-dev/emotion-variants/commit/bf2c92c0be911fdcf420c11e0c6377447a771794) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(core): narrow resolved variant values with a type guard
  
  No behavior change. The import of Emotion's `css` is aliased so it no longer shadows the `createClassName(css)` parameter.

- [#161](https://github.com/JeongHwan-dev/emotion-variants/pull/161) [`c07348f`](https://github.com/JeongHwan-dev/emotion-variants/commit/c07348fcad69b14021067ccf977081cd9eba6cc1) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(core): let bundlers drop `ev` when it is not imported
  
  A bundle that imports only `createClassName` no longer includes the `ev` implementation.

## 3.4.0

### Minor Changes

- [#151](https://github.com/JeongHwan-dev/emotion-variants/pull/151) [`e037e0a`](https://github.com/JeongHwan-dev/emotion-variants/commit/e037e0a656f544b10ceea28a9586e06d4660a87f) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(core): accept serialized styles and arrays as styles
  
  `base`, `slots`, variant values, and the `style` of `compoundVariants` and `compoundSlots` now take the result of Emotion's `css` and an array of styles as well as a style object. The new `EvStyle` type names what they accept.
  
  ```ts
  const truncate = css`
    overflow: hidden;
    text-overflow: ellipsis;
  `;
  
  const label = ev({
    base: [
      truncate,
      {
        padding: '8px',
      },
    ],
  });
  ```

## 3.3.1

### Patch Changes

- [#123](https://github.com/JeongHwan-dev/emotion-variants/pull/123) [`62750ea`](https://github.com/JeongHwan-dev/emotion-variants/commit/62750ea903a962d386da7c3ebf2d2945dfbc281a) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - docs(core): list slots and compoundSlots in the Ev TSDoc

- [#118](https://github.com/JeongHwan-dev/emotion-variants/pull/118) [`d23e6f6`](https://github.com/JeongHwan-dev/emotion-variants/commit/d23e6f6fe8efafdbe3bbfc3cfb8a7bdef46943a7) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - build(deps): upgrade typescript to 7.1
  
  - Type declarations are now generated with Oxc through `isolatedDeclarations`. The published types are unchanged.
  - `ev` has an explicit `Ev` type annotation.

## 3.3.0

### Minor Changes

- [#108](https://github.com/JeongHwan-dev/emotion-variants/pull/108) [`389660d`](https://github.com/JeongHwan-dev/emotion-variants/commit/389660dc3cebadf38d2122de04a228cf08f173b6) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(core): expose variant values and default variants
  
  - `variantMap()` returns the declared values of each variant, in their string form.
  - `defaultVariants()` returns the default variant values.
  
  Both include what a config inherits through `extend`, and both return a new object on every call.
  
  ```typescript
  button.variantMap(); // { size: ['small', 'large'], disabled: ['true'] }
  button.defaultVariants(); // { size: 'small' }
  ```

### Patch Changes

- [#106](https://github.com/JeongHwan-dev/emotion-variants/pull/106) [`32421f2`](https://github.com/JeongHwan-dev/emotion-variants/commit/32421f2db4c0e530b02ec1d08aa93f38f72be3ab) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(core): drop the fallback for an undefined variant axis
  
  `EvConfig` already rejects a variant axis set to `undefined`, so `ev()` no longer guards against it at runtime. Untyped callers that pass `variants: { size: undefined }` now get a `TypeError` instead of an axis with no styles.

## 3.2.0

### Minor Changes

- [#91](https://github.com/JeongHwan-dev/emotion-variants/pull/91) [`fc08d5a`](https://github.com/JeongHwan-dev/emotion-variants/commit/fc08d5a3670d7782d2c4492e7d3befd651628ca0) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(core): accept both Boolean values on an axis that declares one
  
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

### Patch Changes

- [#90](https://github.com/JeongHwan-dev/emotion-variants/pull/90) [`e451745`](https://github.com/JeongHwan-dev/emotion-variants/commit/e451745bc909458c3d90cca6739669f1d2d86b41) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(core): accept undefined variant values under exactOptionalPropertyTypes
  
  With `exactOptionalPropertyTypes` on, forwarding an optional prop as `button({ size: props.size })` was a type error, although `undefined` falls back to the default at runtime.
  
  - Variant props, responsive values, compound conditions, and `defaultVariants` accept an explicit `undefined`.
  - `RequiredVariantProps` still rejects `undefined` for the keys it makes required.

- [#89](https://github.com/JeongHwan-dev/emotion-variants/pull/89) [`c416084`](https://github.com/JeongHwan-dev/emotion-variants/commit/c416084389b25f641a0928ed447e22e94d3331f3) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(core): support an axis named like an Object.prototype member
  
  An axis such as `constructor` never applied, because the lookup found the inherited member before the value that was passed. Variant values and defaults are now read as own properties only.

- [#86](https://github.com/JeongHwan-dev/emotion-variants/pull/86) [`84efcb5`](https://github.com/JeongHwan-dev/emotion-variants/commit/84efcb5ec560f0653a33f47890d079c0b5e17f13) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(core): handle three edge cases found in review
  
  - A compound condition whose value is `undefined` is ignored instead of never matching.
  - `variants()` returns a copy, so changing it no longer affects the function.
  - `className()` returns an empty string instead of `css-0` when no style applies.

## 3.1.0

### Minor Changes

- [#79](https://github.com/JeongHwan-dev/emotion-variants/pull/79) [`2978523`](https://github.com/JeongHwan-dev/emotion-variants/commit/2978523188610ac0826570ed2aace1df67416106) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - Add the `RequiredVariantProps` type, which makes the named variant keys of an `ev()` result required. Every key is required when none is named.

- [#78](https://github.com/JeongHwan-dev/emotion-variants/pull/78) [`3117ec0`](https://github.com/JeongHwan-dev/emotion-variants/commit/3117ec03a58bb4d0c3cd41ef37d51d3bb1ca396a) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - Add `splitVariantProps()` to every `ev()` result. It splits props into the variant props and the rest, so a component can pass one to the style function and spread the other onto the element.

## 3.0.0

### Major Changes

- [#66](https://github.com/JeongHwan-dev/emotion-variants/pull/66) [`605f452`](https://github.com/JeongHwan-dev/emotion-variants/commit/605f452b2064a0b5da66af2f9dd70b3c260598d0) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - Stop importing `@emotion/css`. The class-name helpers now come from `createClassName(css)`, which takes the Emotion `css` function that should inject the styles.
  
  - `@emotion/css` is no longer a peer dependency. Install it only if you use the class-name helpers.
  - `button.className(variants)` is now `className(button, variants)`.
  - `button.classNames` is now `classNameMap(button)`. The name no longer differs from `className` by one letter.
  - `classNameMap()` injects `base` first and then each variant in the order the axes were declared. v2 injected `base` last, so concatenating the `base` class with a variant class that sets the same property now lets the variant win. Entries with identical styles still share one class, so use `className()` when the result has to match the function.
  - `EvFunction` and `EvSlotsFunction` no longer have `className` and `classNames` members. `ClassNameHelpers` is exported.
  - The `EvClassNames` type is renamed to `EvClassNameMap`.
  
  ```ts
  import { css } from '@emotion/css';
  import { createClassName } from 'emotion-variants';
  
  export const { className, classNameMap } = createClassName(css);
  ```
  
  Pass the `css` of an instance made with `@emotion/css/create-instance` to use `nonce`, `container`, or a custom `key`.

## 2.1.1

### Patch Changes

- [#56](https://github.com/JeongHwan-dev/emotion-variants/pull/56) [`821c511`](https://github.com/JeongHwan-dev/emotion-variants/commit/821c5114b5329edd1025762e1d27cd76ba3620e4) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - docs(core): refresh the README for slots, extend, and responsive variants, and link the new docs site at emotion-variants.org

## 2.1.0

### Minor Changes

- [#53](https://github.com/JeongHwan-dev/emotion-variants/pull/53) [`2e7f5b4`](https://github.com/JeongHwan-dev/emotion-variants/commit/2e7f5b41e637130a84c5c83e7dbc4714b734e6bb) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(core): add `extend` to build one `ev()` result on another
  
  - `ev({ extend: button, ... })` inherits the parent's `base`, `variants`, `compoundVariants`, and `defaultVariants`; the parent is not changed
  - the parent's styles come before the child's at every step: `base`, then each matching variant value, then compound variants
  - a child can add values to an inherited axis, add styles to an inherited value, and declare new axes; `defaultVariants` are merged per axis with the child's value winning
  - with `slots`, a child can add slots and style inherited ones; a config with `slots` can only extend one with `slots`
  - `extend` throws at definition time when the value is not an `ev()` result, or when a config with `slots` extends one without
  - add a third type parameter to `EvConfig<T, N, E>` for the type of the `extend` value (defaults to `undefined`)

- [#54](https://github.com/JeongHwan-dev/emotion-variants/pull/54) [`36c2199`](https://github.com/JeongHwan-dev/emotion-variants/commit/36c2199ae2d18b8331288fd39b6cbf649e84ebcb) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(core): add `createEv` for responsive variant values
  
  - `createEv({ breakpoints })` returns `{ ev }`; breakpoints are media queries keyed by a name, declared smallest first
  - every variant prop of that `ev` also accepts `{ initial, [breakpoint]: value }`; `initial` falls back to the default variant, and each breakpoint's styles are wrapped in its media query, in declared order
  - an axis that received a responsive value matches no compound variant in that call
  - `className()` and slot functions accept the same values; `defaultVariants` does not
  - the exported `ev` is `createEv().ev` and behaves as before
  - add the `Ev<B>` type, and a trailing breakpoint-name parameter `B` (defaults to `never`) to `EvVariants<T, B>`, `EvFunction<T, B>`, and `EvSlotsFunction<N, T, B>`

- [#51](https://github.com/JeongHwan-dev/emotion-variants/pull/51) [`768ad08`](https://github.com/JeongHwan-dev/emotion-variants/commit/768ad08b66773b89461068353903bc67905d537b) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(core): add `slots` and `compoundSlots` for multi-part components
  
  - `ev({ slots })` styles every part of a component from one config. Variant values and compound `style` are keyed by slot name, and the call returns one style function per slot: `const { root, title } = card({ size })`, then `css={root()}`
  - a slot function accepts the same variants as the call, resolved per axis as slot props, then call props, then `defaultVariants`; compound entries are matched per slot against the resolved values
  - `compoundSlots` applies one style to several slots, always or only when `variants` match
  - with `slots`, `className()` returns one class name per slot and there is no `classNames`; `base` cannot be combined with `slots`
  - export the `EvSlotsFunction` type, and add a second type parameter to `EvConfig<T, N>` for the slot names (defaults to `never`)
  - `ReturnType<ReturnType<typeof ev>>` no longer resolves to `SerializedStyles[]`, because `ev` now returns either form; use `SerializedStyles[]` from `@emotion/react` directly

- [#50](https://github.com/JeongHwan-dev/emotion-variants/pull/50) [`83838ab`](https://github.com/JeongHwan-dev/emotion-variants/commit/83838abe785eb3525ee3d26d678fe236eba6a73d) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(core): add the `VariantProps` type and array conditions in `compoundVariants`
  
  - export `VariantProps<T>`, which extracts the variant props from an `ev()` result: `type ButtonVariants = VariantProps<typeof button>`
  - a `compoundVariants` condition can now be an array of values, which matches when the variant has any of them: `{ variants: { size: ['small', 'medium'] }, style }`
  - fix a variant value that only exists on `Object.prototype`, such as `'constructor'`, pushing a non-style value into the result; unknown values are now ignored

## 2.0.0

### Major Changes

- [#43](https://github.com/JeongHwan-dev/emotion-variants/pull/43) [`3456f97`](https://github.com/JeongHwan-dev/emotion-variants/commit/3456f97b6273c4d918e2ce8315e1f056c58767a9) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(core): apply default variants when a prop is `undefined`, make `classNames` return real class names
  
  - `button({ size: undefined })` now falls back to `defaultVariants.size` instead of dropping it; this matches the README `Button` example which forwards possibly-undefined props
  - `classNames` previously returned `"[object Object]"` for every entry because `@emotion/react`'s `css()` yields `SerializedStyles`, not class names. It now injects each style through `@emotion/css` on first access and returns the generated class names
  - add `className(variants)`, which returns one class name covering base, variant and compound variant styles, for `className` props and non-React code
  - `@emotion/css` is a new required peer dependency
  - `ev()` now always returns `SerializedStyles[]` (previously `Interpolation<unknown>`, a bare object when only one style matched); the `css` prop accepts both

## 1.0.2

### Patch Changes

- [#41](https://github.com/JeongHwan-dev/emotion-variants/pull/41) [`176a7f2`](https://github.com/JeongHwan-dev/emotion-variants/commit/176a7f2c57e6d561a24d245261fad8fcf24a35d1) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - chore(core): switch to ESM package type and fix ESM type resolution
  
  - set "type": "module"; emit dist/index.{js,d.ts} for ESM and dist/index.{cjs,d.cts} for CJS
  - split exports "types" per import/require condition so node16 ESM no longer resolves CJS types
  - add "sideEffects": false, use git+https repository url, narrow "files" to dist
  - drop redundant react peer dependency (@emotion/react already declares it)
  - remove duplicate build from the release script (prepublishOnly already builds)
  - rename .lintstagedrc.js to .cjs, delete stale .npmignore, bump @types/node to 22

## 1.0.1

### Patch Changes

- [#33](https://github.com/JeongHwan-dev/emotion-variants/pull/33) [`ddc21a5`](https://github.com/JeongHwan-dev/emotion-variants/commit/ddc21a54361ff8a0a25691e4f59f11ae4f89bb95) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - chore(core): build with tsdown instead of tsup
  
  Output filenames and entry points are unchanged; the bundle is 27-31% smaller gzipped.

- [#27](https://github.com/JeongHwan-dev/emotion-variants/pull/27) [`ae2f98e`](https://github.com/JeongHwan-dev/emotion-variants/commit/ae2f98e706bab33eec4443769e06a12dea5fcc90) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - chore(core): remove unused `@emotion/serialize` runtime dependency

- [#25](https://github.com/JeongHwan-dev/emotion-variants/pull/25) [`2630063`](https://github.com/JeongHwan-dev/emotion-variants/commit/26300636cf33e9186b19c376e0dfa0a9dc7e8e9c) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - ci(release): migrate release pipeline from semantic-release to changesets

## 1.0.0

### Major Changes

- [`967258d`](https://github.com/JeongHwan-dev/emotion-variants/commit/967258df6562017bd60924a9f63a7bb617eba654) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **ev:** initial implementation of emotion-variants

### Patch Changes

- [#10](https://github.com/JeongHwan-dev/emotion-variants/pull/10) [`c919712`](https://github.com/JeongHwan-dev/emotion-variants/commit/c91971282e5e2f76e67e322fdccec7d4531e45f3) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **cursor:** add emotion-variants library rules and update frontend guidelines
- [#11](https://github.com/JeongHwan-dev/emotion-variants/pull/11) [`6482440`](https://github.com/JeongHwan-dev/emotion-variants/commit/6482440bae4f21d6666ba755df07b89edf8d5a6e) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **examples:** add design system example project
- [#2](https://github.com/JeongHwan-dev/emotion-variants/pull/2) [`1aaa93a`](https://github.com/JeongHwan-dev/emotion-variants/commit/1aaa93a825039519d61a25c353f07ac0ce865a5c) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **github:** add pull request template to repository
- [#9](https://github.com/JeongHwan-dev/emotion-variants/pull/9) [`1af7d81`](https://github.com/JeongHwan-dev/emotion-variants/commit/1af7d8108a97a8fd91e22d94d404919f24dccc7d) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **biome:** update biome version and clean up configuration
- [#5](https://github.com/JeongHwan-dev/emotion-variants/pull/5) [`d157a3d`](https://github.com/JeongHwan-dev/emotion-variants/commit/d157a3d3af806fd0880a5f878f77262282537c20) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **commitizen:** add commitizen configuration
- [#6](https://github.com/JeongHwan-dev/emotion-variants/pull/6) [`03f3da8`](https://github.com/JeongHwan-dev/emotion-variants/commit/03f3da8773ed2162afc9501d4a66ef933c0a8c16) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **commitizen:** improve commit message validation logic
- [#8](https://github.com/JeongHwan-dev/emotion-variants/pull/8) [`2323bbd`](https://github.com/JeongHwan-dev/emotion-variants/commit/2323bbd567cce5556e6712a4f36a99d6880d3465) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **commitizen:** update commitizen config
- [#14](https://github.com/JeongHwan-dev/emotion-variants/pull/14) [`f388a20`](https://github.com/JeongHwan-dev/emotion-variants/commit/f388a20c299996944a4df91aaa498f6af8449503) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **github:** update generate labels scripts and labels.json
- [#7](https://github.com/JeongHwan-dev/emotion-variants/pull/7) [`b0d9000`](https://github.com/JeongHwan-dev/emotion-variants/commit/b0d9000b109119555bb7ae1c65d49e12a5529293) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **husky:** add husky for pre-commit and update scripts
- [#1](https://github.com/JeongHwan-dev/emotion-variants/pull/1) [`2137060`](https://github.com/JeongHwan-dev/emotion-variants/commit/213706015976812b9d8bcbb5922d928516dc42fe) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **npmrc:** add .npmrc to ignore workspace root check
- [#12](https://github.com/JeongHwan-dev/emotion-variants/pull/12) [`d6510b0`](https://github.com/JeongHwan-dev/emotion-variants/commit/d6510b010410ec883cc793745f5dab9301b39873) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **release:** configure semantic release with GitHub Actions
- [#18](https://github.com/JeongHwan-dev/emotion-variants/pull/18) [`656c4a8`](https://github.com/JeongHwan-dev/emotion-variants/commit/656c4a87e08f90ad23b5bc297dedfbfcab5d5eac) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **release:** fix release workflow
- [#19](https://github.com/JeongHwan-dev/emotion-variants/pull/19) [`76eefea`](https://github.com/JeongHwan-dev/emotion-variants/commit/76eefea731dce61fac28838a8bbb22e86eca422b) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **release:** fix release workflow
- [#13](https://github.com/JeongHwan-dev/emotion-variants/pull/13) [`06e8467`](https://github.com/JeongHwan-dev/emotion-variants/commit/06e8467e2d1158e5ab2eb0f10313b71129be2345) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **release:** fix release workflow conditions and Node.js version
- [#16](https://github.com/JeongHwan-dev/emotion-variants/pull/16) [`e8497a9`](https://github.com/JeongHwan-dev/emotion-variants/commit/e8497a9f851c4cb835dbc9cc2d625bbdea7d1829) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **release:** update release configuration and add release script
- [#3](https://github.com/JeongHwan-dev/emotion-variants/pull/3) [`2488518`](https://github.com/JeongHwan-dev/emotion-variants/commit/248851831fff477f53a2810c48814b6380304b65) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **workflows:** add auto PR assignee workflow to assign repository owner
- [#4](https://github.com/JeongHwan-dev/emotion-variants/pull/4) [`3373071`](https://github.com/JeongHwan-dev/emotion-variants/commit/337307185d1f55b6224711cdcde0e0850bc70729) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - **workflows:** add automated label generation files
