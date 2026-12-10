import { describe, expect, it } from 'vitest';
import { estimateAvailability, generateNames, makeRng, scoreName } from '@/lib/text/names';
import {
  clampRate,
  estimateSpeakSeconds,
  loadTtsSettings,
  normalizeTtsSettings,
  saveTtsSettings,
  segmentAtOffset,
  segmentText,
} from '@/lib/text/tts';
import {
  buildContinueInstruction,
  buildDraftInstruction,
  buildRewriteInstruction,
  extractiveSummary,
} from '@/lib/text/writing';
import { getRelatedTools, getTool, TOOL_GROUPS, TOOLS, toolHref } from '@/lib/tools/registry';

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
}

describe('name generator', () => {
  it('is deterministic for a seed and unique', () => {
    const a = generateNames({ keywords: ['cloud'], vibe: 'techy', kind: 'startup', seed: 7 });
    const b = generateNames({ keywords: ['cloud'], vibe: 'techy', kind: 'startup', seed: 7 });
    expect(a.map((n) => n.name)).toEqual(b.map((n) => n.name));
    expect(new Set(a.map((n) => n.name.toLowerCase())).size).toBe(a.length);
    expect(a.length).toBe(12);
  });
  it('makes handles for each kind', () => {
    expect(
      generateNames({ keywords: ['note'], vibe: 'minimal', kind: 'username', seed: 1 })[0]?.handle,
    ).toMatch(/^@/);
    expect(generateNames({ keywords: ['note'], vibe: 'minimal', kind: 'repo', seed: 1 })[0]?.handle).toMatch(
      /^[a-z0-9-]+$/,
    );
  });
  it('scores and estimates availability in range', () => {
    expect(scoreName('Lumora')).toBeGreaterThan(scoreName('xxxqzr'));
    const short = estimateAvailability('go');
    expect(short.label).toBe('likely taken');
    expect(short.links.length).toBe(3);
  });
  it('rng stays in [0,1)', () => {
    const r = makeRng(42);
    for (let i = 0; i < 100; i += 1) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('text to speech helpers', () => {
  it('segments sentences with offsets', () => {
    const text = 'Hello there. How are you?\nFine!';
    const segs = segmentText(text);
    expect(segs.map((s) => s.text)).toEqual(['Hello there.', 'How are you?', 'Fine!']);
    for (const s of segs) expect(text.slice(s.start, s.end)).toBe(s.text);
    expect(segmentAtOffset(segs, 13)).toBe(1);
    expect(segmentAtOffset(segs, 999)).toBe(-1);
  });
  it('clamps and estimates duration', () => {
    expect(clampRate(5)).toBe(2);
    expect(clampRate(Number.NaN)).toBe(0.5);
    expect(estimateSpeakSeconds('', 1)).toBe(0);
    expect(estimateSpeakSeconds(Array(190).fill('w').join(' '), 1)).toBe(60);
  });
  it('round-trips settings through storage', () => {
    const store = new MemoryStorage() as unknown as Storage;
    saveTtsSettings({ voiceURI: 'v', rate: 9, pitch: 1, volume: 0.5 }, store);
    expect(loadTtsSettings(store)).toEqual({ voiceURI: 'v', rate: 2, pitch: 1, volume: 0.5 });
    expect(normalizeTtsSettings('bad')).toEqual({ voiceURI: null, rate: 1, pitch: 1, volume: 1 });
  });
});

describe('writing helpers', () => {
  it('builds draft, continue and rewrite instructions', () => {
    const d = buildDraftInstruction({ genre: 'email', topic: 'x', tone: 'friendly', length: 'short' });
    expect(d).toContain('Tone: friendly.');
    expect(d).toContain('about 120 words');
    expect(buildContinueInstruction('end with a tip')).toContain('Direction: end with a tip.');
    expect(buildRewriteInstruction('grammar')).toMatch(/Fix grammar/);
    expect(buildRewriteInstruction('unknown')).toMatch(/clearer/);
  });
  it('extractive summary keeps original order and limit', () => {
    const text =
      'Cats are pets. Dogs are loyal pets. Pets need care and food. The sky is blue. Pets and owners bond.';
    const s = extractiveSummary(text, 2);
    const sentences = s.split(/(?<=\.)\s+/);
    expect(sentences).toHaveLength(2);
    expect(text.indexOf(sentences[0] ?? '')).toBeLessThan(text.indexOf(sentences[1] ?? ''));
    expect(extractiveSummary('', 3)).toBe('');
  });
});

describe('tool registry', () => {
  it('has 21 unique tools in known groups with SEO copy', () => {
    expect(TOOLS).toHaveLength(21);
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(21);
    const groups = new Set(TOOL_GROUPS.map((g) => g.id));
    for (const t of TOOLS) {
      expect(groups.has(t.group)).toBe(true);
      expect(t.steps.length).toBeGreaterThanOrEqual(3);
      expect(t.faqs.length).toBeGreaterThanOrEqual(3);
      expect(t.description.length).toBeLessThanOrEqual(170);
    }
  });
  it('resolves hrefs and related tools', () => {
    expect(toolHref('word-counter')).toBe('/word-counter/');
    expect(getRelatedTools('word-counter').map((t) => t.slug)).not.toContain('word-counter');
    expect(() => getTool('nope')).toThrow();
  });
});
