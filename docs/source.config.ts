import { rehypeCodeFromHighlighter } from 'fumadocs-core/mdx-plugins/rehype-code.core';
import { defineConfig } from 'fumadocs-mdx/config';
import { highlighter } from './src/lib/highlighter';

type Node = {
  type: string;
  depth?: number;
  children?: Node[];
};

/**
 * Page titles come from frontmatter, so the `# emotion-variants` of the included CHANGELOG.md
 * goes. An include is a nested root, hence the recursion.
 */
function remarkDropH1() {
  return function drop(node: Node) {
    if (!node.children) {
      return;
    }

    node.children = node.children.filter((child) => child.type !== 'heading' || child.depth !== 1);

    for (const child of node.children) {
      drop(child);
    }
  };
}

export default defineConfig({
  mdxOptions: {
    remarkPlugins: (plugins) => [remarkDropH1, ...plugins],
    rehypeCodeOptions: false,
    rehypePlugins: (plugins) => [
      () =>
        rehypeCodeFromHighlighter(({ transformers }) =>
          highlighter.override({
            transformers,
          }),
        ),
      ...plugins,
    ],
  },
});
