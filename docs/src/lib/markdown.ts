import type { InferPageType } from 'fumadocs-core/source';
import { SITE } from './site';
import type { source } from './source';

type Page = InferPageType<typeof source>;

export function markdownUrl(page: Pick<Page, 'url'>) {
  return `/md${page.url}.md`;
}

export async function pageMarkdown(page: Page) {
  const description = page.data.description ? `> ${page.data.description}\n\n` : '';

  return `# ${page.data.title}\n\n${description}URL: ${SITE}${page.url}/\n\n${await page.data.getText('processed')}`;
}
