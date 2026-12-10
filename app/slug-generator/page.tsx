import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { SlugGeneratorTool } from '@/components/tools/SlugGeneratorTool';

export const metadata: Metadata = buildToolMetadata('slug-generator');

export default function Page() {
  return (
    <ToolPage slug="slug-generator">
      <SlugGeneratorTool />
    </ToolPage>
  );
}
