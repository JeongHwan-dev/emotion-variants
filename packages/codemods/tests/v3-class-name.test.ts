import path from 'node:path';
import jscodeshift from 'jscodeshift';
import { describe, expect, it } from 'vite-plus/test';
import transform from '../src/transforms/v3-class-name';

interface Case {
  name: string;
  path?: string;
  helpers?: string;
  input: string;
  output?: string;
  reports?: number;
}

const run = ({ path: file = 'src/Button.tsx', helpers = '@/class-name', input }: Case) => {
  const reports: string[] = [];

  const output = transform(
    {
      path: file,
      source: input,
    },
    {
      jscodeshift,
      j: jscodeshift,
      stats: () => {},
      report: (message) => reports.push(message),
    },
    {
      helpers,
    },
  );

  return {
    output,
    reports,
  };
};

const cases: Case[] = [
  {
    name: 'rewrites className() on an ev() result declared in the file',
    input: `import { ev } from 'emotion-variants';

const button = ev({});
const a = button.className({ size: 'large' });
const b = button.className();
`,
    output: `import { ev } from 'emotion-variants';

import { className } from '@/class-name';

const button = ev({});
const a = className(button, { size: 'large' });
const b = className(button);
`,
  },
  {
    name: 'rewrites classNames and imports both helpers once',
    input: `import { ev } from 'emotion-variants';

const button = ev({});
const small = button.classNames.variants.size.small;
const large = button.className({ size: 'large' });
`,
    output: `import { ev } from 'emotion-variants';

import { className, classNameMap } from '@/class-name';

const button = ev({});
const small = classNameMap(button).variants.size.small;
const large = className(button, { size: 'large' });
`,
  },
  {
    name: 'keeps the slot access after a slots call',
    input: `import { card } from './card.styles';

const title = card.className({ size: 'large' }).title;
`,
    output: `import { card } from './card.styles';

import { className } from '@/class-name';

const title = className(card, { size: 'large' }).title;
`,
  },
  {
    name: 'rewrites an imported receiver inside a JSX className attribute without an alias',
    input: `import { button } from './button.styles';

export const Button = () => <button className={button.className({ size: 'small' })} />;
`,
    output: `import { button } from './button.styles';

import { className } from '@/class-name';

export const Button = () => <button className={className(button, { size: 'small' })} />;
`,
  },
  {
    name: 'rewrites a member chain that starts at a namespace import',
    input: `import * as styles from './styles';

const a = styles.button.className();
const b = styles.button.classNames.base;
`,
    output: `import * as styles from './styles';

import { className, classNameMap } from '@/class-name';

const a = className(styles.button);
const b = classNameMap(styles.button).base;
`,
  },
  {
    name: 'treats ev imported from a local module as ev',
    input: `import { ev } from '@/styles/ev';

const button = ev({});
const a = button.classNames.base;
`,
    output: `import { ev } from '@/styles/ev';

import { classNameMap } from '@/class-name';

const button = ev({});
const a = classNameMap(button).base;
`,
  },
  {
    name: 'follows ev destructured from createEv(), also when renamed',
    input: `import { createEv } from 'emotion-variants';

const { ev } = createEv({});
const { ev: rv } = createEv({});
const a = ev({});
const b = rv({});
a.className();
b.className();
`,
    output: `import { createEv } from 'emotion-variants';

import { className } from '@/class-name';

const { ev } = createEv({});
const { ev: rv } = createEv({});
const a = ev({});
const b = rv({});
className(a);
className(b);
`,
  },
  {
    name: 'follows an aliased ev import through a type assertion',
    input: `import { ev as recipe } from 'emotion-variants';

const button = recipe({}) as Recipe;
button.className();
`,
    output: `import { ev as recipe } from 'emotion-variants';

import { className } from '@/class-name';

const button = recipe({}) as Recipe;
className(button);
`,
  },
  {
    name: 'aliases the helper when a local variable is named className',
    input: `import { button } from './button.styles';

export const Button = () => {
  const className = button.className({ size: 'small' });
  return <button className={className} />;
};
`,
    output: `import { button } from './button.styles';

import { className as evClassName } from '@/class-name';

export const Button = () => {
  const className = evClassName(button, { size: 'small' });
  return <button className={className} />;
};
`,
  },
  {
    name: 'aliases the helper when a prop is named className',
    input: `import { button } from './button.styles';

export const Button = ({ className }: Props) => (
  <button className={[button.className(), className].join(' ')} />
);
`,
    output: `import { button } from './button.styles';

import { className as evClassName } from '@/class-name';

export const Button = ({ className }: Props) => (
  <button className={[evClassName(button), className].join(' ')} />
);
`,
  },
  {
    name: 'aliases only the helper whose name is taken',
    input: `import { button } from './button.styles';

const className = 'x';
const a = button.className();
const b = button.classNames.base;
`,
    output: `import { button } from './button.styles';

import { className as evClassName, classNameMap } from '@/class-name';

const className = 'x';
const a = evClassName(button);
const b = classNameMap(button).base;
`,
  },
  {
    name: 'moves to the next alias when the first one is taken too',
    input: `import { button } from './button.styles';

const className = 'x';
const evClassName = 'y';
const a = button.className();
`,
    output: `import { button } from './button.styles';

import { className as evClassName_ } from '@/class-name';

const className = 'x';
const evClassName = 'y';
const a = evClassName_(button);
`,
  },
  {
    name: 'does not alias for property names, object keys, or JSX attributes',
    input: `import { button } from './button.styles';

interface Props {
  className?: string;
}
const props = { className: 'x' };
el.className = props.className;
export const Button = () => <button className={button.className()} />;
`,
    output: `import { button } from './button.styles';

import { className } from '@/class-name';

interface Props {
  className?: string;
}
const props = { className: 'x' };
el.className = props.className;
export const Button = () => <button className={className(button)} />;
`,
  },
  {
    name: 'computes a relative import for a helpers path from a nested file',
    path: 'src/components/button/Button.tsx',
    helpers: './src/lib/class-name.ts',
    input: `import { button } from './button.styles';

button.className();
`,
    output: `import { button } from './button.styles';

import { className } from '../../lib/class-name';

className(button);
`,
  },
  {
    name: 'computes a relative import for a helpers path in the same directory',
    path: 'src/lib/Button.tsx',
    helpers: './src/lib/class-name.ts',
    input: `import { button } from './button.styles';

button.className();
`,
    output: `import { button } from './button.styles';

import { className } from './class-name';

className(button);
`,
  },
  {
    name: 'computes a relative import for a helpers path in a dot directory',
    path: 'src/Button.tsx',
    helpers: './src/.config/class-name.ts',
    input: `import { button } from './button.styles';

button.className();
`,
    output: `import { button } from './button.styles';

import { className } from './.config/class-name';

className(button);
`,
  },
  {
    name: 'leaves the helpers file itself alone',
    path: 'src/lib/class-name.ts',
    helpers: './src/lib/class-name.ts',
    input: `import { button } from './button.styles';

button.className();
`,
  },
  {
    name: 'reuses an existing helpers import',
    input: `import { button } from './button.styles';
import { className } from '@/class-name';

const a = className(button);
const b = button.className();
const c = button.classNames.base;
`,
    output: `import { button } from './button.styles';
import { className, classNameMap } from '@/class-name';

const a = className(button);
const b = className(button);
const c = classNameMap(button).base;
`,
  },
  {
    name: 'keeps directives and pragmas first and copies the quote style',
    input: `/** @jsxImportSource @emotion/react */
"use client";

import { button } from "./button.styles";

button.className();
`,
    output: `/** @jsxImportSource @emotion/react */
"use client";

import { button } from "./button.styles";

import { className } from "@/class-name";

className(button);
`,
  },
  {
    name: 'renames the EvClassNames type and its references',
    path: 'src/types.ts',
    input: `import type { EvClassNames } from 'emotion-variants';

export type Names = EvClassNames<Config>;
`,
    output: `import type { EvClassNameMap } from 'emotion-variants';

export type Names = EvClassNameMap<Config>;
`,
  },
  {
    name: 'renames only the imported name of an aliased EvClassNames',
    path: 'src/types.ts',
    input: `import { type EvClassNames as Names } from 'emotion-variants';

export type A = Names<Config>;
`,
    output: `import { type EvClassNameMap as Names } from 'emotion-variants';

export type A = Names<Config>;
`,
  },
  {
    name: 'keeps the local name when EvClassNameMap is already declared',
    path: 'src/types.ts',
    input: `import type { EvClassNames } from 'emotion-variants';

type EvClassNameMap = string;
export type A = EvClassNames<Config>;
`,
    output: `import type { EvClassNameMap as EvClassNames } from 'emotion-variants';

type EvClassNameMap = string;
export type A = EvClassNames<Config>;
`,
  },
  {
    name: 'parses angle-bracket assertions and generic arrows in a .ts file',
    path: 'src/button.ts',
    input: `import { button } from './button.styles';

const identity = <T>(value: T) => value;
const size = <Size>'small';
identity(button.className({ size }));
`,
    output: `import { button } from './button.styles';

import { className } from '@/class-name';

const identity = <T>(value: T) => value;
const size = <Size>'small';
identity(className(button, { size }));
`,
  },
  {
    name: 'reports className() on a parameter',
    input: `export const use = (recipe: Recipe) => recipe.className({ size: 'small' });
`,
    reports: 1,
  },
  {
    name: 'reports an ev() result stored in an object',
    input: `import { ev } from 'emotion-variants';

const styles = { button: ev({}) };
styles.button.className();
`,
    reports: 1,
  },
  {
    name: 'ignores classNames in a file unrelated to emotion-variants',
    input: `export const Select = (props: Props) => <div className={props.classNames.root} />;
`,
    reports: 0,
  },
  {
    name: 'reports classNames on a parameter in a file that imports emotion-variants',
    input: `import type { VariantProps } from 'emotion-variants';

export const use = (recipe: Recipe) => recipe.classNames.base;
`,
    reports: 1,
  },
  {
    name: 'reports optional chaining forms',
    input: `import { button } from './button.styles';

button?.className();
button.className?.();
`,
    reports: 2,
  },
  {
    name: 'ignores className assignments and the classnames function',
    input: `el.className = 'x';
const names = classNames('a', 'b');
`,
    reports: 0,
  },
  {
    name: 'rewrites the known call and reports the unknown one',
    input: `import { button } from './button.styles';

export const use = (recipe: Recipe) => [button.className(), recipe.className()];
`,
    output: `import { button } from './button.styles';

import { className } from '@/class-name';

export const use = (recipe: Recipe) => [className(button), recipe.className()];
`,
    reports: 1,
  },
  {
    name: 'rewrites a call nested in the arguments of another',
    input: `import { a, b } from './styles';

a.className(b.className(), b.classNames.base);
`,
    output: `import { a, b } from './styles';

import { className, classNameMap } from '@/class-name';

className(a, className(b), classNameMap(b).base);
`,
  },
  {
    name: 'treats the result of a member ev() call as an ev() result',
    input: `import { theme } from './theme';

const button = theme.ev({});

button.className();
`,
    output: `import { theme } from './theme';

import { className } from '@/class-name';

const button = theme.ev({});

className(button);
`,
  },
  {
    name: 'follows ev() through satisfies and a non-null assertion',
    input: `import { ev } from 'emotion-variants';

const a = ev({}) satisfies Recipe;
const b = ev({})!;

a.className();
b.classNames.base;
`,
    output: `import { ev } from 'emotion-variants';

import { className, classNameMap } from '@/class-name';

const a = ev({}) satisfies Recipe;
const b = ev({})!;

className(a);
classNameMap(b).base;
`,
  },
  {
    name: 'adds a value import next to a type-only helpers import',
    input: `import type { Helpers } from '@/class-name';
import { button } from './button.styles';

button.className();
`,
    output: `import type { Helpers } from '@/class-name';
import { button } from './button.styles';

import { className } from '@/class-name';

className(button);
`,
  },
  {
    name: 'computes a relative import for an absolute helpers path',
    path: 'src/components/button/Button.tsx',
    helpers: path.resolve('src/lib/class-name.ts'),
    input: `import { button } from './button.styles';

button.className();
`,
    output: `import { button } from './button.styles';

import { className } from '../../lib/class-name';

className(button);
`,
  },
];

