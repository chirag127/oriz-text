import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { CaseConverterTool } from '@/components/tools/CaseConverterTool';

export const metadata: Metadata = buildToolMetadata('case-converter');

export default function Page() {
  return (
    <ToolPage slug="case-converter">
      <CaseConverterTool />
    </ToolPage>
  );
}
