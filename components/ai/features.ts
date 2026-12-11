import type { AiFeature } from '@chirag127/ai-settings';

/**
 * Every AI feature in Oriz Text, for the per-feature privacy list on /settings/.
 * Features that send the user's own text (which can hold personal details) have a `no-log` floor:
 * the chain then skips tiers that may log prompts (gpt4free, GrexLabs, AI Horde).
 */
export const TEXT_AI_FEATURES = [
  { id: 'summarize', label: 'Summarizer', floor: 'no-log' },
  { id: 'rewrite', label: 'Rewriter', floor: 'no-log' },
  { id: 'translate', label: 'Translate', floor: 'no-log' },
  { id: 'continue-writing', label: 'Writing assistant: continue writing', floor: 'no-log' },
  { id: 'draft', label: 'Writing assistant: draft from a topic' },
  { id: 'headline', label: 'Headline ideas' },
  { id: 'names', label: 'Name generator' },
] as const satisfies readonly AiFeature[];

export type TextAiFeatureId = (typeof TEXT_AI_FEATURES)[number]['id'];

const BY_ID = new Map<string, AiFeature>(TEXT_AI_FEATURES.map((f) => [f.id, f]));

export function textAiFeature(id: TextAiFeatureId): AiFeature {
  const feature = BY_ID.get(id);
  if (!feature) throw new Error(`Unknown AI feature: ${id}`);
  return feature;
}
