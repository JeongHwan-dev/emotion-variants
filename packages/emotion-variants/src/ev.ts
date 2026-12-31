import type { SerializedStyles } from '@emotion/react';
import { css as emotionCss } from '@emotion/react';
import type {
  AnyVariantConfig,
  ClassNameHelpers,
  Ev,
  EvClassNameMap,
  EvFunction,
  EvSlotsFunction,
  EvStyle,
  VariantValue,
} from './types';

type Defaults = Record<string, VariantValue | undefined>;

type ResponsiveValue = Record<string, VariantValue | undefined>;

type VariantInput = Record<string, VariantValue | ResponsiveValue | undefined>;

type Condition = Record<string, VariantValue | ReadonlyArray<VariantValue> | undefined>;

type SlotStyles = Record<string, SerializedStyles>;

interface Config {
  extend?: object;
  base?: EvStyle;
  slots?: Record<string, EvStyle>;
  variants?: Record<string, Record<string, EvStyle>>;
  compoundVariants?: Array<{
    variants: Condition;
    style: EvStyle;
  }>;
  compoundSlots?: Array<{
    slots: ReadonlyArray<string>;
    variants?: Condition;
    style: EvStyle;
  }>;
  defaultVariants?: Defaults;
}

interface Internals {
  slotNames?: string[] | undefined;
  variantKeys: string[];
  layers: Array<{
    base: SlotStyles;
    variants: Record<string, Record<string, SlotStyles>>;
  }>;
  compoundStyles: Array<{
    condition: Record<string, string[]>;
    styles: SlotStyles;
  }>;
  defaultVariants: Defaults;
  breakpoints: Array<[name: string, query: string]>;
  breakpointStyles: Map<string, SerializedStyles>;
}

const ROOT_SLOT = '';

const ROOT_INTERNALS: Internals = {
  variantKeys: [],
  layers: [],
  compoundStyles: [],
  defaultVariants: {},
  breakpoints: [],
  breakpointStyles: new Map(),
};

const registry = new WeakMap<object, Internals>();

const isDefined = <T>(value: T | undefined): value is T => value !== undefined;

const own = <V>(source: Record<string, V>, key: string): V | undefined =>
  Object.prototype.hasOwnProperty.call(source, key) ? source[key] : undefined;

const unique = <T>(values: T[]): T[] => [...new Set(values)];

const table = <V>(entries: Array<readonly [string, V]>): Record<string, V> =>
  Object.assign(Object.create(null), Object.fromEntries(entries));

const mapTable = <T, V>(source: Record<string, T>, transform: (value: T) => V): Record<string, V> =>
  table(Object.entries(source).map(([key, value]) => [key, transform(value)] as const));

const valuesOf = (layers: Internals['layers'], key: string): string[] =>
  unique(layers.flatMap((layer) => Object.keys(layer.variants[key] ?? {})));

const toCondition = (condition: Condition = {}): Record<string, string[]> =>
  Object.fromEntries(
    Object.entries(condition)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [key, [value].flat().map(String)]),
  );

const cellsOf = (layers: Internals['layers'], key: string, valueKey: string, slot: string) =>
  layers.map((layer) => layer.variants[key]?.[valueKey]?.[slot]).filter(isDefined);

const atBreakpoint = (
  { layers, breakpointStyles }: Internals,
  query: string,
  key: string,
  valueKey: string,
  slot: string,
) => {
  const cacheKey = JSON.stringify([query, key, valueKey, slot]);
  const cells = cellsOf(layers, key, valueKey, slot);

  if (cells.length && !breakpointStyles.has(cacheKey)) {
    breakpointStyles.set(
      cacheKey,
      emotionCss({
        [query]: cells,
      }),
    );
  }

  return breakpointStyles.get(cacheKey);
};

const stylesOf = (
  internals: Internals,
  key: string,
  value: VariantValue | ResponsiveValue,
  slot: string,
) => {
  const { layers, defaultVariants, breakpoints } = internals;

  if (typeof value !== 'object') {
    return cellsOf(layers, key, String(value), slot);
  }

  const initial = value.initial ?? own(defaultVariants, key);

  return [
    ...(initial === undefined ? [] : cellsOf(layers, key, String(initial), slot)),
    ...breakpoints
      .filter(([name]) => value[name] !== undefined)
      .map(([name, query]) => atBreakpoint(internals, query, key, String(value[name]), slot))
      .filter(isDefined),
  ];
};

