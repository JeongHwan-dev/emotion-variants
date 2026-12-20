import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, it } from 'vite-plus/test';

const SOURCE = "import { button } from './button.styles';\n\nbutton.className();\n";

const setup = () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'emotion-variants-codemods-'));
  const file = path.join(directory, 'Button.tsx');
  writeFileSync(file, SOURCE);

  return {
    directory,
    file,
  };
};

const cli = (args: string[], cwd?: string) =>
  spawnSync(process.execPath, [path.join(import.meta.dirname, '../dist/cli.cjs'), ...args], {
    cwd,
    encoding: 'utf8',
  });

it('rewrites a directory through the built cli', () => {
  const { directory, file } = setup();
  const { status, stdout } = cli(['v3-class-name', directory, '--helpers', '@/class-name']);

  expect(status).toBe(0);
  expect(stdout).toContain('1 ok');

  expect(readFileSync(file, 'utf8')).toBe(
    "import { button } from './button.styles';\n\nimport { className } from '@/class-name';\n\nclassName(button);\n",
  );
});

it('leaves files unchanged with --dry', () => {
  const { directory, file } = setup();

  const { status, stdout } = cli([
    'v3-class-name',
    directory,
    '--helpers',
    '@/class-name',
    '--dry',
  ]);

  expect(status).toBe(0);
  expect(stdout).toContain('1 ok');
  expect(readFileSync(file, 'utf8')).toBe(SOURCE);
});

it('prints the usage with --help', () => {
  const { status, stdout } = cli(['--help']);

  expect(status).toBe(0);
  expect(stdout).toContain('Usage: emotion-variants-codemod');
  expect(stdout).toContain('v3-class-name');
});

it.each([
  {
    name: 'a missing transform',
    args: [],
    message: 'Unknown transform: (none)',
  },
  {
    name: 'an unknown transform',
    args: ['v4-nothing', '.'],
    message: 'Unknown transform: v4-nothing',
  },
  {
    name: 'a transform without paths',
    args: ['v3-class-name'],
    message: 'Pass at least one file or directory.',
  },
])('fails on $name', ({ args, message }) => {
  const { status, stderr } = cli(args);

  expect(status).toBe(1);
  expect(stderr).toContain(message);
});

it('fails when --helpers names an existing file without a leading ./', () => {
  const { directory, file } = setup();
  writeFileSync(path.join(directory, 'class-name.ts'), '');

  const { status, stderr } = cli(
    ['v3-class-name', directory, '--helpers', 'class-name.ts'],
    directory,
  );

  expect(status).toBe(1);
  expect(stderr).toContain('Pass ./class-name.ts');
  expect(readFileSync(file, 'utf8')).toBe(SOURCE);
});
