import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { TextCleanerTool } from '@/components/tools/TextCleanerTool';

export const metadata: Metadata = buildToolMetadata('text-cleaner');

export default function Page() {
  return (
    <ToolPage slug="text-cleaner">
      <TextCleanerTool />
    </ToolPage>
  );
}
