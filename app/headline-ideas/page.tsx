import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { HeadlineIdeasTool } from '@/components/tools/HeadlineIdeasTool';

export const metadata: Metadata = buildToolMetadata('headline-ideas');

export default function Page() {
  return (
    <ToolPage slug="headline-ideas">
      <HeadlineIdeasTool />
    </ToolPage>
  );
}
