import { createFileRoute } from '@tanstack/react-router';
import { i18n } from '@/lib/i18n';
import { markdownUrl, pageMarkdown } from '@/lib/markdown';
import { source } from '@/lib/source';

export const Route = createFileRoute('/md/$')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const url = `/md/${params._splat?.replace(/\/$/, '')}`;

        const page = i18n.languages
          .flatMap((lang) => source.getPages(lang))
          .find((p) => markdownUrl(p) === url);

        if (!page) {
          return new Response(null, {
            status: 404,
          });
        }

        return new Response(await pageMarkdown(page), {
          headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
          },
        });
      },
    },
  },
});
