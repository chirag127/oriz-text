// Server component: builds the sidebar nav from lib/tools/registry.ts at build time
// so tool descriptions and FAQs stay off the client JS bundle.
import type { NavGroup, SiteNav } from '@chirag127/layout';
import type { ReactNode } from 'react';
import { TOOL_GROUPS, TOOLS, toolHref } from '@/lib/tools/registry';
import { TextShell } from './TextShell';

const groups: NavGroup[] = TOOL_GROUPS.map((group, index) => ({
  title: group.title,
  defaultOpen: index < 2,
  items: TOOLS.filter((t) => t.group === group.id).map((t) => ({
    title: t.shortName,
    href: toolHref(t.slug),
  })),
}));

const NAV: SiteNav = {
  label: 'Text tools',
  items: [{ title: 'All text tools', href: '/' }],
  groups,
  bottomItems: [
    { title: 'AI settings', href: '/settings/' },
    { title: 'Privacy', href: '/privacy/' },
  ],
};

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
    aria-hidden="true"
  >
    TXT
  </span>
);

export function SiteShell({ children }: { readonly children: ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <TextShell
      nav={NAV}
      brandIcon={BRAND_ICON}
      footer={{
        brandName: 'Oriz Text',
        tagline:
          'Free text tools that run in your browser: counters, case, diff, Markdown, Indian script transliteration, speech and optional AI writing help.',
        columns: [
          {
            title: 'Popular tools',
            items: [
              { title: 'Word counter', href: '/word-counter/' },
              { title: 'Case converter', href: '/case-converter/' },
              { title: 'Text diff', href: '/text-diff/' },
              { title: 'Markdown editor', href: '/markdown-editor/' },
              { title: 'Text to speech', href: '/text-to-speech/' },
            ],
          },
          {
            title: 'More',
            items: [
              { title: 'AI settings', href: '/settings/' },
              { title: 'Privacy policy', href: '/privacy/' },
              { title: 'Oriz home', href: 'https://oriz.in/' },
              { title: 'Source code (MIT)', href: 'https://github.com/chirag127/oriz-text' },
            ],
          },
        ],
        bottom: `© ${year} Oriz by Chirag Singhal. Open source under the MIT license.`,
      }}
    >
      {children}
    </TextShell>
  );
}
