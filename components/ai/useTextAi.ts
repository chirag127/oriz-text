'use client';

import { type AiSettingsStore, createAiSettingsStore, createSettingsClient } from '@chirag127/ai-settings';
import type { AiClient } from '@chirag127/oz-ai';
import { useEffect, useMemo } from 'react';

let sharedStore: AiSettingsStore | null = null;

/** One shared settings store across the app so changes on /settings/ apply immediately. */
export function getAiStore(): AiSettingsStore {
  if (!sharedStore) sharedStore = createAiSettingsStore();
  return sharedStore;
}

/** Returns a live oz-ai client bound to the user's AI settings (and local usage counter). */
export function useTextAiClient(): AiClient {
  const client = useMemo(() => createSettingsClient(getAiStore(), { english: false }), []);
  useEffect(() => () => client.dispose(), [client]);
  return client;
}
