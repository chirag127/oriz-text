import {
  breadcrumbListJsonLd,
  buildMetadata,
  type FaqItem,
  faqPageJsonLd,
  howToJsonLd,
  type SiteConfig,
  webApplicationJsonLd,
} from '@chirag127/seo';
import type { Metadata } from 'next';

export const BASE_PATH = '/text';

export const SITE: SiteConfig = {
  name: 'Oriz Text',
  url: 'https://oriz.in/text/',
  tagline: 'Free browser-only text tools: counters, case, diff, Markdown, speech and AI writing help.',
  description:
    'Free browser-only text tools on oriz.in: word counter, readability, case converter, text diff, Markdown editor, Indian script transliteration, text to speech, and optional AI writing help.',
  locale: 'en_IN',
  defaultOgImage: '/text/og-default.png',
  logoPath: '/text/icons/icon-512.png',
  manifest: '/text/manifest.webmanifest',
  icons: {
    icon: [{ url: '/text/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/text/icons/icon-192.png' }],
  },
};

export interface Crumb {
  readonly label: string;
  readonly href: string;
}

/** Full canonical URL for a route path inside /text (pass '/' for /text/, '/word-counter/' for /text/word-counter/). */
export function fullUrl(routePath: string): string {
  const clean = routePath.startsWith('/') ? routePath : `/${routePath}`;
  const withBase = clean.startsWith(`${BASE_PATH}/`) || clean === BASE_PATH ? clean : `${BASE_PATH}${clean}`;
  const trailing = withBase.endsWith('/') ? withBase : `${withBase}/`;
  return new URL(trailing, 'https://oriz.in').href;
}

export function pageMetadata(input: {
  readonly title: string;
  readonly description: string;
  readonly pathname: string;
  readonly noindex?: boolean;
}): Metadata {
  const url = fullUrl(input.pathname);
  const path = new URL(url).pathname;
  return buildMetadata({
    site: SITE,
    page: {
      title: input.title,
      description: input.description,
      path,
      noindex: input.noindex,
    },
  });
}

export function toolJsonLd(params: {
  readonly name: string;
  readonly description: string;
  readonly pathname: string;
  readonly steps: readonly { readonly title: string; readonly text: string }[];
  readonly faqs: readonly FaqItem[];
  readonly crumbs: readonly Crumb[];
}) {
  const url = fullUrl(params.pathname);
  return [
    webApplicationJsonLd({
      name: `${params.name} — Oriz Text`,
      description: params.description,
      url,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (Web Browser)',
    }),
    howToJsonLd({
      name: `How to use ${params.name}`,
      description: params.description,
      url,
      tools: [`${params.name} by Oriz`],
      steps: params.steps.map((s) => ({ name: s.title, text: s.text })),
    }),
    faqPageJsonLd(params.faqs),
    breadcrumbListJsonLd(
      params.crumbs.map((c) => ({
        name: c.label,
        url: c.href.startsWith('http') ? c.href : fullUrl(c.href),
      })),
    ),
  ] as const;
}

export function crumbsJsonLd(crumbs: readonly Crumb[]) {
  return breadcrumbListJsonLd(
    crumbs.map((c) => ({
      name: c.label,
      url: c.href.startsWith('http') ? c.href : fullUrl(c.href),
    })),
  );
}
