import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { TranslateTool } from '@/components/tools/TranslateTool';

export const metadata: Metadata = buildToolMetadata('translate');

export default function Page() {
  return (
    <ToolPage slug="translate">
      <TranslateTool />
    </ToolPage>
  );
}
