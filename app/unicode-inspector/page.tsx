import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { UnicodeInspectorTool } from '@/components/tools/UnicodeInspectorTool';

export const metadata: Metadata = buildToolMetadata('unicode-inspector');

export default function Page() {
  return (
    <ToolPage slug="unicode-inspector">
      <UnicodeInspectorTool />
    </ToolPage>
  );
}
