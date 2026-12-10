import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { NameGeneratorTool } from '@/components/tools/NameGeneratorTool';

export const metadata: Metadata = buildToolMetadata('name-generator');

export default function Page() {
  return (
    <ToolPage slug="name-generator">
      <NameGeneratorTool />
    </ToolPage>
  );
}
