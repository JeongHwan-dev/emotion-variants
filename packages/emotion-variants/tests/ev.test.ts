import { cache, css } from '@emotion/css';
import createEmotion from '@emotion/css/create-instance';
import type { CSSObject, SerializedStyles } from '@emotion/react';
import { css as serialized } from '@emotion/react';
import { describe, expect, it } from 'vite-plus/test';
import { createClassName, createEv, ev } from '../src/ev';

const { className, classNameMap } = createClassName(css);

const stylesOf = (result: SerializedStyles[]) => result.map((s) => s.styles);

describe('ev - Basic Features', () => {
  it('applies base styles only', () => {
    const style = ev({
      base: {
        padding: '10px',
        margin: '5px',
      },
    });

    expect(stylesOf(style())).toEqual(['padding:10px;margin:5px;']);
  });

  it('applies single variant', () => {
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
      },
    });

    expect(
      stylesOf(
        button({
          size: 'small',
        }),
      ),
    ).toEqual(['padding:10px;', 'font-size:12px;']);
  });

  it('applies multiple variants in definition order', () => {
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

    expect(
      stylesOf(
        button({
          color: 'primary',
          size: 'large',
        }),
      ),
    ).toEqual(['font-size:16px;', 'background:blue;']);
  });

  it('applies default variants', () => {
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
      defaultVariants: {
        size: 'small',
      },
    });

    expect(stylesOf(button())).toEqual(['font-size:12px;']);
  });

  it('explicit variant overrides default', () => {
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
      defaultVariants: {
        size: 'small',
      },
    });

    expect(
      stylesOf(
        button({
          size: 'large',
        }),
      ),
    ).toEqual(['font-size:16px;']);
  });

  it('falls back to default when the prop is undefined', () => {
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
      defaultVariants: {
        size: 'small',
      },
    });

    expect(
      stylesOf(
        button({
          size: undefined,
        }),
      ),
    ).toEqual(stylesOf(button()));
  });

  it('does not replace false or 0 with the default', () => {
    const box = ev({
      variants: {
        outlined: {
          true: {
            border: '1px solid',
          },
          false: {
            border: 'none',
          },
        },
        level: {
          0: {
            zIndex: 0,
          },
          1: {
            zIndex: 1,
          },
        },
      },
      defaultVariants: {
        outlined: true,
        level: 1,
      },
    });

    expect(
      stylesOf(
        box({
          outlined: false,
          level: 0,
        }),
      ),
    ).toEqual(['border:none;', 'z-index:0;']);
  });
});

describe('ev - Style Inputs', () => {
  const truncate = serialized({
    overflow: 'hidden',
  });

  const declarationsOf = (result: SerializedStyles[]) =>
    stylesOf(result).map((style) => style.replace(/\s/g, '').replace(/;+/g, ';'));

  it('accepts serialized styles and arrays, later array entries last', () => {
    const label = ev({
      base: [
        truncate,
        {
          padding: '8px',
        },
      ],
      variants: {
        size: {
          small: truncate,
          large: [
            {
              fontSize: '16px',
            },
            [truncate],
          ],
        },
      },
      compoundVariants: [
        {
          variants: {
            size: 'large',
          },
          style: serialized`
            color: red;
          `,
        },
      ],
    });

    expect(
      declarationsOf(
        label({
          size: 'small',
        }),
      ),
    ).toEqual(['overflow:hidden;padding:8px;', 'overflow:hidden;']);

    expect(
      declarationsOf(
        label({
          size: 'large',
        }),
      ),
    ).toEqual(['overflow:hidden;padding:8px;', 'font-size:16px;overflow:hidden;', 'color:red;']);
  });

  it('accepts serialized styles and arrays per slot', () => {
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
            title: [
              truncate,
              {
                fontSize: '12px',
              },
            ],
          },
        },
      },
      compoundSlots: [
        {
          slots: ['root', 'title'],
          style: [
            {
              margin: '0',
            },
          ],
        },
      ],
    });

    const { root, title } = card({
      size: 'small',
    });

    expect(declarationsOf(root())).toEqual(['overflow:hidden;', 'margin:0;']);

    expect(declarationsOf(title())).toEqual([
      'overflow:hidden;font-weight:bold;',
      'overflow:hidden;font-size:12px;',
      'margin:0;',
    ]);
  });

  it('keeps serialized styles and arrays through extend and breakpoints', () => {
    const { ev: responsiveEv } = createEv({
      breakpoints: {
        md: '@media (min-width: 768px)',
      },
    });

    const parent = responsiveEv({
      base: [
        truncate,
        {
          padding: '8px',
        },
      ],
      variants: {
        size: {
          small: truncate,
          large: [
            {
              fontSize: '16px',
            },
          ],
        },
      },
    });

    const child = responsiveEv({
      extend: parent,
      base: serialized`
        color: red;
      `,
      variants: {
        size: {
          large: [
            truncate,
            {
              margin: '0',
            },
          ],
        },
      },
    });

    expect(
      declarationsOf(
        child({
          size: {
            initial: 'small',
            md: 'large',
          },
        }),
      ),
    ).toEqual([
      'overflow:hidden;padding:8px;',
      'color:red;',
      'overflow:hidden;',
      '@media(min-width:768px){font-size:16px;overflow:hidden;margin:0;}',
    ]);
  });
});

