import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { WritingAssistantTool } from '@/components/tools/WritingAssistantTool';

export const metadata: Metadata = buildToolMetadata('writing-assistant');

export default function Page() {
  return (
    <ToolPage slug="writing-assistant">
      <WritingAssistantTool />
    </ToolPage>
  );
}
