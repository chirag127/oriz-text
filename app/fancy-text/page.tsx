import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { FancyTextTool } from '@/components/tools/FancyTextTool';

export const metadata: Metadata = buildToolMetadata('fancy-text');

export default function Page() {
  return (
    <ToolPage slug="fancy-text">
      <FancyTextTool />
    </ToolPage>
  );
}