describe('v3-class-name', () => {
  it.each(cases)('$name', (testCase) => {
    const { output, reports } = run(testCase);
    expect(output).toBe(testCase.output);
    expect(reports).toHaveLength(testCase.reports ?? 0);
  });

  it.each(
    cases.filter(
      (testCase): testCase is Case & { output: string } => testCase.output !== undefined,
    ),
  )('changes nothing when run on the output of: $name', (testCase) => {
    expect(
      run({
        ...testCase,
        input: testCase.output,
      }).output,
    ).toBeUndefined();
  });

  it('reports the line and the member it left unchanged', () => {
    const { reports } = run({
      name: 'reports',
      input: `import type { VariantProps } from 'emotion-variants';

export const use = (recipe: Recipe) => [recipe.className(), recipe.classNames.base];
`,
    });

    expect(reports).toEqual([
      'line 3: left .className() unchanged because its receiver is not a known ev() result',
      'line 3: left .classNames unchanged because its receiver is not a known ev() result',
    ]);
  });

  it('throws when a rewrite needs helpers and none is given', () => {
    expect(() =>
      transform(
        {
          path: 'src/Button.tsx',
          source: cases[0].input,
        },
        {
          jscodeshift,
          j: jscodeshift,
          stats: () => {},
          report: () => {},
        },
        {},
      ),
    ).toThrow('[emotion-variants] --helpers is required');
  });
});
