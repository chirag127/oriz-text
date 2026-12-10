import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { ReadabilityTool } from '@/components/tools/ReadabilityTool';

export const metadata: Metadata = buildToolMetadata('readability');

export default function Page() {
  return (
    <ToolPage slug="readability">
      <ReadabilityTool />
    </ToolPage>
  );
}
