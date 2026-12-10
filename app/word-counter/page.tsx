import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { WordCounterTool } from '@/components/tools/WordCounterTool';

export const metadata: Metadata = buildToolMetadata('word-counter');

export default function Page() {
  return (
    <ToolPage slug="word-counter">
      <WordCounterTool />
    </ToolPage>
  );
}
