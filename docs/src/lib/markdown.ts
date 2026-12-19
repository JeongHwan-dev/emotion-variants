import type { InferPageType } from 'fumadocs-core/source';
import { SITE } from './site';
import type { source } from './source';

type Page = InferPageType<typeof source>;

export function markdownUrl(page: Page) {
  return `/md${page.url}.md`;
}

export async function pageMarkdown(page: Page) {
  return `# ${page.data.title}\n\nURL: ${SITE}${page.url}/\n\n${await page.data.getText('processed')}`;
}
