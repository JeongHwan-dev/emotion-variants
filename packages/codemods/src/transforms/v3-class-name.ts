import path from 'node:path';
import type { API, ASTNode, ASTPath, FileInfo, Identifier, Options } from 'jscodeshift';

type Helper = 'className' | 'classNameMap';

const LIBRARY = 'emotion-variants';
const PREFILTER = /\.className\s*(\?\.)?\(|\.classNames\b|\bEvClassNames\b/;
const EXTENSION = /\.[cm]?[jt]sx?$/;

const ALIASES: Record<Helper, string> = {
  className: 'evClassName',
  classNameMap: 'evClassNameMap',
};

const nameOf = (node: ASTNode | null | undefined): string | undefined =>
  node?.type === 'Identifier' ? node.name : undefined;

const unwrap = (node: ASTNode): ASTNode => {
  let current = node;

  while (
    current.type === 'TSAsExpression' ||
    current.type === 'TSSatisfiesExpression' ||
    current.type === 'TSNonNullExpression'
  ) {
    current = current.expression;
  }

  return current;
};

const chainRoot = (node: ASTNode): ASTNode => {
  let current = node;

  while (current.type === 'MemberExpression' && !current.computed) {
    current = current.object;
  }

  return current;
};

const isMember = (node: ASTNode, name: string): boolean =>
  (node.type === 'MemberExpression' || node.type === 'OptionalMemberExpression') &&
  !node.computed &&
  nameOf(node.property) === name;

const isPropertyName = (identifier: ASTPath<Identifier>): boolean => {
  const parent = identifier.parent.node;

  if (parent.type === 'MemberExpression' || parent.type === 'OptionalMemberExpression') {
    return parent.property === identifier.node && !parent.computed;
  }

  if (parent.type === 'TSQualifiedName') {
    return parent.right === identifier.node;
  }

  return parent.key === identifier.node && !parent.computed && !parent.shorthand;
};

const depthOf = (target: ASTPath): number => {
  let depth = 0;

  for (let current = target.parent; current; current = current.parent) {
    depth += 1;
  }

  return depth;
};

const isPathLike = (helpers: string): boolean =>
  /^\.{1,2}[\\/]/.test(helpers) || path.isAbsolute(helpers);

const specifierFor = (helpers: string, file: string): string => {
  if (!isPathLike(helpers)) {
    return helpers;
  }

  const target = path.resolve(helpers).replace(EXTENSION, '');

  const relative = path
    .relative(path.dirname(path.resolve(file)), target)
    .split(path.sep)
    .join('/');

  return /^\.\.?\//.test(relative) ? relative : `./${relative}`;
};

export default function transform(file: FileInfo, api: API, options: Options): string | undefined {
  const helpers: string | undefined = options.helpers;

  if (!PREFILTER.test(file.source)) {
    return undefined;
  }

  if (
    helpers !== undefined &&
    isPathLike(helpers) &&
    path.resolve(helpers).replace(EXTENSION, '') === path.resolve(file.path).replace(EXTENSION, '')
  ) {
    return undefined;
  }

  const j = api.jscodeshift.withParser(/\.[cm]?ts$/.test(file.path) ? 'ts' : 'tsx');
  const root = j(file.source);
  const imports = root.find(j.ImportDeclaration).paths();
  const declarators = root.find(j.VariableDeclarator).paths();

  const imported = new Set<string>();
  const evCallees = new Set<string>();
  const createEvNames = new Set<string>();

  for (const { node } of imports) {
    for (const specifier of node.specifiers ?? []) {
      const local = nameOf(specifier.local);

      if (local !== undefined) {
        imported.add(local);

        if (specifier.type === 'ImportSpecifier' && nameOf(specifier.imported) === 'ev') {
          evCallees.add(local);
        }

        if (specifier.type === 'ImportSpecifier' && nameOf(specifier.imported) === 'createEv') {
          createEvNames.add(local);
        }
      }
    }
  }

  for (const { node } of declarators) {
    const init = node.init ? unwrap(node.init) : undefined;

    if (
      node.id.type === 'ObjectPattern' &&
      init?.type === 'CallExpression' &&
      createEvNames.has(nameOf(init.callee) ?? '')
    ) {
      for (const property of node.id.properties) {
        const value = property.type === 'ObjectProperty' ? nameOf(property.value) : undefined;

        if (property.type === 'ObjectProperty' && nameOf(property.key) === 'ev' && value) {
          evCallees.add(value);
        }
      }
    }
  }

  const evResults = new Set<string>();

  for (const { node } of declarators) {
    const init = node.init ? unwrap(node.init) : undefined;

    if (
      node.id.type === 'Identifier' &&
      init?.type === 'CallExpression' &&
      (evCallees.has(nameOf(init.callee) ?? '') || isMember(init.callee, 'ev'))
    ) {
      evResults.add(node.id.name);
    }
  }

  const isKnown = (node: ASTNode): boolean => {
    if (node.type === 'Identifier') {
      return evResults.has(node.name) || imported.has(node.name);
    }

    const base = chainRoot(node);

    return base !== node && base.type === 'Identifier' && imported.has(base.name);
  };

  const calls = root
    .find(j.CallExpression)
    .paths()
    .filter(({ node }) => isMember(node.callee, 'className'));

  const members = root
    .find(j.MemberExpression)
    .paths()
    .filter(
      (member) =>
        isMember(member.node, 'classNames') &&
        !(
          member.parent.node.type === 'AssignmentExpression' &&
          member.parent.node.left === member.node
        ),
    );

  const isRewritable = ({ node }: ASTPath): boolean => {
    if (node.type === 'CallExpression') {
      return node.callee.type === 'MemberExpression' && isKnown(node.callee.object);
    }

    return node.type === 'MemberExpression' && isKnown(node.object);
  };

  const sites = [...calls, ...members].filter(isRewritable).sort((a, b) => depthOf(b) - depthOf(a));

  const usesLibrary = imports.some(({ node }) => node.source.value === LIBRARY);

  const lineOf = (site: { node: { loc?: { start: { line: number } } | null } }): string =>
    `line ${site.node.loc?.start.line ?? '?'}`;

  for (const call of calls.filter((site) => !isRewritable(site))) {
    api.report(
      `${lineOf(call)}: left .className() unchanged because its receiver is not a known ev() result`,
    );
  }

  if (usesLibrary || calls.length > 0 || sites.length > 0) {
    for (const member of members.filter((site) => !isRewritable(site))) {
      api.report(
        `${lineOf(member)}: left .classNames unchanged because its receiver is not a known ev() result`,
      );
    }
  }

  const identifiers = root
    .find(j.Identifier)
    .paths()
    .filter((identifier) => identifier.node.type === 'Identifier' && !isPropertyName(identifier));

  const used = new Set(identifiers.map(({ node }) => node.name));

  let changed = false;

  for (const { node } of imports) {
    const specifiers = node.source.value === LIBRARY ? (node.specifiers ?? []) : [];

    for (const [index, specifier] of specifiers.entries()) {
      if (specifier.type === 'ImportSpecifier' && nameOf(specifier.imported) === 'EvClassNames') {
        const local = nameOf(specifier.local) ?? 'EvClassNames';

        if (local !== 'EvClassNames' || used.has('EvClassNameMap')) {
          const renamed = j.importSpecifier(j.identifier('EvClassNameMap'), j.identifier(local));

          Object.assign(renamed, {
            importKind: (specifier as { importKind?: string }).importKind,
          });

          specifiers[index] = renamed;
        } else {
          for (const identifier of identifiers) {
            if (identifier.node.name === 'EvClassNames') {
              identifier.node.name = 'EvClassNameMap';
            }
          }
        }

        changed = true;
      }
    }
  }

  if (sites.length > 0) {
    if (helpers === undefined) {
      throw new Error('[emotion-variants] --helpers is required to rewrite class-name calls');
    }

    const source = specifierFor(helpers, file.path);

    const existing = imports.find(
      ({ node }) => node.source.value === source && node.importKind !== 'type',
    )?.node;

    const added = [];
    const locals = {} as Record<Helper, string>;

    const needed = (['className', 'classNameMap'] as const).filter((helper) =>
      sites.some(({ node }) => (node.type === 'CallExpression') === (helper === 'className')),
    );

    for (const helper of needed) {
      const present = existing?.specifiers?.find(
        (specifier) =>
          specifier.type === 'ImportSpecifier' && nameOf(specifier.imported) === helper,
      );

      const taken = used.has(helper) ? ALIASES[helper] : helper;
      let local = nameOf(present?.local) ?? taken;

      while (!present && used.has(local)) {
        local += '_';
      }

      locals[helper] = local;

      if (!present) {
        added.push(j.importSpecifier(j.identifier(helper), j.identifier(local)));
      }
    }

    for (const site of sites) {
      const { node } = site;

      const call =
        node.type === 'CallExpression' && node.callee.type === 'MemberExpression'
          ? j.callExpression(j.identifier(locals.className), [
              node.callee.object,
              ...node.arguments,
            ])
          : j.callExpression(j.identifier(locals.classNameMap), [
              (node as Extract<ASTNode, { type: 'MemberExpression' }>).object,
            ]);

      call.comments = node.comments ?? null;
      site.replace(call);
    }

    if (existing && added.length > 0) {
      existing.specifiers = [...(existing.specifiers ?? []), ...added];
    } else if (added.length > 0) {
      const declaration = j.importDeclaration(added, j.stringLiteral(source));
      const { program } = root.get().node;
      const last = imports.at(-1);

      if (last) {
        last.insertAfter(declaration);
      } else {
        declaration.comments = program.body[0]?.comments ?? null;

        if (program.body[0]) {
          program.body[0].comments = null;
        }

        program.body.unshift(declaration);
      }

      program.body.unshift(
        ...program.directives.map((directive: { value: { value: string }; comments?: unknown }) =>
          Object.assign(j.expressionStatement(j.stringLiteral(directive.value.value)), {
            comments: directive.comments ?? null,
          }),
        ),
      );

      program.directives = [];
    }

    changed = true;
  }

  if (!changed) {
    return undefined;
  }

  const firstSource = imports[0]?.node.source as { extra?: { raw?: string } } | undefined;

  return root.toSource({
    quote: firstSource?.extra?.raw?.startsWith('"') ? 'double' : 'single',
  });
}
