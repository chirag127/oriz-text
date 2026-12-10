import { createLlmsTxtResponse } from '@chirag127/seo';
import { fullUrl, SITE } from '@/lib/seo';
import { TOOL_GROUPS, TOOLS, toolHref } from '@/lib/tools/registry';

export const dynamic = 'force-static';

export function GET() {
  return createLlmsTxtResponse({
    name: SITE.name,
    tagline: SITE.tagline ?? '',
    siteUrl: SITE.url,
    intro: [SITE.description ?? ''],
    sections: TOOL_GROUPS.map((group) => ({
      heading: group.title,
      entries: TOOLS.filter((t) => t.group === group.id).map((t) => ({
        label: t.name,
        href: fullUrl(toolHref(t.slug)),
        summary: t.tagline,
      })),
    })),
  });
}