const resolve = (
  internals: Internals,
  slot: string,
  props: VariantInput,
  slotProps: VariantInput = {},
): SerializedStyles[] => {
  const { variantKeys, layers, compoundStyles, defaultVariants } = internals;

  const values = variantKeys
    .map(
      (key) => [key, own(slotProps, key) ?? own(props, key) ?? own(defaultVariants, key)] as const,
    )
    .filter((entry): entry is [string, VariantValue | ResponsiveValue] => entry[1] !== undefined);

  const resolved = table(
    values
      .filter((entry): entry is [string, VariantValue] => typeof entry[1] !== 'object')
      .map(([key, value]) => [key, String(value)] as const),
  );

  return [
    ...layers.map((layer) => layer.base[slot]),
    ...values.flatMap(([key, value]) => stylesOf(internals, key, value, slot)),
    ...compoundStyles
      .filter(({ condition }) =>
        Object.entries(condition).every(([key, matches]) => matches.includes(resolved[key])),
      )
      .map(({ styles }) => styles[slot]),
  ].filter(isDefined);
};

function define(
  {
    extend,
    base,
    slots,
    variants = {},
    compoundVariants = [],
    compoundSlots = [],
    defaultVariants: ownDefaultVariants = {},
  }: Config,
  breakpoints: Array<[name: string, query: string]>,
): EvFunction<AnyVariantConfig> | EvSlotsFunction<string, AnyVariantConfig> {
  const parent = extend ? registry.get(extend) : ROOT_INTERNALS;

  if (!parent) {
    throw new Error(
      '[emotion-variants] `extend` must be a function returned by `ev()`. If it is one, two copies of emotion-variants may be installed.',
    );
  }

  if (slots && extend && !parent.slotNames) {
    throw new Error('[emotion-variants] A config with `slots` cannot extend one without `slots`.');
  }

  const hasSlots = slots !== undefined || parent.slotNames !== undefined;

  const slotNames = hasSlots
    ? unique([...(parent.slotNames ?? []), ...Object.keys(slots ?? {})])
    : undefined;

  const variantKeys = unique([...parent.variantKeys, ...Object.keys(variants)]);

  const defaultVariants = {
    ...parent.defaultVariants,
    ...ownDefaultVariants,
  };

  const serialize = (styles: Record<string, EvStyle>): SlotStyles =>
    mapTable(styles, (style) => emotionCss(style));

  const bySlot = (style: EvStyle) =>
    slotNames
      ? (style as Record<string, EvStyle>)
      : {
          [ROOT_SLOT]: style,
        };

  const layers = [
    ...parent.layers,
    {
      base: serialize(slots ?? (base ? bySlot(base) : {})),
      variants: mapTable(variants, (values) =>
        mapTable(values, (style) => serialize(bySlot(style))),
      ),
    },
  ];

  const compoundStyles = [
    ...parent.compoundStyles,
    ...compoundVariants.map((compoundVariant) => ({
      condition: toCondition(compoundVariant.variants),
      styles: serialize(bySlot(compoundVariant.style)),
    })),
    ...compoundSlots.map((compoundSlot) => {
      const style = emotionCss(compoundSlot.style);

      return {
        condition: toCondition(compoundSlot.variants),
        styles: table(compoundSlot.slots.map((slot) => [slot, style] as const)),
      };
    }),
  ];

  const internals: Internals = {
    slotNames,
    variantKeys,
    layers,
    compoundStyles,
    defaultVariants,
    breakpoints,
    breakpointStyles: new Map(),
  };

  const splitVariantProps = ((props: object) => {
    const entries = Object.entries(props);

    return [
      Object.fromEntries(entries.filter(([key]) => variantKeys.includes(key))),
      Object.fromEntries(entries.filter(([key]) => !variantKeys.includes(key))),
    ];
  }) as EvFunction<AnyVariantConfig>['splitVariantProps'];

  const methods = {
    variants: () => [...variantKeys],
    variantMap: () => Object.fromEntries(variantKeys.map((key) => [key, valuesOf(layers, key)])),
    defaultVariants: (() => ({
      ...defaultVariants,
    })) as EvFunction<AnyVariantConfig>['defaultVariants'],
    splitVariantProps,
  };

  const result = slotNames
    ? Object.assign(
        (props: VariantInput = {}) =>
          Object.fromEntries(
            slotNames.map((slot) => [
              slot,
              (slotProps?: VariantInput) => resolve(internals, slot, props, slotProps),
            ]),
          ),
        methods,
      )
    : Object.assign((props: VariantInput = {}) => resolve(internals, ROOT_SLOT, props), methods);

  registry.set(result, internals);

  return result;
}

