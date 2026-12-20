import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover';
import type { ReactNode } from 'react';
import {
  AnthropicIcon,
  ChevronDownIcon,
  CursorIcon,
  ExternalLinkIcon,
  GithubIcon,
  OpenAIIcon,
  SciraIcon,
  TextAlignStartIcon,
} from './icons';

type Label = (key: string) => string;

/** Fumadocs' `ViewOptionsPopover` with the items in this site's order. */
export function OpenMenu({
  label,
  markdownUrl,
  githubUrl,
  pageUrl,
}: {
  label: Label;
  markdownUrl: string;
  githubUrl: string;
  pageUrl: string;
}) {
  const q = label('Read {url}, I want to ask questions about it.').replace('{url}', pageUrl);

  const items: [string, string, ReactNode][] = [
    [label('View as Markdown'), markdownUrl, <TextAlignStartIcon />],
    [label('Open in GitHub'), githubUrl, <GithubIcon />],
    [
      label('Open in ChatGPT'),
      `https://chatgpt.com/?${new URLSearchParams({
        prompt: q,
        hints: 'search',
      })}`,
      <OpenAIIcon />,
    ],
    [
      label('Open in Claude'),
      `https://claude.ai/new?${new URLSearchParams({
        q,
      })}`,
      <AnthropicIcon />,
    ],
    [
      label('Open in Cursor'),
      `https://cursor.com/link/prompt?${new URLSearchParams({
        text: q,
      })}`,
      <CursorIcon />,
    ],
    [
      label('Open in Scira AI'),
      `https://scira.ai/?${new URLSearchParams({
        q,
      })}`,
      <SciraIcon />,
    ],
  ];

  return (
    <Popover>
      <PopoverTrigger
        className={`${buttonVariants({
          variant: 'secondary',
          size: 'sm',
        })} gap-2 data-[popup-open]:bg-fd-accent data-[popup-open]:text-fd-accent-foreground`}
      >
        {label('Open')}
        <ChevronDownIcon className="size-3.5 text-fd-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent className="flex flex-col">
        {items.map(([title, href, icon]) => (
          <a
            key={href}
            href={href}
            rel="noreferrer noopener"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-lg p-2 text-sm hover:bg-fd-accent hover:text-fd-accent-foreground [&_svg]:size-4"
          >
            {icon}
            {title}
            <ExternalLinkIcon className="ms-auto size-3.5 text-fd-muted-foreground" />
          </a>
        ))}
      </PopoverContent>
    </Popover>
  );
}
