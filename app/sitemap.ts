import type { MetadataRoute } from 'next';
import { fullUrl } from '@/lib/seo';
import { TOOLS, toolHref } from '@/lib/tools/registry';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const paths = ['/', ...TOOLS.map((t) => toolHref(t.slug)), '/privacy/'];
  return paths.map((p) => ({ url: fullUrl(p), lastModified }));
}
