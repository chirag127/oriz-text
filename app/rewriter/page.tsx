import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { RewriterTool } from '@/components/tools/RewriterTool';

export const metadata: Metadata = buildToolMetadata('rewriter');

export default function Page() {
  return (
    <ToolPage slug="rewriter">
      <RewriterTool />
    </ToolPage>
  );
}