describe('ev - Compound Variants', () => {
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
      color: {
        primary: {
          background: 'blue',
        },
        secondary: {
          background: 'gray',
        },
      },
    },
    compoundVariants: [
      {
        variants: {
          size: 'large',
          color: 'primary',
        },
        style: {
          fontWeight: 'bold',
        },
      },
      {
        variants: {
          size: 'small',
          color: 'secondary',
        },
        style: {
          fontStyle: 'italic',
        },
      },
    ],
    defaultVariants: {
      size: 'large',
    },
  });

  it('appends compound styles after base and variants when the condition matches', () => {
    expect(
      stylesOf(
        button({
          size: 'large',
          color: 'primary',
        }),
      ),
    ).toEqual(['padding:10px;', 'font-size:16px;', 'background:blue;', 'font-weight:bold;']);
  });

  it('does not apply compound variant when condition does not match', () => {
    expect(
      stylesOf(
        button({
          size: 'small',
          color: 'primary',
        }),
      ),
    ).toEqual(['padding:10px;', 'font-size:12px;', 'background:blue;']);
  });

  it('applies only the matching compound variant', () => {
    expect(
      stylesOf(
        button({
          size: 'small',
          color: 'secondary',
        }),
      ),
    ).toContain('font-style:italic;');

    expect(
      stylesOf(
        button({
          size: 'small',
          color: 'secondary',
        }),
      ),
    ).not.toContain('font-weight:bold;');
  });

  it('matches compound variants against default values', () => {
    expect(
      stylesOf(
        button({
          color: 'primary',
        }),
      ),
    ).toContain('font-weight:bold;');
  });

  describe('array conditions', () => {
    const box = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
          medium: {
            fontSize: '14px',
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
          3: {
            zIndex: 3,
          },
        },
      },
      compoundVariants: [
        {
          variants: {
            size: ['small', 'medium'],
            outlined: true,
          },
          style: {
            fontWeight: 'bold',
          },
        },
        {
          variants: {
            outlined: [true, false],
            level: [1, 2],
          },
          style: {
            fontStyle: 'italic',
          },
        },
        {
          variants: {
            size: [],
          },
          style: {
            color: 'red',
          },
        },
        {
          variants: {},
          style: {
            margin: 0,
          },
        },
      ],
    });

    it('matches when the variant has any value in the array', () => {
      expect(
        stylesOf(
          box({
            size: 'small',
            outlined: true,
          }),
        ),
      ).toContain('font-weight:bold;');

      expect(
        stylesOf(
          box({
            size: 'medium',
            outlined: true,
          }),
        ),
      ).toContain('font-weight:bold;');
    });

    it('does not match a value outside the array or a failing sibling condition', () => {
      expect(
        stylesOf(
          box({
            size: 'large',
            outlined: true,
          }),
        ),
      ).not.toContain('font-weight:bold;');

      expect(
        stylesOf(
          box({
            size: 'small',
            outlined: false,
          }),
        ),
      ).not.toContain('font-weight:bold;');

      expect(
        stylesOf(
          box({
            outlined: true,
          }),
        ),
      ).not.toContain('font-weight:bold;');
    });

    it('matches boolean and number values in arrays', () => {
      expect(
        stylesOf(
          box({
            outlined: false,
            level: 2,
          }),
        ),
      ).toContain('font-style:italic;');

      expect(
        stylesOf(
          box({
            outlined: true,
            level: 3,
          }),
        ),
      ).not.toContain('font-style:italic;');
    });

    it('never matches an empty array and always matches an empty condition', () => {
      expect(
        stylesOf(
          box({
            size: 'small',
          }),
        ),
      ).not.toContain('color:red;');

      expect(stylesOf(box())).toEqual(['margin:0;']);
    });
  });

  it('ignores an undefined condition value', () => {
    const box = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
        },
        tone: {
          danger: {
            color: 'red',
          },
        },
      },
      compoundVariants: [
        {
          variants: {
            size: 'small',
            tone: undefined,
          },
          style: {
            fontWeight: 'bold',
          },
        },
      ],
    });

    expect(
      stylesOf(
        box({
          size: 'small',
        }),
      ),
    ).toContain('font-weight:bold;');

    expect(stylesOf(box())).not.toContain('font-weight:bold;');
  });
});

describe('ev - variants method', () => {
  it('returns available variant keys', () => {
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

    expect(button.variants()).toEqual(['size', 'color']);
  });

  it('returns empty array when no variants', () => {
    const button = ev({
      base: {
        padding: '10px',
      },
    });

    expect(button.variants()).toEqual([]);
  });

  it('returns a copy that is safe to change', () => {
    const button = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
        },
        color: {
          primary: {
            background: 'blue',
          },
        },
      },
    });

    button.variants().reverse();

    expect(button.variants()).toEqual(['size', 'color']);

    expect(
      stylesOf(
        button({
          size: 'small',
          color: 'primary',
        }),
      ),
    ).toEqual(['font-size:12px;', 'background:blue;']);
  });
});

