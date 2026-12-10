import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { MarkdownEditorTool } from '@/components/tools/MarkdownEditorTool';

export const metadata: Metadata = buildToolMetadata('markdown-editor');

export default function Page() {
  return (
    <ToolPage slug="markdown-editor">
      <MarkdownEditorTool />
    </ToolPage>
  );
}
