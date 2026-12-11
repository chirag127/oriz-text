'use client';

import { AiSettingsPanel } from '@chirag127/ai-settings';
import { useMemo } from 'react';
import { TEXT_AI_FEATURES } from './features';
import { getAiStore } from './useTextAi';

/**
 * Full client-side AI settings panel: order, on/off, models, keys, timeouts, retries, privacy per feature,
 * download rules, Ollama, usage, consent, import, export and reset.
 */
export function TextAiSettings() {
  const store = useMemo(() => getAiStore(), []);

  return (
    <AiSettingsPanel
      store={store}
      features={TEXT_AI_FEATURES}
      showOllama
      openRouterCallbackUrl="https://oriz.in/text/settings/"
      className="space-y-6"
    />
  );
}