describe('ev - variantMap method', () => {
  it('returns the declared values of each variant', () => {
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
        },
      },
    });

    expect(button.variantMap()).toEqual({
      size: ['small', 'large'],
      color: ['primary'],
    });
  });

  it('lists boolean and number values as strings', () => {
    const button = ev({
      variants: {
        disabled: {
          true: {
            opacity: 0.5,
          },
          false: {
            opacity: 1,
          },
        },
        loading: {
          true: {
            cursor: 'wait',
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

    expect(button.variantMap()).toEqual({
      disabled: ['true', 'false'],
      loading: ['true'],
      level: ['1', '2'],
    });
  });

  it('returns an empty object when no variants', () => {
    const button = ev({
      base: {
        padding: '10px',
      },
    });

    expect(button.variantMap()).toEqual({});
  });

  it('merges the values of an extended config, parent values first', () => {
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

    const iconButton = ev({
      extend: button,
      variants: {
        size: {
          huge: {
            fontSize: '20px',
          },
          small: {
            padding: '4px',
          },
        },
        round: {
          true: {
            borderRadius: '50%',
          },
        },
      },
    });

    expect(iconButton.variantMap()).toEqual({
      size: ['small', 'large', 'huge'],
      round: ['true'],
    });

    expect(button.variantMap()).toEqual({
      size: ['small', 'large'],
    });
  });

  it('returns the values of a config with slots', () => {
    const card = ev({
      slots: {
        root: {
          padding: 16,
        },
        title: {
          fontWeight: 'bold',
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
            title: {
              fontSize: 20,
            },
          },
        },
      },
    });

    expect(card.variantMap()).toEqual({
      size: ['small', 'large'],
    });
  });

  it('returns a copy that is safe to change', () => {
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

    button.variantMap().size.reverse();

    expect(button.variantMap()).toEqual({
      size: ['small', 'large'],
    });
  });
});

describe('ev - defaultVariants method', () => {
  it('returns the default variant values', () => {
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
      },
      defaultVariants: {
        size: 'small',
        disabled: false,
      },
    });

    expect(button.defaultVariants()).toEqual({
      size: 'small',
      disabled: false,
    });
  });

  it('returns an empty object when no default variants', () => {
    const button = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
        },
      },
    });

    expect(button.defaultVariants()).toEqual({});
  });

  it('merges the defaults of an extended config, child values winning', () => {
    const card = ev({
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
        tone: {
          neutral: {
            root: {
              color: 'gray',
            },
          },
        },
      },
      defaultVariants: {
        size: 'small',
        tone: 'neutral',
      },
    });

    const bigCard = ev({
      extend: card,
      defaultVariants: {
        size: 'large',
      },
    });

    expect(bigCard.defaultVariants()).toEqual({
      size: 'large',
      tone: 'neutral',
    });

    expect(card.defaultVariants()).toEqual({
      size: 'small',
      tone: 'neutral',
    });
  });

  it('returns a copy that is safe to change', () => {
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
      defaultVariants: {
        size: 'small',
      },
    });

    button.defaultVariants().size = 'large';

    expect(button.defaultVariants()).toEqual({
      size: 'small',
    });

    expect(stylesOf(button())).toEqual(['font-size:12px;']);
  });
});

