import { JsonLd, webSiteJsonLd } from '@chirag127/seo';
import { ArrowRightIcon, ShieldCheckIcon, SparklesIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { fullUrl, pageMetadata, SITE } from '@/lib/seo';
import { TOOL_GROUPS, TOOLS, toolHref } from '@/lib/tools/registry';

export const metadata: Metadata = pageMetadata({
  title: SITE.name,
  description: SITE.description ?? SITE.tagline ?? '',
  pathname: '/',
});

export default function HomePage() {
  const jsonLd = [
    webSiteJsonLd({
      name: SITE.name,
      url: fullUrl('/'),
      description: SITE.description,
      inLanguage: 'en-IN',
    }),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Oriz text tools',
      itemListElement: TOOLS.map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: tool.name,
        url: fullUrl(toolHref(tool.slug)),
      })),
    },
  ] as const;

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="space-y-3 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            <ShieldCheckIcon className="size-3.5" aria-hidden="true" />
            21 free tools · runs in your browser
          </Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Free text tools in your browser</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Count words, check readability, convert case, compare texts, write Markdown, transliterate Indian
          scripts, read aloud and get optional AI writing help. No sign-up, no file uploads.
        </p>
      </section>

      <div className="mt-6 space-y-10">
        {TOOL_GROUPS.map((group) => {
          const items = TOOLS.filter((t) => t.group === group.id);
          return (
            <section key={group.id} aria-labelledby={`group-${group.id}`} className="space-y-4">
              <div>
                <h2 id={`group-${group.id}`} className="text-xl font-semibold tracking-tight">
                  {group.title}
                </h2>
                <p className="text-sm text-muted-foreground">{group.blurb}</p>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={toolHref(tool.slug)}
                      className="group flex h-full flex-col justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs transition-colors hover:bg-muted"
                    >
                      <div className="space-y-1.5">
                        <span className="flex items-center justify-between gap-2 font-semibold">
                          <span>{tool.name}</span>
                          <ArrowRightIcon
                            className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                        <p className="text-sm text-muted-foreground">{tool.tagline}</p>
                      </div>
                      {tool.ai && (
                        <Badge variant="outline" className="w-fit">
                          <SparklesIcon className="size-3" aria-hidden="true" />
                          Optional AI
                        </Badge>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
