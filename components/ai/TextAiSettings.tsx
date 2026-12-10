'use client';

import { AiSettingsPanel } from '@chirag127/ai-settings';
import { useMemo } from 'react';
import { getAiStore } from './useTextAi';

/** Full client-side AI settings panel (order, on/off, models, keys, usage, consent, reset). */
export function TextAiSettings() {
  const store = useMemo(() => getAiStore(), []);
  return (
    <AiSettingsPanel
      store={store}
      openRouterCallbackUrl="https://oriz.in/text/settings/"
      className="space-y-6"
    />
  );
}