describe('ev - splitVariantProps method', () => {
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
    },
  });

  it('separates variant props from the rest without changing the input', () => {
    const props = {
      size: 'large',
      disabled: false,
      id: 'save',
      onClick: undefined,
    } as const;

    expect(button.splitVariantProps(props)).toEqual([
      {
        size: 'large',
        disabled: false,
      },
      {
        id: 'save',
        onClick: undefined,
      },
    ]);

    expect(Object.keys(props)).toEqual(['size', 'disabled', 'id', 'onClick']);
  });

  it('puts every prop in the rest when there are no variants', () => {
    const plain = ev({
      base: {
        padding: '10px',
      },
    });

    expect(
      plain.splitVariantProps({
        id: 'save',
      }),
    ).toEqual([
      {},
      {
        id: 'save',
      },
    ]);
  });

  it('includes inherited axes and works on a slot function', () => {
    const iconButton = ev({
      extend: button,
      variants: {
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

    expect(
      iconButton.splitVariantProps({
        size: 'small',
        round: true,
        title: 'Close',
      }),
    ).toEqual([
      {
        size: 'small',
        round: true,
      },
      {
        title: 'Close',
      },
    ]);

    expect(
      card.splitVariantProps({
        size: 'large',
        id: 'card',
      }),
    ).toEqual([
      {
        size: 'large',
      },
      {
        id: 'card',
      },
    ]);
  });
});

describe('ev - Edge Cases', () => {
  it('returns an empty array for an empty config', () => {
    const style = ev({});

    expect(style()).toEqual([]);
  });

  it('ignores non-existent variant values', () => {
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

    expect(
      button({
        // @ts-expect-error - Invalid value for testing
        size: 'nonexistent',
      }),
    ).toEqual([]);
  });

  it('ignores values that only exist on Object.prototype', () => {
    const button = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
        },
      },
    });

    expect(
      button({
        // @ts-expect-error - Invalid value for testing
        size: 'constructor',
      }),
    ).toEqual([]);

    expect(
      button({
        // @ts-expect-error - Invalid value for testing
        size: 'toString',
      }),
    ).toEqual([]);
  });

  it('supports an axis named like an Object.prototype member', () => {
    const box = ev({
      variants: {
        constructor: {
          plain: {
            color: 'red',
          },
          fancy: {
            color: 'blue',
          },
        },
        size: {
          large: {
            fontSize: '16px',
          },
        },
      },
      compoundVariants: [
        {
          variants: {
            constructor: 'fancy',
            size: 'large',
          },
          style: {
            margin: 0,
          },
        },
      ],
      defaultVariants: {
        constructor: 'plain',
      },
    });

    expect(stylesOf(box())).toEqual(['color:red;']);

    expect(
      stylesOf(
        box({
          constructor: 'fancy',
          size: 'large',
        }),
      ),
    ).toEqual(['color:blue;', 'font-size:16px;', 'margin:0;']);
  });

  it('ignores undefined variant values without defaults', () => {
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

    expect(
      button({
        size: undefined,
      }),
    ).toEqual([]);
  });

  it('supports boolean variant values', () => {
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
      },
    });

    expect(
      stylesOf(
        button({
          outlined: true,
        }),
      ),
    ).toEqual(['border:1px solid;']);

    expect(
      stylesOf(
        button({
          outlined: false,
        }),
      ),
    ).toEqual(['border:none;']);
  });

  it('applies nothing for the boolean value an axis does not declare', () => {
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
    });

    expect(
      stylesOf(
        button({
          disabled: true,
        }),
      ),
    ).toEqual(['opacity:0.5;']);

    expect(
      stylesOf(
        button({
          disabled: false,
        }),
      ),
    ).toEqual(['cursor:pointer;']);

    expect(button()).toEqual([]);
  });

  it('supports number variant values', () => {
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

    expect(
      stylesOf(
        box({
          level: 2,
        }),
      ),
    ).toEqual(['z-index:2;']);
  });
});

describe('ev - classNameMap', () => {
  it('does not inject styles until classNameMap() is called', () => {
    const before = Object.keys(cache.inserted).length;

    const box = ev({
      base: {
        padding: '99px',
      },
      variants: {
        tone: {
          loud: {
            fontWeight: 900,
          },
        },
      },
    });

    expect(Object.keys(cache.inserted)).toHaveLength(before);

    expect(classNameMap(box)).toBeDefined();

    expect(Object.keys(cache.inserted)).toHaveLength(before + 2);
  });

  it('generates injected class names for base and variants', () => {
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
      },
    });

    expect(classNameMap(button).base).toMatch(/^css-/);
    expect(cache.registered[classNameMap(button).base]).toBe('padding:10px;');
    expect(cache.registered[classNameMap(button).variants.size.small]).toBe('font-size:12px;');
    expect(cache.registered[classNameMap(button).variants.size.large]).toBe('font-size:16px;');
  });

  it('keys boolean and number variants by their string form', () => {
    const box = ev({
      variants: {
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
        },
      },
    });

    expect(cache.registered[classNameMap(box).variants.outlined.true]).toBe('border:1px solid;');
    expect(cache.registered[classNameMap(box).variants.outlined.false]).toBe('border:none;');
    expect(cache.registered[classNameMap(box).variants.level[1]]).toBe('z-index:1;');
  });

  it('returns an empty base class name when base is not provided', () => {
    const box = ev({
      variants: {
        size: {
          small: {
            fontSize: '12px',
          },
        },
      },
    });

    expect(classNameMap(box).base).toBe('');
  });

  it('injects base first, then variants in the order the axes were declared', () => {
    const box = ev({
      base: {
        color: 'rgb(1, 1, 1)',
      },
      variants: {
        tone: {
          loud: {
            color: 'rgb(2, 2, 2)',
          },
        },
        size: {
          large: {
            color: 'rgb(3, 3, 3)',
          },
        },
      },
    });

    const names = classNameMap(box);
    const inserted = Object.keys(cache.inserted);
    const indexOf = (name: string) => inserted.indexOf(name.replace('css-', ''));

    expect(indexOf(names.base)).toBeLessThan(indexOf(names.variants.tone.loud));
    expect(indexOf(names.variants.tone.loud)).toBeLessThan(indexOf(names.variants.size.large));
  });

  it('gives entries with identical styles one class, injected at its first position', () => {
    const box = ev({
      base: {
        color: 'rgb(4, 4, 4)',
      },
      variants: {
        first: {
          on: {
            color: 'rgb(5, 5, 5)',
          },
        },
        second: {
          on: {
            color: 'rgb(4, 4, 4)',
          },
        },
      },
    });

    const names = classNameMap(box);
    const inserted = Object.keys(cache.inserted);
    const indexOf = (name: string) => inserted.indexOf(name.replace('css-', ''));

    expect(names.variants.second.on).toBe(names.base);
    expect(indexOf(names.base)).toBeLessThan(indexOf(names.variants.first.on));
  });

  it('leaves compound variants out of the map', () => {
    const box = ev({
      base: {
        padding: '1px',
      },
      variants: {
        size: {
          large: {
            fontSize: '16px',
          },
        },
        tone: {
          danger: {
            color: 'red',
          },
        },
      },
      compoundVariants: [
        {
          variants: {
            size: 'large',
            tone: 'danger',
          },
          style: {
            fontWeight: 'bold',
          },
        },
      ],
    });

    const { base, variants } = classNameMap(box);

    expect(
      [base, variants.size.large, variants.tone.danger].map((name) => cache.registered[name]),
    ).toEqual(['padding:1px;', 'font-size:16px;', 'color:red;']);
  });

  it('returns the same object on repeated calls', () => {
    const box = ev({
      base: {
        margin: 0,
      },
    });

    expect(classNameMap(box)).toBe(classNameMap(box));
  });
});

