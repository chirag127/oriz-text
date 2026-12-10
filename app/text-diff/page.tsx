import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { TextDiffTool } from '@/components/tools/TextDiffTool';

export const metadata: Metadata = buildToolMetadata('text-diff');

export default function Page() {
  return (
    <ToolPage slug="text-diff">
      <TextDiffTool />
    </ToolPage>
  );
}
