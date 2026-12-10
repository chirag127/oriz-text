// Writing helper genres, styles, tones and prompt builders migrated from oriz-muse.

export type Genre = 'story' | 'poem' | 'lyrics' | 'blog' | 'essay' | 'email';

export interface GenreDef {
  readonly id: Genre;
  readonly label: string;
  readonly blurb: string;
  readonly system: string;
}

export const GENRES: readonly GenreDef[] = [
  {
    id: 'blog',
    label: 'Article / Blog',
    blurb: 'Structured post with clear headings',
    system:
      'You are a clear, direct blog writer. Write an engaging, scannable post with a strong opening, clear headings and a practical takeaway.',
  },
  {
    id: 'email',
    label: 'Email / Letter',
    blurb: 'Clear, polite message ready to send',
    system:
      'You are an experienced business writer. Write a concise, polite email with a clear subject line and call to action.',
  },
  {
    id: 'essay',
    label: 'Essay',
    blurb: 'Clear thesis and structured argument',
    system:
      'You are a thoughtful essayist. Build a clear thesis, support it with concrete examples, and close cleanly.',
  },
  {
    id: 'story',
    label: 'Short story',
    blurb: 'Vivid scene and narrative arc',
    system:
      'You are a fiction writer. Write vivid prose with concrete sensory detail, clear scene and natural dialogue.',
  },
  {
    id: 'poem',
    label: 'Poem',
    blurb: 'Image-driven verse',
    system: 'You are a poet. Write fresh, image-driven verse with attention to rhythm and line breaks.',
  },
  {
    id: 'lyrics',
    label: 'Song lyrics',
    blurb: 'Verse, chorus and bridge',
    system:
      'You are a songwriter. Write singable lyrics with clear verse, chorus and bridge sections and a memorable hook.',
  },
];

export const STYLES = [
  { id: 'plain', label: 'Plain & clear', hint: 'short everyday words' },
  { id: 'conversational', label: 'Conversational', hint: 'warm, approachable' },
  { id: 'formal', label: 'Formal', hint: 'polished, professional' },
  { id: 'minimalist', label: 'Minimalist', hint: 'spare, concise' },
  { id: 'academic', label: 'Academic', hint: 'precise, structured' },
  { id: 'poetic', label: 'Poetic', hint: 'lyrical, vivid imagery' },
] as const;

export const TONES = [
  'neutral',
  'friendly',
  'persuasive',
  'hopeful',
  'urgent',
  'empathetic',
  'humorous',
  'reflective',
] as const;

export const LENGTHS = [
  { id: 'short', label: 'Short', words: 'about 120 words' },
  { id: 'medium', label: 'Medium', words: 'about 280 words' },
  { id: 'long', label: 'Long', words: 'about 550 words' },
] as const;

export type LengthId = (typeof LENGTHS)[number]['id'];

export interface DraftParams {
  readonly genre: Genre;
  readonly topic: string;
  readonly style?: string;
  readonly tone?: string;
  readonly length?: LengthId;
}

export function buildDraftInstruction(p: DraftParams): string {
  const g = GENRES.find((item) => item.id === p.genre) ?? GENRES[0];
  const len = LENGTHS.find((l) => l.id === p.length)?.words ?? 'about 280 words';
  const parts = [g?.system ?? 'Write clearly.'];
  if (p.style) parts.push(`Style: ${p.style}.`);
  if (p.tone) parts.push(`Tone: ${p.tone}.`);
  parts.push(`Target length: ${len}. Output only the finished draft, with no preamble.`);
  return parts.join(' ');
}

export function buildContinueInstruction(direction?: string): string {
  const parts = [
    'Continue the text seamlessly from where it stops. Match its voice, tense and style. Do not repeat what is already written.',
  ];
  if (direction?.trim()) parts.push(`Direction: ${direction.trim()}.`);
  return parts.join(' ');
}

export function buildRewriteInstruction(mode: string, tone?: string): string {
  const map: Record<string, string> = {
    grammar:
      'Fix grammar, spelling and punctuation while keeping the original voice, meaning and formatting.',
    clearer: 'Rewrite to be clearer, tighter and easier to read while preserving all facts and intent.',
    shorter: 'Shorten this text by roughly half while keeping every key point.',
    formal: 'Rewrite in a formal, professional tone suitable for work or official communication.',
    casual: 'Rewrite in a friendly, casual, everyday tone.',
    plain: 'Rewrite in plain, simple English with short sentences and everyday words. Avoid jargon.',
    bullets: 'Turn this text into concise, parallel bullet points.',
  };
  const base = map[mode] ?? map.clearer ?? 'Rewrite clearly.';
  return tone ? `${base} Target tone: ${tone}.` : base;
}

/** Deterministic offline extractive summary (sentence scoring by term frequency). */
export function extractiveSummary(text: string, maxSentences = 3): string {
  const clean = text.trim();
  if (!clean) return '';
  const sentences =
    typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
      ? [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(clean)]
          .map((s) => s.segment.trim())
          .filter((s) => /[\p{L}\p{N}]/u.test(s))
      : clean.split(/(?<=[.!?।])\s+/).filter(Boolean);
  if (sentences.length <= maxSentences) return sentences.join(' ');

  const freq = new Map<string, number>();
  for (const s of sentences) {
    for (const w of s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []) {
      freq.set(w, (freq.get(w) ?? 0) + 1);
    }
  }
  const scored = sentences.map((s, idx) => {
    const terms = s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
    const score =
      terms.length === 0
        ? 0
        : terms.reduce((sum, w) => sum + (freq.get(w) ?? 0), 0) / Math.sqrt(terms.length) +
          (idx === 0 ? 1.5 : 0);
    return { s, idx, score };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.idx - b.idx)
    .map((item) => item.s)
    .join(' ');
}
