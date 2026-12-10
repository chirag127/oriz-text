import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { SummarizerTool } from '@/components/tools/SummarizerTool';

export const metadata: Metadata = buildToolMetadata('summarizer');

export default function Page() {
  return (
    <ToolPage slug="summarizer">
      <SummarizerTool />
    </ToolPage>
  );
}