/**
 * Creates class-name helpers bound to an Emotion `css` function, such as the one from
 * `@emotion/css` or from an instance made with `@emotion/css/create-instance`.
 *
 * Styles are injected into the cache that `css` function belongs to.
 *
 * @param css - Function that injects styles and returns a class name
 * @returns `className` and `classNameMap` helpers
 *
 * @example
 * ```typescript
 * import { css } from '@emotion/css';
 *
 * export const { className, classNameMap } = createClassName(css);
 *
 * <button className={className(button, { size: 'large' })}>Click me</button>
 * ```
 */
export function createClassName(css: (...styles: SerializedStyles[]) => string): ClassNameHelpers {
  const built = new WeakMap<object, EvClassNameMap<AnyVariantConfig>>();

  const classNameOf = (styles: Array<SerializedStyles | undefined>) => {
    const defined = styles.filter(isDefined);

    return defined.length ? css(...defined) : '';
  };

  const build = ({ layers, variantKeys }: Internals): EvClassNameMap<AnyVariantConfig> => {
    const base = classNameOf(layers.map((layer) => layer.base[ROOT_SLOT]));

    const variants = Object.fromEntries(
      variantKeys.map((key) => [
        key,
        Object.fromEntries(
          valuesOf(layers, key).map((value) => [
            value,
            classNameOf(layers.map((layer) => layer.variants[key]?.[value]?.[ROOT_SLOT])),
          ]),
        ),
      ]),
    );

    return {
      base,
      variants,
    };
  };

  const className = (
    fn: (props?: VariantInput) => SerializedStyles[] | Record<string, () => SerializedStyles[]>,
    props?: VariantInput,
  ) => {
    const result = fn(props);

    return Array.isArray(result)
      ? classNameOf(result)
      : Object.fromEntries(
          Object.entries(result).map(([slot, styles]) => [slot, classNameOf(styles())]),
        );
  };

  const classNameMap = (fn: object) => {
    const internals = registry.get(fn);

    if (!internals || internals.slotNames) {
      throw new Error(
        '[emotion-variants] `classNameMap()` expects a function returned by `ev()` without `slots`. If it is one, two copies of emotion-variants may be installed.',
      );
    }

    const result = built.get(fn) ?? build(internals);

    built.set(fn, result);

    return result;
  };

  return {
    className,
    classNameMap,
  } as ClassNameHelpers;
}

/**
 * Creates an `ev` function that accepts responsive variant values.
 *
 * Declare the breakpoints once, mobile first, and every variant prop of the returned
 * `ev` also takes an object keyed by `initial` and the breakpoint names.
 *
 * @param options - Responsive configuration
 * @param options.breakpoints - Media queries keyed by breakpoint name, smallest first
 * @returns An object holding the configured `ev` function
 *
 * @example
 * ```typescript
 * export const { ev } = createEv({
 *   breakpoints: {
 *     md: '@media (min-width: 768px)',
 *     lg: '@media (min-width: 1024px)',
 *   },
 * });
 *
 * button({
 *   size: {
 *     initial: 'small',
 *     md: 'large',
 *   },
 * });
 * ```
 */
export function createEv<B extends string = never>({
  breakpoints = {},
}: {
  breakpoints?: Partial<Record<B, string>> & { initial?: never };
} = {}): { ev: Ev<B> } {
  const queries = Object.entries<string | undefined>(breakpoints).filter(
    (entry): entry is [string, string] => entry[1] !== undefined,
  );

  return {
    ev: ((config: Config) => define(config, queries)) as Ev<B>,
  };
}

export const ev: Ev = ((config: Config) => define(config, [])) as Ev;
