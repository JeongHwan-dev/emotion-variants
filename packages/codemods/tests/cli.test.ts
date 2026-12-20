import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, it } from 'vite-plus/test';

it('rewrites a directory through the built cli', () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'emotion-variants-codemods-'));
  const file = path.join(directory, 'Button.tsx');
  writeFileSync(file, "import { button } from './button.styles';\n\nbutton.className();\n");

  const stdout = execFileSync(
    process.execPath,
    [
      path.join(import.meta.dirname, '../dist/cli.cjs'),
      'v3-class-name',
      directory,
      '--helpers',
      '@/class-name',
    ],
    {
      encoding: 'utf8',
    },
  );

  expect(stdout).toContain('1 ok');

  expect(readFileSync(file, 'utf8')).toBe(
    "import { button } from './button.styles';\n\nimport { className } from '@/class-name';\n\nclassName(button);\n",
  );
});