describe('createClassName', () => {
  it('injects through the css function it is given', () => {
    const emotion = createEmotion({
      key: 'custom',
    });

    const custom = createClassName(emotion.css);

    const box = ev({
      base: {
        padding: '77px',
      },
    });

    const name = custom.className(box);

    expect(name).toMatch(/^custom-/);
    expect(emotion.cache.registered[name]).toBe('padding:77px;');
    expect(custom.classNameMap(box).base).toBe(name);
    expect(cache.registered[name.replace('custom-', 'css-')]).toBeUndefined();
  });

  it('rejects a function that ev() did not return', () => {
    expect(() => classNameMap((() => []) as never)).toThrow('returned by `ev()`');
  });
});

describe('ev - className', () => {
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
      color: {
        primary: {
          background: 'blue',
        },
      },
    },
    compoundVariants: [
      {
        variants: {
          size: 'large',
          color: 'primary',
        },
        style: {
          fontWeight: 'bold',
        },
      },
    ],
    defaultVariants: {
      size: 'small',
    },
  });

  it('returns one class name covering base, variants and compound variants', () => {
    const name = className(button, {
      size: 'large',
      color: 'primary',
    });

    expect(name).toMatch(/^css-/);
    expect(cache.registered[name]).toContain('padding:10px;');
    expect(cache.registered[name]).toContain('font-size:16px;');
    expect(cache.registered[name]).toContain('background:blue;');
    expect(cache.registered[name]).toContain('font-weight:bold;');
  });

  it('applies default variants', () => {
    const name = className(button);

    expect(cache.registered[name]).toContain('font-size:12px;');
    expect(cache.registered[name]).not.toContain('font-weight:bold;');
  });

  it('returns an empty class name when no style applies', () => {
    const text = ev({
      variants: {
        tone: {
          danger: {
            color: 'red',
          },
        },
      },
    });

    expect(className(ev({}))).toBe('');
    expect(className(text)).toBe('');

    expect(
      className(text, {
        tone: 'danger',
      }),
    ).toMatch(/^css-/);
  });
});

