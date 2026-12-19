import { notFound } from 'next/navigation';
import { i18n } from '@/lib/i18n';
import { markdownUrl, pageMarkdown } from '@/lib/markdown';
import { source } from '@/lib/source';

export const dynamic = 'force-static';

const pages = () => i18n.languages.flatMap((lang) => source.getPages(lang));

export function generateStaticParams() {
  return pages().map((page) => ({
    slug: markdownUrl(page).split('/').slice(2),
  }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const url = `/md/${(await params).slug.join('/')}`;
  const page = pages().find((p) => markdownUrl(p) === url);
  if (!page) notFound();

  return new Response(await pageMarkdown(page), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
}
