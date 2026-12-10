// Server component: static SEO frame shared by every tool page (h1, privacy badge, tool box,
// optional AdSlot for non-AI tools only, HowTo steps, FAQ accordion, related links, JSON-LD).
import { AdSlot } from '@chirag127/ads';
import { JsonLd } from '@chirag127/seo';
import { ArrowRightIcon, ShieldCheckIcon, SparklesIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { pageMetadata, toolJsonLd } from '@/lib/seo';
import { getRelatedTools, getTool, toolHref } from '@/lib/tools/registry';

export function buildToolMetadata(slug: string): Metadata {
  const tool = getTool(slug);
  return pageMetadata({
    title: `${tool.name} online free`,
    description: tool.description,
    pathname: toolHref(slug),
  });
}

interface ToolPageProps {
  readonly slug: string;
  readonly children: ReactNode;
}

export function ToolPage({ slug, children }: ToolPageProps) {
  const tool = getTool(slug);
  const pathname = toolHref(slug);
  const related = getRelatedTools(slug);
  const crumbs = [
    { label: 'Oriz', href: 'https://oriz.in/' },
    { label: 'Text tools', href: '/' },
    { label: tool.name, href: pathname },
  ];
  const jsonLd = toolJsonLd({
    name: tool.name,
    description: tool.description,
    pathname,
    steps: tool.steps,
    faqs: tool.faqs,
    crumbs,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={crumbs} />
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            <ShieldCheckIcon className="size-3.5" aria-hidden="true" />
            Runs in your browser
          </Badge>
          {tool.ai && (
            <Badge variant="outline">
              <SparklesIcon className="size-3.5" aria-hidden="true" />
              Optional AI assist
            </Badge>
          )}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{tool.name}</h1>
        <p className="text-lg text-muted-foreground">{tool.tagline}</p>
      </div>

      <section
        aria-label={`${tool.name} workspace`}
        className="mt-6 rounded-xl border bg-card p-4 shadow-xs sm:p-6"
      >
        {children}
      </section>

      {/* No ads next to AI output panels (round 21 decision). */}
      {!tool.ai && process.env.NEXT_PUBLIC_ADS_SLOT_TOOL && (
        <AdSlot slot={process.env.NEXT_PUBLIC_ADS_SLOT_TOOL} />
      )}

      <section aria-labelledby="how-to" className="mt-12 space-y-4">
        <h2 id="how-to" className="text-2xl font-semibold">
          How to use {tool.name}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {tool.steps.map((step, index) => (
            <li key={step.title} className="rounded-lg border p-4">
              <p className="text-xs font-medium text-muted-foreground">Step {index + 1}</p>
              <h3 className="mt-1 font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="faq" className="mt-12 space-y-4">
        <h2 id="faq" className="text-2xl font-semibold">
          Frequently asked questions
        </h2>
        <div className="divide-y rounded-lg border">
          {tool.faqs.map((faq) => (
            <details key={faq.question} className="group p-4">
              <summary className="cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {faq.question}
                  <span
                    aria-hidden="true"
                    className="text-muted-foreground transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="related" className="mt-12 space-y-4">
        <h2 id="related" className="text-2xl font-semibold">
          Related text tools
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {related.map((item) => (
            <li key={item.slug}>
              <Link
                href={toolHref(item.slug)}
                className="group flex h-full flex-col gap-1 rounded-lg border p-4 transition-colors hover:bg-muted"
              >
                <span className="flex items-center justify-between font-semibold">
                  {item.name}
                  <ArrowRightIcon
                    className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-sm text-muted-foreground">{item.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
