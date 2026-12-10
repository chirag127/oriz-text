import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { LoremTool } from '@/components/tools/LoremTool';

export const metadata: Metadata = buildToolMetadata('lorem-ipsum');

export default function Page() {
  return (
    <ToolPage slug="lorem-ipsum">
      <LoremTool />
    </ToolPage>
  );
}
