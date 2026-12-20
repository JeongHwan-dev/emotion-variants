#!/usr/bin/env node
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { run } from 'jscodeshift/src/Runner.js';

const EXTENSIONS = ['ts', 'tsx', 'js', 'jsx', 'mts', 'cts', 'mjs', 'cjs'];
const TRANSFORMS_DIR = path.join(__dirname, 'transforms');

const TRANSFORMS = readdirSync(TRANSFORMS_DIR)
  .filter((file) => file.endsWith('.cjs'))
  .map((file) => path.basename(file, '.cjs'));

const USAGE = `Usage: emotion-variants-codemod <transform> <path...> [options]

Transforms:
${TRANSFORMS.map((name) => `  ${name}`).join('\n')}

Options:
  --helpers <module>  Module that exports the createClassName(css) result.
                      A path such as ./src/class-name.ts is imported relative to each file.
                      Anything else, such as @/class-name, is imported as written.
  --dry               Do not write files
  --print             Print the transformed files
  -h, --help          Show this message`;

const HELPERS_SNIPPET = `  import { css } from '@emotion/css';
  import { createClassName } from 'emotion-variants';

  export const { className, classNameMap } = createClassName(css);`;

const NOTES: Record<string, string> = {
  'v3-class-name': `
Not covered by this codemod:
  - Create the --helpers module if it does not exist yet.
  - emotion-variants no longer needs @emotion/css as a peer dependency. Keep it only for the helpers module.
  - classNameMap() injects base before the variants. v2 injected it last.
  - Run your formatter and type checker over the changed files.
See https://emotion-variants.org/docs/codemods`,
};

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const resolveHelpers = (helpers: string | undefined): string | undefined => {
  if (helpers === undefined) {
    return undefined;
  }

  const absolute = path.resolve(helpers);

  if (!/^\.{1,2}[\\/]/.test(helpers) && !path.isAbsolute(helpers)) {
    return existsSync(absolute)
      ? fail(
          `[emotion-variants] --helpers ${helpers} is a file. Pass ./${helpers} to import it relative to each file.`,
        )
      : helpers;
  }

  if (
    !['', ...EXTENSIONS.map((extension) => `.${extension}`)].some((suffix) =>
      existsSync(absolute + suffix),
    )
  ) {
    console.warn(
      `[emotion-variants] ${helpers} does not exist. Create it with:\n\n${HELPERS_SNIPPET}\n`,
    );
  }

  return absolute;
};

const main = async (): Promise<void> => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      helpers: {
        type: 'string',
      },
      dry: {
        type: 'boolean',
        default: false,
      },
      print: {
        type: 'boolean',
        default: false,
      },
      help: {
        type: 'boolean',
        short: 'h',
        default: false,
      },
    },
  });

  const [name, ...paths] = positionals;

  if (values.help) {
    console.log(USAGE);

    return;
  }

  if (name === undefined || !TRANSFORMS.includes(name)) {
    fail(`[emotion-variants] Unknown transform: ${name ?? '(none)'}\n\n${USAGE}`);
  }

  if (paths.length === 0) {
    fail(`[emotion-variants] Pass at least one file or directory.\n\n${USAGE}`);
  }

  const result = await run(path.join(TRANSFORMS_DIR, `${name}.cjs`), paths, {
    helpers: resolveHelpers(values.helpers),
    dry: values.dry,
    print: values.print,
    babel: false,
    extensions: EXTENSIONS.join(','),
    ignorePattern: ['**/node_modules/**', '**/*.d.ts'],
    verbose: 0,
  });

  console.log(NOTES[name ?? ''] ?? '');

  if (result.error > 0) {
    process.exitCode = 1;
  }
};

main().catch((error: unknown) => fail(error instanceof Error ? error.message : String(error)));
