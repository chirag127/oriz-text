import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { TransliterateTool } from '@/components/tools/TransliterateTool';

export const metadata: Metadata = buildToolMetadata('transliterate');

export default function Page() {
  return (
    <ToolPage slug="transliterate">
      <TransliterateTool />
    </ToolPage>
  );
}
