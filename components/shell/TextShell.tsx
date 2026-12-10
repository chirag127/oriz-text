'use client';

import { AdsProvider } from '@chirag127/ads';
import { Analytics, ConsentBanner, needsConsentBanner } from '@chirag127/consent';
import { SiteShell as KitShell, type SiteFooterProps, type SiteNav } from '@chirag127/layout';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

interface TextShellProps {
  readonly nav: SiteNav;
  readonly footer: Omit<SiteFooterProps, 'linkComponent'>;
  readonly brandIcon: ReactNode;
  readonly children: ReactNode;
}

const ANALYTICS = {
  cloudflareToken: process.env.NEXT_PUBLIC_CF_BEACON_TOKEN,
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID,
  clarityId: process.env.NEXT_PUBLIC_CLARITY_ID,
  posthog:
    process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST
      ? { key: process.env.NEXT_PUBLIC_POSTHOG_KEY, host: process.env.NEXT_PUBLIC_POSTHOG_HOST }
      : undefined,
};

const SHOW_CONSENT = needsConsentBanner({
  gaId: ANALYTICS.ga4Id,
  clarityId: ANALYTICS.clarityId,
  posthog: ANALYTICS.posthog,
});

/** Client wrapper around the oriz-kit shell: supplies next/link, Pagefind search, consent and ads. */
export function TextShell({ nav, footer, brandIcon, children }: TextShellProps) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  return (
    <AdsProvider
      enabled={process.env.NEXT_PUBLIC_ADS_ENABLED}
      client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT}
    >
      <div className="oriz-shell">
        <KitShell
          brand={{ name: 'Oriz Text', href: '/', icon: brandIcon }}
          nav={nav}
          settingsHref="/settings/"
          currentPath={pathname}
          linkComponent={Link}
          footer={footer}
          search={{
            enabled: true,
            bundlePath: '/text/pagefind/',
            placeholder: 'Search text tools...',
            onNavigate: (url) => router.push(url),
          }}
          mainClassName="block"
        >
          {children}
        </KitShell>
      </div>
      <Analytics {...ANALYTICS} />
      {SHOW_CONSENT && <ConsentBanner privacyHref="/text/privacy/" />}
    </AdsProvider>
  );
}
