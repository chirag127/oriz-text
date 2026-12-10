import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { LanguageDetectorTool } from '@/components/tools/LanguageDetectorTool';

export const metadata: Metadata = buildToolMetadata('language-detector');

export default function Page() {
  return (
    <ToolPage slug="language-detector">
      <LanguageDetectorTool />
    </ToolPage>
  );
}
