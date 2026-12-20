import { createFileRoute } from '@tanstack/react-router';
import { pageMarkdown } from '@/lib/markdown';
import { source } from '@/lib/source';

/** Every English page as Markdown in sidebar order, for LLMs that take the whole docs as context. */
async function llmsFull() {
  const pages = source
    .getPageTree('en')
    .children.flatMap((node) => (node.type === 'page' ? [source.getNodePage(node, 'en')] : []))
    .filter((page) => page !== undefined);

  const sections = await Promise.all(pages.map(pageMarkdown));

  return `${sections.join('\n\n')}\n`;
}

export const Route = createFileRoute('/llms-full.txt')({
  server: {
    handlers: {
      GET: async () =>
        new Response(await llmsFull(), {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
          },
        }),
    },
  },
});
