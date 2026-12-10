import { JsonLd } from '@chirag127/seo';
import type { Metadata } from 'next';
import { TextAiSettings } from '@/components/ai/TextAiSettings';
import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { crumbsJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'AI settings',
  description:
    'Choose the AI provider order, enable or disable services, add your own API keys, and view local daily usage counts on this device.',
  pathname: '/settings/',
  noindex: true,
});

const crumbs = [
  { label: 'Oriz', href: 'https://oriz.in/' },
  { label: 'Text tools', href: '/' },
  { label: 'AI settings', href: '/settings/' },
];

export default function SettingsPage() {
  return (
    <>
      <JsonLd data={crumbsJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <div className="max-w-3xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">AI settings</h1>
          <p className="text-muted-foreground">
            All AI calls run straight from your browser. Reorder providers, turn any tier on or off, or add
            your own API key. Settings and keys stay on this device.
          </p>
        </div>
        <TextAiSettings />
      </div>
    </>
  );
}
