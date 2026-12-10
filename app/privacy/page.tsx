import { JsonLd } from '@chirag127/seo';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { crumbsJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy policy',
  description:
    'How Oriz Text handles your text: offline tools never upload anything, and optional AI tools send text only after you press an AI button and give consent.',
  pathname: '/privacy/',
});

const crumbs = [
  { label: 'Oriz', href: 'https://oriz.in/' },
  { label: 'Text tools', href: '/' },
  { label: 'Privacy', href: '/privacy/' },
];

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={crumbsJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <article className="max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Privacy policy</h1>
        <p className="text-muted-foreground">Last updated: 11 December 2026.</p>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Offline tools stay on your device</h2>
          <p>
            Word counting, readability checks, case conversion, line tools, find and replace, text cleaning,
            text diff, Markdown preview, Unicode inspection, language detection and Indian script
            transliteration run completely inside your browser. Your text is not sent to our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Optional AI writing tools</h2>
          <p>
            Tools with an AI button (Summarize, Translate, Rewriter, Writing assistant, Headline ideas and AI
            name ideas) send only the text in that box when you press the button, and only after you accept
            the once-per-device AI consent prompt. On-device AI (such as Chrome built-in AI) keeps text on
            your device. Third-party services may log prompts, so do not enter private or sensitive data.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold">What is saved in your browser</h2>
          <p>
            The Markdown editor autosaves your draft, Text to Speech saves your voice and speed, and AI
            settings save your provider order, consent choice and any API keys you enter, all in your
            browser&apos;s local storage on this device. Clear them at any time in settings or by clearing
            site data.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Contact</h2>
          <p>
            Questions about privacy can be raised on the{' '}
            <a className="underline" href="https://github.com/chirag127/oriz-text/issues">
              GitHub issues page
            </a>
            .
          </p>
        </section>
      </article>
    </>
  );
}