describe('ev - Slots', () => {
  const card = ev({
    slots: {
      root: {
        padding: '8px',
      },
      title: {
        fontWeight: 'bold',
      },
      footer: {
        display: 'flex',
      },
    },
    variants: {
      size: {
        small: {
          root: {
            padding: '4px',
          },
          title: {
            fontSize: '12px',
          },
        },
        large: {
          root: {
            padding: '16px',
          },
          title: {
            fontSize: '20px',
          },
        },
      },
      tone: {
        neutral: {},
        danger: {
          title: {
            color: 'red',
          },
        },
      },
    },
    compoundVariants: [
      {
        variants: {
          size: 'large',
          tone: 'danger',
        },
        style: {
          title: {
            textTransform: 'uppercase',
          },
        },
      },
    ],
    compoundSlots: [
      {
        slots: ['root', 'title'],
        style: {
          margin: '0',
        },
      },
      {
        slots: ['root', 'footer'],
        variants: {
          size: 'large',
        },
        style: {
          gap: '8px',
        },
      },
    ],
    defaultVariants: {
      size: 'small',
    },
  });

  it('returns a style function per slot', () => {
    const { root, title, footer } = card();

    expect(stylesOf(root())).toEqual(['padding:8px;', 'padding:4px;', 'margin:0;']);
    expect(stylesOf(title())).toEqual(['font-weight:bold;', 'font-size:12px;', 'margin:0;']);
    expect(stylesOf(footer())).toEqual(['display:flex;']);
  });

  it('orders slot base, variants, compoundVariants, then compoundSlots', () => {
    const { root, title } = card({
      size: 'large',
      tone: 'danger',
    });

    expect(stylesOf(title())).toEqual([
      'font-weight:bold;',
      'font-size:20px;',
      'color:red;',
      'text-transform:uppercase;',
      'margin:0;',
    ]);

    expect(stylesOf(root())).toEqual(['padding:8px;', 'padding:16px;', 'margin:0;', 'gap:8px;']);
  });

  it('resolves slot props over call props over defaults', () => {
    const { title } = card({
      size: 'large',
    });

    expect(stylesOf(title())).toContain('font-size:20px;');

    expect(
      stylesOf(
        title({
          size: 'small',
        }),
      ),
    ).toContain('font-size:12px;');

    expect(
      stylesOf(
        title({
          size: undefined,
        }),
      ),
    ).toContain('font-size:20px;');
  });

  it('re-evaluates compounds with slot props', () => {
    const { title, footer } = card({
      tone: 'danger',
    });

    expect(stylesOf(title())).not.toContain('text-transform:uppercase;');

    expect(
      stylesOf(
        title({
          size: 'large',
        }),
      ),
    ).toContain('text-transform:uppercase;');

    expect(
      stylesOf(
        footer({
          size: 'large',
        }),
      ),
    ).toEqual(['display:flex;', 'gap:8px;']);
  });

  it('matches an array condition in compoundSlots', () => {
    const box = ev({
      slots: {
        root: {
          padding: '8px',
        },
        label: {
          color: 'gray',
        },
      },
      variants: {
        size: {
          small: {},
          medium: {},
          large: {},
        },
      },
      compoundSlots: [
        {
          slots: ['root', 'label'],
          variants: {
            size: ['small', 'large'],
          },
          style: {
            margin: '0',
          },
        },
      ],
    });

    expect(
      stylesOf(
        box({
          size: 'small',
        }).root(),
      ),
    ).toEqual(['padding:8px;', 'margin:0;']);

    expect(
      stylesOf(
        box({
          size: 'large',
        }).label(),
      ),
    ).toEqual(['color:gray;', 'margin:0;']);

    expect(
      stylesOf(
        box({
          size: 'medium',
        }).root(),
      ),
    ).toEqual(['padding:8px;']);
  });

  it('accepts a slot named like an Object.prototype member', () => {
    const box = ev({
      slots: {
        constructor: {
          color: 'red',
        },
      },
    });

    expect(stylesOf(box().constructor())).toEqual(['color:red;']);
  });

  it('keeps a slots record that is empty at runtime as a slot function', () => {
    const slots: Record<string, CSSObject> = {};

    expect(
      ev({
        slots,
      })(),
    ).toEqual({});
  });

  it('exposes variants() and a className per slot, but rejects classNameMap()', () => {
    const slotNames = className(card, {
      size: 'large',
    });

    expect(card.variants()).toEqual(['size', 'tone']);
    expect(Object.keys(slotNames)).toEqual(['root', 'title', 'footer']);
    expect(cache.registered[slotNames.root]).toContain('padding:16px;');
    expect(cache.registered[slotNames.footer]).toContain('gap:8px;');
    expect(cache.registered[slotNames.footer]).not.toContain('padding');
    expect(() => classNameMap(card as never)).toThrow('without `slots`');
  });
});

