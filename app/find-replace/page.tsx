import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { FindReplaceTool } from '@/components/tools/FindReplaceTool';

export const metadata: Metadata = buildToolMetadata('find-replace');

export default function Page() {
  return (
    <ToolPage slug="find-replace">
      <FindReplaceTool />
    </ToolPage>
  );
}
