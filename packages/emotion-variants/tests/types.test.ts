import { css } from '@emotion/css';
import createEmotion from '@emotion/css/create-instance';
import type { CSSObject, SerializedStyles } from '@emotion/react';
import { css as serialized } from '@emotion/react';
import { describe, expect, expectTypeOf, it } from 'vite-plus/test';
import { createClassName, createEv, ev } from '../src/ev';
import type { EvFunction, EvStyle, RequiredVariantProps, VariantProps } from '../src/types';

const { className, classNameMap } = createClassName(css);

describe('ev - Type Tests', () => {
  it('createClassName accepts the css of any @emotion/css instance', () => {
    expectTypeOf(
      createClassName(
        createEmotion({
          key: 'custom',
        }).css,
      ),
    ).toEqualTypeOf<ReturnType<typeof createClassName>>();
  });

  it('infers basic variant types', () => {
    const button = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
        color: {
          primary: {
            background: 'blue',
          },
          secondary: {
            background: 'gray',
          },
        },
      },
    });

    button({
      size: 'small',
      color: 'primary',
    });

    button({
      size: 'large',
    });

    button({
      color: 'secondary',
    });

    button();

    type ButtonVariants = Parameters<typeof button>[0];

    const _test1: ButtonVariants = {
      size: 'small',
      color: 'primary',
    };

    const _test2: ButtonVariants = {
      size: 'large',
    };

    const _test3: ButtonVariants = {
      color: 'secondary',
    };

    const _test4: ButtonVariants = {};

    expectTypeOf(_test1).not.toBeNever();
    expectTypeOf(_test2).not.toBeNever();
    expectTypeOf(_test3).not.toBeNever();
    expectTypeOf(_test4).not.toBeNever();
  });

  it('boolean variant types', () => {
    const button = ev({
      variants: {
        outlined: {
          true: {
            border: '1px solid',
          },
          false: {
            border: 'none',
          },
        },
        disabled: {
          true: {
            opacity: 0.5,
          },
        },
      },
    });

    button({
      outlined: true,
    });

    button({
      outlined: false,
    });

    button({
      disabled: true,
    });

    type ButtonVariants = Parameters<typeof button>[0];

    const _test1: ButtonVariants = {
      outlined: true,
    };

    const _test2: ButtonVariants = {
      outlined: false,
    };

    const _test3: ButtonVariants = {
      disabled: true,
    };

    expectTypeOf(_test1).not.toBeNever();
    expectTypeOf(_test2).not.toBeNever();
    expectTypeOf(_test3).not.toBeNever();
  });

  it('accepts both boolean values on an axis that declares only one', () => {
    const button = ev({
      variants: {
        disabled: {
          true: {
            opacity: 0.5,
          },
        },
      },
      compoundVariants: [
        {
          variants: {
            disabled: false,
          },
          style: {
            cursor: 'pointer',
          },
        },
      ],
      defaultVariants: {
        disabled: false,
      },
    });

    const props: { disabled?: boolean } = {};

    button({
      disabled: props.disabled,
    });

    expectTypeOf<VariantProps<typeof button>>().toEqualTypeOf<{
      disabled?: boolean | undefined;
    }>();

    expectTypeOf(classNameMap(button).variants.disabled).toEqualTypeOf<{
      true: string;
    }>();

    button({
      // @ts-expect-error - only boolean values are added
      disabled: 'yes',
    });
  });

  it('number variant types', () => {
    const box = ev({
      variants: {
        level: {
          1: {
            zIndex: 1,
          },
          2: {
            zIndex: 2,
          },
          3: {
            zIndex: 3,
          },
        },
      },
    });

    box({
      level: 1,
    });

    box({
      level: 2,
    });

    type BoxVariants = Parameters<typeof box>[0];

    const _test1: BoxVariants = {
      level: 1,
    };

    const _test2: BoxVariants = {
      level: 2,
    };

    const _test3: BoxVariants = {};

    expectTypeOf(_test1).not.toBeNever();
    expectTypeOf(_test2).not.toBeNever();
    expectTypeOf(_test3).not.toBeNever();
  });

  it('ev() returns an EvFunction', () => {
    const button = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
      },
    });

    type ButtonConfig = {
      size: {
        small: { fontSize: string };
        large: { fontSize: string };
      };
    };

    expectTypeOf(button).toExtend<EvFunction<ButtonConfig>>();
    expectTypeOf(button.variants).toBeFunction();
    expectTypeOf(button()).toEqualTypeOf<SerializedStyles[]>();
  });

  it('variantMap and defaultVariants are typed from the config', () => {
    const button = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
        disabled: {
          true: {
            opacity: 0.5,
          },
        },
        level: {
          1: {
            zIndex: 1,
          },
          2: {
            zIndex: 2,
          },
        },
      },
      defaultVariants: {
        size: 'small',
      },
    });

    const iconButton = ev({
      extend: button,
      variants: {
        size: {
          huge: {
            fontSize: '20px',
          },
        },
        round: {
          true: {
            borderRadius: '50%',
          },
        },
      },
    });

    const card = ev({
      slots: {
        root: {
          padding: 16,
        },
      },
      variants: {
        size: {
          large: {
            root: {
              padding: 24,
            },
          },
        },
      },
    });

    const plain = ev({
      base: {
        padding: '10px',
      },
    });

    expectTypeOf(button.variantMap()).toEqualTypeOf<{
      size: Array<'small' | 'large'>;
      disabled: Array<'true'>;
      level: Array<'1' | '2'>;
    }>();

    expectTypeOf(button.defaultVariants()).toEqualTypeOf<{
      size?: 'small' | 'large' | undefined;
      disabled?: boolean | undefined;
      level?: 1 | 2 | undefined;
    }>();

    expectTypeOf(iconButton.variantMap().size).toEqualTypeOf<Array<'small' | 'large' | 'huge'>>();
    expectTypeOf(iconButton.variantMap().round).toEqualTypeOf<Array<'true'>>();

    expectTypeOf(iconButton.defaultVariants().size).toEqualTypeOf<
      'small' | 'large' | 'huge' | undefined
    >();

    expectTypeOf(card.variantMap()).toEqualTypeOf<{ size: Array<'large'> }>();
    expectTypeOf(card.defaultVariants()).toEqualTypeOf<{ size?: 'large' | undefined }>();
    expectTypeOf(plain.variantMap()).toBeObject();
    expectTypeOf(button).toBeCallableWith(button.defaultVariants());
  });

  it('splitVariantProps types the variant props and the rest', () => {
    const button = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
      },
    });

    const card = ev({
      slots: {
        root: {
          padding: 16,
        },
      },
      variants: {
        size: {
          large: {
            root: {
              padding: 24,
            },
          },
        },
      },
    });

    const plain = ev({
      base: {
        padding: '10px',
      },
    });

    const props: VariantProps<typeof button> & { id: string } = {
      size: 'large',
      id: 'save',
    };

    const [variantProps, rest] = button.splitVariantProps(props);

    expectTypeOf(variantProps).toEqualTypeOf<{ size?: 'small' | 'large' | undefined }>();
    expectTypeOf(rest).branded.toEqualTypeOf<{ id: string }>();
    expectTypeOf(button).toBeCallableWith(variantProps);
    expectTypeOf(card.splitVariantProps(props)[1]).branded.toEqualTypeOf<{ id: string }>();

    expectTypeOf(plain.splitVariantProps(props)[1]).branded.toEqualTypeOf<{
      size?: 'small' | 'large';
      id: string;
    }>();
  });

  it('splitVariantProps keeps inherited, boolean and responsive axes and each member of a union', () => {
    const { ev: responsiveEv } = createEv({
      breakpoints: {
        md: '@media (min-width: 768px)',
      },
    });

    const button = responsiveEv({
      variants: {
        color: {
          primary: {
            background: 'blue',
          },
          secondary: {
            background: 'gray',
          },
        },
      },
    });

    const iconButton = responsiveEv({
      extend: button,
      variants: {
        round: {
          true: {
            borderRadius: '50%',
          },
          false: {
            borderRadius: 0,
          },
        },
      },
    });

    type Color = 'primary' | 'secondary';

    type Variants = VariantProps<typeof iconButton>;

    const titled: { title?: string } & Variants = {};

    const [variantProps, rest] = iconButton.splitVariantProps(titled);

    expectTypeOf(variantProps).branded.toEqualTypeOf<{
      color?: Color | { initial?: Color; md?: Color };
      round?: boolean | { initial?: boolean; md?: boolean };
    }>();

    expectTypeOf(rest).branded.toEqualTypeOf<{ title?: string }>();
    expectTypeOf(iconButton).toBeCallableWith(variantProps);

    const [, linkOrButton] = iconButton.splitVariantProps(
      {} as ({ as: 'a'; href: string } | { as: 'button' }) & Variants,
    );

    expectTypeOf(linkOrButton).branded.toEqualTypeOf<
      { as: 'a'; href: string } | { as: 'button' }
    >();
  });

  it('classNameMap and className types', () => {
    const button = ev({
      base: {
        padding: '10px',
      },
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
        outlined: {
          true: {
            border: '1px solid',
          },
          false: {
            border: 'none',
          },
        },
        level: {
          1: {
            zIndex: 1,
          },
          2: {
            zIndex: 2,
          },
        },
      },
    });

    expectTypeOf(classNameMap(button).base).toBeString();

    expectTypeOf(classNameMap(button).variants.size).toEqualTypeOf<{
      small: string;
      large: string;
    }>();

    expectTypeOf(classNameMap(button).variants.outlined).toEqualTypeOf<{
      true: string;
      false: string;
    }>();

    expectTypeOf(classNameMap(button).variants.level).toEqualTypeOf<{ 1: string; 2: string }>();

    // @ts-expect-error - 'medium' is not a size value
    className(button, {
      size: 'medium',
    });

    expectTypeOf(className(button)).toBeString();
  });

  it('extracts the call props with VariantProps', () => {
    const button = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
        outlined: {
          true: {
            border: '1px solid',
          },
          false: {
            border: 'none',
          },
        },
        level: {
          1: {
            zIndex: 1,
          },
          2: {
            zIndex: 2,
          },
        },
      },
    });

    const plain = ev({
      base: {
        padding: '10px',
      },
    });

    expectTypeOf<VariantProps<typeof button>>().toEqualTypeOf<{
      size?: 'small' | 'large' | undefined;
      outlined?: boolean | undefined;
      level?: 1 | 2 | undefined;
    }>();

    expectTypeOf<VariantProps<typeof button>>().toEqualTypeOf<
      NonNullable<Parameters<typeof button>[0]>
    >();

    expectTypeOf<VariantProps<typeof plain>>().toEqualTypeOf<
      NonNullable<Parameters<typeof plain>[0]>
    >();

    expectTypeOf<VariantProps<string>>().toBeNever();
  });

  it('accepts an explicit undefined under exactOptionalPropertyTypes', () => {
    const { ev: responsiveEv } = createEv({
      breakpoints: {
        md: '@media (min-width: 768px)',
      },
    });

    const config = {
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
      },
    };

    const button = ev({
      ...config,
      compoundVariants: [
        {
          variants: {
            size: undefined,
          },
          style: {
            fontWeight: 'bold',
          },
        },
      ],
      defaultVariants: {
        size: undefined,
      },
    });

    const responsive = responsiveEv(config);
    const props: { size?: 'small' | 'large' } = {};

    button({
      size: props.size,
    });

    responsive({
      size: {
        initial: props.size,
        md: props.size,
      },
    });

    expectTypeOf<RequiredVariantProps<typeof button>>().branded.toEqualTypeOf<{
      size: 'small' | 'large';
    }>();
  });

  it('requires the named keys with RequiredVariantProps, or every key when none is named', () => {
    const button = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
        outlined: {
          true: {
            border: '1px solid',
          },
        },
      },
    });

    expectTypeOf<RequiredVariantProps<typeof button, 'size'>>().branded.toEqualTypeOf<{
      size: 'small' | 'large';
      outlined?: boolean | undefined;
    }>();

    expectTypeOf<RequiredVariantProps<typeof button>>().branded.toEqualTypeOf<{
      size: 'small' | 'large';
      outlined: boolean;
    }>();

    // @ts-expect-error - not a variant key
    expectTypeOf<RequiredVariantProps<typeof button, 'color'>>().not.toBeNever();
    expectTypeOf<RequiredVariantProps<string>>().toBeNever();
  });

  it('reads slot, extended and responsive functions with RequiredVariantProps', () => {
    const { ev: responsiveEv } = createEv({
      breakpoints: {
        md: '@media (min-width: 768px)',
      },
    });

    const card = responsiveEv({
      slots: {
        root: {
          padding: 16,
        },
      },
      variants: {
        size: {
          small: {
            root: {
              padding: 8,
            },
          },
          large: {
            root: {
              padding: 24,
            },
          },
        },
      },
    });

    const elevatedCard = responsiveEv({
      extend: card,
      variants: {
        elevated: {
          true: {
            root: {
              boxShadow: '0 1px 2px black',
            },
          },
          false: {
            root: {
              boxShadow: 'none',
            },
          },
        },
      },
    });

    type Size = 'small' | 'large';

    expectTypeOf<RequiredVariantProps<typeof elevatedCard, 'size'>>().branded.toEqualTypeOf<{
      size: Size | { initial?: Size | undefined; md?: Size | undefined };
      elevated?: boolean | { initial?: boolean | undefined; md?: boolean | undefined } | undefined;
    }>();
  });

  it('compound variant conditions accept a value or an array of values', () => {
    ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
        outlined: {
          true: {
            border: '1px solid',
          },
          false: {
            border: 'none',
          },
        },
      },
      compoundVariants: [
        {
          variants: {
            size: ['small', 'large'],
            outlined: [true, false],
          },
          style: {
            fontWeight: 'bold',
          },
        },
        {
          variants: {
            size: ['small', 'large'] as const,
            outlined: true,
          },
          style: {
            fontWeight: 'bold',
          },
        },
        {
          variants: {
            // @ts-expect-error - 'medium' is not a size value
            size: ['small', 'medium'],
          },
          style: {
            fontWeight: 'bold',
          },
        },
        {
          variants: {
            // @ts-expect-error - 'medium' is not a size value
            size: 'medium',
          },
          style: {
            fontWeight: 'bold',
          },
        },
      ],
    });
  });

  it('slots return a style function and a class name per slot', () => {
    const card = ev({
      slots: {
        root: {
          padding: '8px',
        },
        title: {
          fontWeight: 'bold',
        },
      },
      variants: {
        size: {
          small: {
            title: {
              fontSize: '12px',
            },
          },
          large: {
            title: {
              fontSize: '20px',
            },
          },
        },
      },
      compoundVariants: [
        {
          variants: {
            size: 'large',
          },
          style: {
            root: {
              padding: '16px',
            },
          },
        },
      ],
      compoundSlots: [
        {
          slots: ['root', 'title'],
          variants: {
            size: ['small', 'large'],
          },
          style: {
            margin: '0',
          },
        },
      ],
      defaultVariants: {
        size: 'small',
      },
    });

    type Variants = {
      size?: 'small' | 'large' | undefined;
    };

    type SlotFunction = (slotVariants?: Variants) => SerializedStyles[];

    expectTypeOf(card()).toEqualTypeOf<{
      root: SlotFunction;
      title: SlotFunction;
    }>();

    expectTypeOf(className(card)).toEqualTypeOf<{
      root: string;
      title: string;
    }>();

    expectTypeOf<VariantProps<typeof card>>().toEqualTypeOf<Variants>();
    // @ts-expect-error - classNameMap() does not accept a function with slots
    expect(() => classNameMap(card)).toThrow('[emotion-variants]');

    card().title({
      // @ts-expect-error - 'medium' is not a size value
      size: 'medium',
    });
  });

  it('slots reject styles that are not keyed by a declared slot', () => {
    ev({
      slots: {
        root: {
          padding: '8px',
        },
      },
      variants: {
        size: {
          small: {
            // @ts-expect-error - 'title' is not a slot
            title: {
              fontSize: '12px',
            },
          },
        },
      },
    });

    ev({
      slots: {
        root: {
          padding: '8px',
        },
      },
      compoundSlots: [
        {
          // @ts-expect-error - 'title' is not a slot
          slots: ['root', 'title'],
          style: {
            margin: '0',
          },
        },
      ],
    });

    ev({
      slots: {
        root: {
          padding: '8px',
        },
      },
      compoundVariants: [
        {
          variants: {},
          style: {
            // @ts-expect-error - a slot-mode compound style is keyed by slot
            margin: '0',
          },
        },
      ],
    });
  });

  it('types a slots record that may be empty as a slot function', () => {
    const slots: Record<string, CSSObject> = {};

    expectTypeOf(
      ev({
        slots,
      })().root,
    ).returns.toEqualTypeOf<SerializedStyles[]>();
  });

  it('slots and base are mutually exclusive', () => {
    ev({
      // @ts-expect-error - use `slots` for base styles once it is declared
      base: {
        padding: '8px',
      },
      slots: {
        root: {
          padding: '8px',
        },
      },
    });

    ev({
      base: {
        padding: '8px',
      },
      // @ts-expect-error - compoundSlots needs `slots`
      compoundSlots: [],
    });
  });

  it('extend merges the parent variants into the child', () => {
    const button = ev({
      base: {
        padding: '8px',
      },
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
        tone: {
          neutral: {
            color: 'gray',
          },
          danger: {
            color: 'red',
          },
        },
      },
    });

    const iconButton = ev({
      extend: button,
      variants: {
        size: {
          large: {
            width: '48px',
          },
          huge: {
            fontSize: '24px',
          },
        },
        round: {
          true: {
            borderRadius: '50%',
          },
        },
      },
      compoundVariants: [
        {
          variants: {
            tone: 'danger',
            size: ['small', 'huge'],
            round: true,
          },
          style: {
            fontWeight: 'bold',
          },
        },
        {
          variants: {
            // @ts-expect-error - 'loud' is not a tone value of the parent
            tone: 'loud',
          },
          style: {
            fontWeight: 'bold',
          },
        },
      ],
      defaultVariants: {
        tone: 'neutral',
        size: 'huge',
      },
    });

    expectTypeOf<VariantProps<typeof iconButton>>().toEqualTypeOf<{
      size?: 'small' | 'large' | 'huge' | undefined;
      tone?: 'neutral' | 'danger' | undefined;
      round?: boolean | undefined;
    }>();

    expectTypeOf(iconButton()).toEqualTypeOf<SerializedStyles[]>();
    expectTypeOf(iconButton.variants()).toEqualTypeOf<Array<'size' | 'tone' | 'round'>>();
    expectTypeOf(classNameMap(iconButton).variants.size.huge).toBeString();
    expectTypeOf(classNameMap(iconButton).variants.tone.danger).toBeString();

    const fab = ev({
      extend: iconButton,
      base: {
        position: 'fixed',
      },
      defaultVariants: {
        round: true,
        // @ts-expect-error - 'medium' is not a size value anywhere in the chain
        size: 'medium',
      },
    });

    expectTypeOf<VariantProps<typeof fab>>().toEqualTypeOf<VariantProps<typeof iconButton>>();

    const link = ev({
      extend: ev({
        base: {
          cursor: 'pointer',
        },
      }),
      variants: {
        underline: {
          true: {
            textDecoration: 'underline',
          },
          false: {
            textDecoration: 'none',
          },
        },
      },
    });

    expectTypeOf<VariantProps<typeof link>>().toEqualTypeOf<{
      underline?: boolean | undefined;
    }>();
  });

  it('extend keeps the slots of the parent', () => {
    const card = ev({
      slots: {
        root: {
          padding: '8px',
        },
        title: {
          fontWeight: 'bold',
        },
      },
      variants: {
        size: {
          small: {},
          large: {
            root: {
              padding: '16px',
            },
          },
        },
      },
    });

    const mediaCard = ev({
      extend: card,
      slots: {
        footer: {
          display: 'flex',
        },
      },
      variants: {
        size: {
          large: {
            title: {
              fontSize: '20px',
            },
            footer: {
              gap: '8px',
            },
          },
        },
      },
      compoundSlots: [
        {
          slots: ['root', 'footer'],
          style: {
            margin: '0',
          },
        },
      ],
    });

    type Variants = {
      size?: 'small' | 'large' | undefined;
    };

    type SlotFunction = (slotVariants?: Variants) => SerializedStyles[];

    expectTypeOf(mediaCard()).toEqualTypeOf<{
      root: SlotFunction;
      title: SlotFunction;
      footer: SlotFunction;
    }>();

    // @ts-expect-error - classNameMap() does not accept a function with slots
    expect(() => classNameMap(mediaCard)).toThrow('[emotion-variants]');

    const toneCard = ev({
      extend: card,
      variants: {
        tone: {
          danger: {
            title: {
              color: 'red',
            },
            // @ts-expect-error - 'footer' is not a slot of the parent
            footer: {
              color: 'red',
            },
          },
        },
      },
    });

    expectTypeOf(className(toneCard)).toEqualTypeOf<{
      root: string;
      title: string;
    }>();
  });

  it('extend rejects mixing a config with slots and one without', () => {
    const button = ev({
      base: {
        padding: '8px',
      },
    });

    const card = ev({
      slots: {
        root: {
          padding: '8px',
        },
      },
    });

    expect(() =>
      ev({
        // @ts-expect-error - a config with slots can only extend one with slots
        extend: button,
        slots: {
          root: {
            padding: '8px',
          },
        },
      }),
    ).toThrow('[emotion-variants]');

    ev({
      extend: card,
      // @ts-expect-error - use `slots` for base styles when the parent declares slots
      base: {
        padding: '8px',
      },
    });

    expect(() =>
      ev({
        // @ts-expect-error - extend takes an ev() result
        extend: {},
      }),
    ).toThrow('[emotion-variants]');
  });

  it('createEv accepts responsive values for its breakpoints', () => {
    const { ev: responsive } = createEv({
      breakpoints: {
        md: '@media (min-width: 768px)',
        lg: '@media (min-width: 1024px)',
      },
    });

    const button = responsive({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          large: {
            fontSize: '16px',
          },
        },
      },
      defaultVariants: {
        // @ts-expect-error - a default is a single value
        size: {
          initial: 'small',
        },
      },
    });

    type Size = 'small' | 'large';

    expectTypeOf<VariantProps<typeof button>>().toEqualTypeOf<{
      size?:
        | Size
        | {
            initial?: Size | undefined;
            md?: Size | undefined;
            lg?: Size | undefined;
          }
        | undefined;
    }>();

    expectTypeOf(button).toEqualTypeOf<
      EvFunction<
        {
          size: {
            small: {
              fontSize: string;
            };
            large: {
              fontSize: string;
            };
          };
        },
        'md' | 'lg'
      >
    >();

    button({
      size: {
        initial: 'small',
        // @ts-expect-error - 'medium' is not a size value
        md: 'medium',
      },
    });

    button({
      size: {
        // @ts-expect-error - 'xl' is not a declared breakpoint
        xl: 'large',
      },
    });

    const card = responsive({
      slots: {
        root: {
          padding: '8px',
        },
      },
      variants: {
        size: {
          small: {},
          large: {
            root: {
              padding: '16px',
            },
          },
        },
      },
    });

    card({
      size: {
        md: 'large',
      },
    }).root({
      size: {
        lg: 'small',
      },
    });

    responsive({
      extend: button,
    })({
      size: {
        md: 'large',
      },
    });
  });

  it('responsive values need declared breakpoints', () => {
    const button = ev({
      variants: {
        size: {
          small: {},
          large: {},
        },
      },
    });

    button({
      // @ts-expect-error - the default ev has no breakpoints
      size: {
        initial: 'small',
      },
    });

    createEv({
      breakpoints: {
        // @ts-expect-error - 'initial' is reserved for the value below every breakpoint
        initial: '@media (min-width: 0)',
        md: '@media (min-width: 768px)',
      },
    });
  });

  it('accepts serialized styles and arrays wherever a style goes', () => {
    const truncate = serialized({
      overflow: 'hidden',
    });

    const shared: EvStyle = [
      truncate,
      {
        padding: '8px',
      },
    ];

    const label = ev({
      base: shared,
      variants: {
        size: {
          small: truncate,
          large: [
            truncate,
            {
              fontSize: '16px',
            },
          ],
        },
      },
      compoundVariants: [
        {
          variants: {
            size: 'large',
          },
          style: [truncate],
        },
      ],
      defaultVariants: {
        size: 'small',
      },
    });

    expectTypeOf(label).parameter(0).toEqualTypeOf<
      | {
          size?: 'small' | 'large' | undefined;
        }
      | undefined
    >();

    const card = ev({
      slots: {
        root: truncate,
        title: [
          truncate,
          {
            fontWeight: 'bold',
          },
        ],
      },
      variants: {
        size: {
          small: {
            root: [truncate],
            title: truncate,
          },
        },
      },
      compoundSlots: [
        {
          slots: ['root', 'title'],
          style: [truncate],
        },
      ],
    });

    expectTypeOf(card().title).returns.toEqualTypeOf<SerializedStyles[]>();

    ev({
      slots: {
        root: truncate,
      },
      variants: {
        size: {
          // @ts-expect-error - a slot-mode variant style is keyed by slot
          small: [truncate],
        },
      },
      compoundVariants: [
        {
          variants: {
            size: 'small',
          },
          // @ts-expect-error - a slot-mode compound style is keyed by slot
          style: [truncate],
        },
        {
          variants: {
            size: 'small',
          },
          // @ts-expect-error - a slot-mode compound style is keyed by slot
          style: truncate,
        },
      ],
    });

    const frozen = ev({
      base: [
        truncate,
        {
          padding: '8px',
        },
      ] as const,
      variants: {
        size: {
          small: [truncate] as const,
        },
      },
    });

    expectTypeOf(frozen).parameter(0).toEqualTypeOf<
      | {
          size?: 'small' | undefined;
        }
      | undefined
    >();

    ev({
      // @ts-expect-error - an array entry is a style, not a condition
      base: [false, truncate],
    });

    ev({
      // @ts-expect-error - a string is not a style
      base: 'color: red;',
    });
  });

  it('type-safe with empty variants', () => {
    const style = ev({
      base: {
        padding: '10px',
      },
    });

    style();
    style({});

    type StyleVariants = Parameters<typeof style>[0];

    const _test1: StyleVariants = {};
    expectTypeOf(_test1).not.toBeNever();
  });
});