describe('ev - extend', () => {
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
    compoundVariants: [
      {
        variants: {
          size: 'large',
          tone: 'danger',
        },
        style: {
          fontWeight: 'bold',
        },
      },
    ],
    defaultVariants: {
      size: 'small',
      tone: 'neutral',
    },
  });

  const iconButton = ev({
    extend: button,
    base: {
      display: 'inline-flex',
    },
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
          size: 'large',
          round: true,
        },
        style: {
          height: '48px',
        },
      },
    ],
    defaultVariants: {
      size: 'large',
    },
  });

  it('layers parent styles before the child styles, with child defaults winning', () => {
    expect(stylesOf(iconButton())).toEqual([
      'padding:8px;',
      'display:inline-flex;',
      'font-size:16px;',
      'width:48px;',
      'color:gray;',
    ]);
  });

  it('keeps inherited values and adds new values and axes after the inherited ones', () => {
    expect(iconButton.variants()).toEqual(['size', 'tone', 'round']);

    expect(
      stylesOf(
        iconButton({
          size: 'small',
        }),
      ),
    ).toEqual(['padding:8px;', 'display:inline-flex;', 'font-size:12px;', 'color:gray;']);

    expect(
      stylesOf(
        iconButton({
          size: 'huge',
          round: true,
        }),
      ),
    ).toEqual([
      'padding:8px;',
      'display:inline-flex;',
      'font-size:24px;',
      'color:gray;',
      'border-radius:50%;',
    ]);
  });

  it('applies parent compounds after the child variant styles, then child compounds', () => {
    expect(
      stylesOf(
        iconButton({
          tone: 'danger',
          round: true,
        }),
      ),
    ).toEqual([
      'padding:8px;',
      'display:inline-flex;',
      'font-size:16px;',
      'width:48px;',
      'color:red;',
      'border-radius:50%;',
      'font-weight:bold;',
      'height:48px;',
    ]);
  });

  it('does not change the parent', () => {
    expect(button.variants()).toEqual(['size', 'tone']);
    expect(stylesOf(button())).toEqual(['padding:8px;', 'font-size:12px;', 'color:gray;']);
  });

  it('extends an extended function', () => {
    const fab = ev({
      extend: iconButton,
      base: {
        position: 'fixed',
      },
      defaultVariants: {
        round: true,
      },
    });

    expect(stylesOf(fab())).toEqual([
      'padding:8px;',
      'display:inline-flex;',
      'position:fixed;',
      'font-size:16px;',
      'width:48px;',
      'color:gray;',
      'border-radius:50%;',
      'height:48px;',
    ]);
  });

  it('merges layers in className() and classNameMap', () => {
    expect(cache.registered[className(iconButton)]).toContain('padding:8px;');
    expect(cache.registered[className(iconButton)]).toContain('width:48px;');
    expect(cache.registered[classNameMap(iconButton).base]).toContain('padding:8px;');
    expect(cache.registered[classNameMap(iconButton).base]).toContain('display:inline-flex;');

    expect(cache.registered[classNameMap(iconButton).variants.size.large]).toContain(
      'font-size:16px;',
    );

    expect(cache.registered[classNameMap(iconButton).variants.size.large]).toContain('width:48px;');

    expect(classNameMap(iconButton).variants.size.small).toBe(
      classNameMap(button).variants.size.small,
    );

    expect(Object.keys(classNameMap(iconButton).variants.size)).toEqual(['small', 'large', 'huge']);
  });

  describe('slots', () => {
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

    it('adds slots and layers styles onto inherited ones', () => {
      const mediaCard = ev({
        extend: card,
        slots: {
          root: {
            margin: '0',
          },
          footer: {
            display: 'flex',
          },
        },
        variants: {
          size: {
            large: {
              footer: {
                gap: '8px',
              },
            },
          },
        },
      });

      const { root, title, footer } = mediaCard({
        size: 'large',
      });

      expect(Object.keys(mediaCard())).toEqual(['root', 'title', 'footer']);
      expect(stylesOf(root())).toEqual(['padding:8px;', 'margin:0;', 'padding:16px;']);
      expect(stylesOf(title())).toEqual(['font-weight:bold;']);
      expect(stylesOf(footer())).toEqual(['display:flex;', 'gap:8px;']);
    });

    it('inherits the slots when the child declares none', () => {
      const toneCard = ev({
        extend: card,
        variants: {
          tone: {
            danger: {
              title: {
                color: 'red',
              },
            },
          },
        },
      });

      const { title } = toneCard({
        tone: 'danger',
      });

      expect(Object.keys(toneCard())).toEqual(['root', 'title']);
      expect(stylesOf(title())).toEqual(['font-weight:bold;', 'color:red;']);
    });

    it('inherits compounds and lets child compoundSlots target inherited slots', () => {
      const panel = ev({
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
              title: {
                color: 'red',
              },
            },
          },
        ],
        compoundSlots: [
          {
            slots: ['root', 'title'],
            variants: {
              size: 'large',
            },
            style: {
              margin: '0',
            },
          },
        ],
      });

      const dialog = ev({
        extend: panel,
        slots: {
          footer: {
            display: 'flex',
          },
        },
        compoundSlots: [
          {
            slots: ['title', 'footer'],
            variants: {
              size: 'large',
            },
            style: {
              gap: '8px',
            },
          },
        ],
      });

      const { root, title, footer } = dialog({
        size: 'large',
      });

      expect(stylesOf(root())).toEqual(['padding:8px;', 'margin:0;']);

      expect(stylesOf(title())).toEqual([
        'font-weight:bold;',
        'font-size:20px;',
        'color:red;',
        'margin:0;',
        'gap:8px;',
      ]);

      expect(stylesOf(footer())).toEqual(['display:flex;', 'gap:8px;']);
      expect(stylesOf(dialog().title())).toEqual(['font-weight:bold;']);
    });
  });

  it('throws when extend is not an ev() result', () => {
    expect(() =>
      ev({
        extend: (() => []) as unknown as typeof button,
      }),
    ).toThrow(/extend/);
  });

  it('throws when a config with slots extends one without', () => {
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
    ).toThrow(/slots/);
  });
});

