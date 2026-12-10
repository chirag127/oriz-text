import type { Metadata } from 'next';
import { buildToolMetadata, ToolPage } from '@/components/shell/ToolPage';
import { TextToSpeechTool } from '@/components/tools/TextToSpeechTool';

export const metadata: Metadata = buildToolMetadata('text-to-speech');

export default function Page() {
  return (
    <ToolPage slug="text-to-speech">
      <TextToSpeechTool />
    </ToolPage>
  );
}
