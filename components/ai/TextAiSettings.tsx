'use client';

import { AiSettingsPanel } from '@chirag127/ai-settings';
import { useEffect, useMemo, useRef, useState } from 'react';
import { TEXT_AI_FEATURES } from './features';
import { getAiStore } from './useTextAi';

/**
 * Full client-side AI settings panel: order, on/off, models, keys, timeouts, retries, privacy per feature,
 * download rules, Ollama, usage, consent, import, export and reset.
 */
export function TextAiSettings() {
  const store = useMemo(() => getAiStore(), []);
  const rootRef = useRef<HTMLDivElement>(null);
  // Render the panel after mount so localStorage-backed settings and daily usage never mismatch static HTML.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Upstream workaround (@chirag127/ai-settings 0.2.0 settings-panel.tsx:149):
  // the model-list button shows visible text "List" with aria-label "Load models for <name>",
  // which fails WCAG 2.5.3 (axe label-content-name-mismatch). Align the label to start with "List".
  useEffect(() => {
    if (!mounted) return;
    const root = rootRef.current;
    if (!root) return;
    const fixLabels = () => {
      for (const btn of root.querySelectorAll<HTMLButtonElement>('button[aria-label^="Load models for "]')) {
        const current = btn.getAttribute('aria-label');
        if (current) btn.setAttribute('aria-label', current.replace(/^Load models for /, 'List models for '));
      }
    };
    fixLabels();
    const observer = new MutationObserver(fixLabels);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-label'],
    });
    return () => observer.disconnect();
  }, [mounted]);

  if (!mounted) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        Loading AI settings on this device…
      </p>
    );
  }

  return (
    <div ref={rootRef}>
      <AiSettingsPanel
        store={store}
        features={TEXT_AI_FEATURES}
        showOllama
        openRouterCallbackUrl="https://oriz.in/text/settings/"
        className="space-y-6"
      />
    </div>
  );
}