describe('createEv - responsive variants', () => {
  const { ev: responsive } = createEv({
    breakpoints: {
      md: '@media (min-width: 768px)',
      lg: '@media (min-width: 1024px)',
    },
  });

  const button = responsive({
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
    compoundVariants: [
      {
        variants: {
          size: 'large',
          tone: 'danger',
        },
        style: {
          fontWeight: 'bold',
        },
      },
      {
        variants: {
          tone: 'danger',
        },
        style: {
          textDecoration: 'underline',
        },
      },
    ],
    defaultVariants: {
      size: 'small',
      tone: 'neutral',
    },
  });

  it('applies the initial value, then each breakpoint in declared order', () => {
    expect(
      stylesOf(
        button({
          size: {
            lg: 'small',
            initial: 'large',
            md: 'small',
          },
        }),
      ),
    ).toEqual([
      'padding:8px;',
      'font-size:16px;',
      '@media (min-width: 768px){font-size:12px;;;}',
      '@media (min-width: 1024px){font-size:12px;;;}',
      'color:gray;',
    ]);
  });

  it('falls back to the default when initial is omitted', () => {
    expect(
      stylesOf(
        button({
          size: {
            md: 'large',
          },
        }),
      ),
    ).toEqual([
      'padding:8px;',
      'font-size:12px;',
      '@media (min-width: 768px){font-size:16px;;;}',
      'color:gray;',
    ]);
  });

  it('serializes a breakpoint style once', () => {
    const first = button({
      size: {
        md: 'large',
      },
    });

    const second = button({
      size: {
        md: 'large',
      },
    });

    expect(first[2]).toBe(second[2]);
  });

  it('ignores breakpoints that were not declared', () => {
    expect(
      stylesOf(
        button({
          size: {
            initial: 'large',
            xl: 'small',
          } as never,
        }),
      ),
    ).toEqual(['padding:8px;', 'font-size:16px;', 'color:gray;']);
  });

  it('skips a breakpoint value the axis does not declare', () => {
    expect(
      stylesOf(
        button({
          size: {
            md: 'huge',
          } as never,
        }),
      ),
    ).toEqual(['padding:8px;', 'font-size:12px;', 'color:gray;']);
  });

  it('skips a breakpoint whose query is undefined', () => {
    const { ev: partial } = createEv({
      breakpoints: {
        md: undefined as never,
        lg: '@media (min-width: 1024px)',
      },
    });

    const box = partial({
      variants: {
        size: {
          large: {
            fontSize: '16px',
          },
        },
      },
    });

    expect(
      stylesOf(
        box({
          size: {
            md: 'large',
            lg: 'large',
          },
        }),
      ),
    ).toEqual(['@media (min-width: 1024px){font-size:16px;;;}']);
  });

  it('keeps a false or 0 initial over the default and matches boolean and number breakpoint values', () => {
    const toggle = responsive({
      variants: {
        active: {
          true: {
            color: 'red',
          },
          false: {
            color: 'gray',
          },
        },
        level: {
          0: {
            zIndex: 0,
          },
          1: {
            zIndex: 1,
          },
        },
      },
      defaultVariants: {
        active: true,
        level: 1,
      },
    });

    expect(
      stylesOf(
        toggle({
          active: {
            initial: false,
            md: true,
          },
          level: {
            initial: 0,
            lg: 1,
          },
        }),
      ),
    ).toEqual([
      'color:gray;',
      '@media (min-width: 768px){color:red;;;}',
      'z-index:0;',
      '@media (min-width: 1024px){z-index:1;;;}',
    ]);
  });

  it('does not match compounds on an axis given a responsive value', () => {
    const styles = stylesOf(
      button({
        size: {
          initial: 'large',
        },
        tone: 'danger',
      }),
    );

    expect(styles).toContain('font-size:16px;');
    expect(styles).toContain('text-decoration:underline;');
    expect(styles).not.toContain('font-weight:bold;');
  });

  it('includes the media rules in className()', () => {
    const name = className(button, {
      size: {
        md: 'large',
      },
    });

    const rules = Array.from(document.querySelectorAll('style')).map((style) => style.textContent);

    expect(rules).toContain(`@media (min-width: 768px){.${name}{font-size:16px;}}`);
  });

  it('lets a breakpoint style win over later plain styles for the same property', () => {
    const name = className(button, {
      size: {
        md: 'large',
      },
      tone: 'danger',
    });

    const rules = Array.from(document.querySelectorAll('style')).map((style) => style.textContent);
    const plain = rules.findIndex((rule) => rule?.startsWith(`.${name}{`));

    const media = rules.findIndex((rule) =>
      rule?.startsWith(`@media (min-width: 768px){.${name}{`),
    );

    expect(plain).toBeGreaterThan(-1);
    expect(media).toBeGreaterThan(plain);
  });

  it('puts every layer of an extended value inside the breakpoint', () => {
    const base = ev({
      variants: {
        size: {
          small: {},
          large: {
            fontSize: '16px',
          },
        },
      },
    });

    const iconButton = responsive({
      extend: base,
      variants: {
        size: {
          large: {
            width: '48px',
          },
        },
      },
    });

    expect(
      stylesOf(
        iconButton({
          size: {
            md: 'large',
          },
        }),
      ),
    ).toEqual(['@media (min-width: 768px){font-size:16px;;;width:48px;;;}']);
  });

  it('lets a slot prop replace the whole responsive value', () => {
    const card = responsive({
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
            root: {
              padding: '16px',
            },
            title: {
              fontSize: '20px',
            },
          },
        },
      },
    });

    const { root, title } = card({
      size: {
        initial: 'small',
        md: 'large',
      },
    });

    expect(stylesOf(root())).toEqual([
      'padding:8px;',
      '@media (min-width: 768px){padding:16px;;;}',
    ]);

    expect(stylesOf(title())).toEqual([
      'font-weight:bold;',
      'font-size:12px;',
      '@media (min-width: 768px){font-size:20px;;;}',
    ]);

    expect(
      stylesOf(
        title({
          size: 'large',
        }),
      ),
    ).toEqual(['font-weight:bold;', 'font-size:20px;']);
  });

  it('keeps two axes apart when they share a value name at one breakpoint', () => {
    const stack = responsive({
      variants: {
        size: {
          large: {
            fontSize: '16px',
          },
        },
        gap: {
          large: {
            gap: '16px',
          },
        },
      },
    });

    expect(
      stylesOf(
        stack({
          size: {
            md: 'large',
          },
          gap: {
            md: 'large',
          },
        }),
      ),
    ).toEqual([
      '@media (min-width: 768px){font-size:16px;;;}',
      '@media (min-width: 768px){gap:16px;;;}',
    ]);
  });
});
