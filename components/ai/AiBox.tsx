'use client';

import { AiAssist, privacyFor, useAiSettings } from '@chirag127/ai-settings';
import { AI_THIRD_PARTY_NOTICE } from '@chirag127/oz-ai';
import Link from 'next/link';
import { useState } from 'react';
import { Actions, CopyButton, TextField } from '@/components/tools/shared';
import { type TextAiFeatureId, textAiFeature } from './features';
import { getAiStore, useTextAiClient } from './useTextAi';

interface AiBoxProps {
  /** Which AI feature this is (see components/ai/features.ts). Sets the privacy floor. */
  readonly feature: TextAiFeatureId;
  /** System instruction sent with the input text. */
  readonly instruction: string;
  /** Text sent to the AI. */
  readonly input: string;
  readonly label?: string;
  readonly outputLabel?: string;
  readonly onResult?: (text: string) => void;
  readonly testId?: string;
}

/**
 * An AI assist button plus an editable result box. AI runs only when pressed, after the once-per-device consent.
 * No ads are shown near this panel.
 */
export function AiBox({
  feature,
  instruction,
  input,
  label = 'Ask AI',
  outputLabel = 'AI result (editable)',
  onResult,
  testId,
}: AiBoxProps) {
  const client = useTextAiClient();
  const settings = useAiSettings(getAiStore());
  const privacy = privacyFor(settings, feature, textAiFeature(feature).floor);
  const [result, setResult] = useState('');

  return (
    <div
      className="grid gap-3 rounded-lg border border-dashed p-4"
      data-testid={testId}
      data-ai-feature={feature}
      data-ai-privacy={privacy}
    >
      <Actions>
        <AiAssist
          client={client}
          instruction={instruction}
          value={input}
          label={label}
          privacy={privacy}
          disabled={!input.trim()}
          onFill={(text) => {
            setResult(text);
            onResult?.(text);
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/85 disabled:opacity-50"
        />
        <Link href="/settings/" className="text-sm text-muted-foreground underline underline-offset-4">
          AI settings
        </Link>
      </Actions>
      <p className="text-xs text-muted-foreground" role="note">
        {AI_THIRD_PARTY_NOTICE}
      </p>
      <TextField label={outputLabel} value={result} onChange={setResult} rows={7} />
      <Actions>
        <CopyButton text={result} label="Copy AI result" />
      </Actions>
    </div>
  );
}
