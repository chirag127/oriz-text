import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { LineToolsTool } from '@/components/tools/LineToolsTool';

export const metadata: Metadata = buildToolMetadata('line-tools');

export default function Page() {
  return (
    <ToolPage slug="line-tools">
      <LineToolsTool />
    </ToolPage>
  );
}
