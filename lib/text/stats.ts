// Text statistics, keyword density, and readability formulas (deterministic, offline).
import { automatedReadability } from 'automated-readability';
import { colemanLiau } from 'coleman-liau';
import { flesch } from 'flesch';
import { fleschKincaid } from 'flesch-kincaid';
import { gunningFog } from 'gunning-fog';
import { smogFormula } from 'smog-formula';
import { syllable } from 'syllable';

export const READING_WPM = 200;
export const SPEAKING_WPM = 130;

export interface TextStats {
  readonly characters: number;
  readonly charactersNoSpaces: number;
  readonly words: number;
  readonly uniqueWords: number;
  readonly sentences: number;
  readonly paragraphs: number;
  readonly lines: number;
  readonly bytes: number;
  readonly readingMinutes: number;
  readonly speakingMinutes: number;
  readonly avgWordLength: number;
  readonly avgSentenceLength: number;
}

export interface WordFreq {
  readonly word: string;
  readonly count: number;
  readonly share: number;
}

export interface ReadabilityReport {
  readonly words: number;
  readonly sentences: number;
  readonly syllables: number;
  readonly polysyllabicWords: number;
  readonly fleschEase: number;
  readonly fleschLabel: string;
  readonly fleschKincaidGrade: number;
  readonly gunningFog: number;
  readonly smog: number;
  readonly colemanLiau: number;
  readonly ari: number;
  readonly consensusGrade: number;
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'but',
  'by',
  'for',
  'from',
  'had',
  'has',
  'have',
  'he',
  'her',
  'his',
  'i',
  'in',
  'is',
  'it',
  'its',
  'of',
  'on',
  'or',
  'our',
  'she',
  'that',
  'the',
  'their',
  'them',
  'they',
  'this',
  'to',
  'was',
  'we',
  'were',
  'will',
  'with',
  'you',
  'your',
]);

function extractWords(text: string): string[] {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    return [...new Intl.Segmenter('en', { granularity: 'word' }).segment(text)]
      .filter((s) => s.isWordLike)
      .map((s) => s.segment);
  }
  return text.split(/\s+/u).filter((w) => /[\p{L}\p{N}]/u.test(w));
}

function countSentences(text: string): number {
  if (!text.trim()) return 0;
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const n = [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)].filter((s) =>
      /[\p{L}\p{N}]/u.test(s.segment),
    ).length;
    return n;
  }
  return text.split(/[.!?।]+\s*/u).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
}

export function textStats(text: string): TextStats {
  let characters: number;
  let charactersNoSpaces: number;
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const graphemes = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)];
    characters = graphemes.length;
    charactersNoSpaces = graphemes.filter((g) => !/^\s+$/u.test(g.segment)).length;
  } else {
    const chars = Array.from(text);
    characters = chars.length;
    charactersNoSpaces = chars.filter((c) => !/\s/u.test(c)).length;
  }

  const wordList = extractWords(text);
  const words = wordList.length;
  const uniqueWords = new Set(wordList.map((w) => w.toLowerCase())).size;
  const sentences = countSentences(text);
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim() !== '').length;
  const lines = text === '' ? 0 : text.split(/\r\n|\r|\n/).length;
  const bytes = new TextEncoder().encode(text).length;
  const totalWordChars = wordList.reduce((acc, w) => acc + [...w].length, 0);

  return {
    characters,
    charactersNoSpaces,
    words,
    uniqueWords,
    sentences,
    paragraphs,
    lines,
    bytes,
    readingMinutes: words / READING_WPM,
    speakingMinutes: words / SPEAKING_WPM,
    avgWordLength: words ? totalWordChars / words : 0,
    avgSentenceLength: sentences ? words / sentences : 0,
  };
}

export function topWords(text: string, limit = 12, excludeStopWords = true): WordFreq[] {
  const wordList = extractWords(text)
    .map((w) => w.toLowerCase())
    .filter((w) => w.length > 1 && (!excludeStopWords || !STOP_WORDS.has(w)));
  if (wordList.length === 0) return [];
  const freq = new Map<string, number>();
  for (const w of wordList) freq.set(w, (freq.get(w) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count, share: (count / wordList.length) * 100 }));
}

export function formatMinutes(minutes: number): string {
  if (minutes <= 0) return '0 min';
  const seconds = Math.round(minutes * 60);
  if (seconds < 60) return `${seconds} sec`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `${m} min` : `${m} min ${s} sec`;
}

export function fleschBand(score: number): string {
  if (score >= 90) return 'Very easy (Grade 5)';
  if (score >= 80) return 'Easy (Grade 6)';
  if (score >= 70) return 'Fairly easy (Grade 7)';
  if (score >= 60) return 'Standard plain English (Grades 8–9)';
  if (score >= 50) return 'Fairly difficult (Grades 10–12)';
  if (score >= 30) return 'Difficult (College)';
  return 'Very difficult (Graduate / technical)';
}

const round1 = (n: number): number => (Number.isFinite(n) ? Math.round(n * 10) / 10 : 0);

/** Computes six standard English readability indices. Returns null when text has no words. */
export function readability(text: string): ReadabilityReport | null {
  const wordList = extractWords(text).filter((w) => /[a-zA-Z]/.test(w));
  if (wordList.length === 0) return null;
  const sentences = Math.max(1, countSentences(text));
  const words = wordList.length;
  let syllables = 0;
  let polysyllabicWords = 0;
  let letters = 0;
  for (const w of wordList) {
    const syl = Math.max(1, syllable(w));
    syllables += syl;
    if (syl >= 3) polysyllabicWords += 1;
    letters += w.replace(/[^a-zA-Z0-9]/g, '').length;
  }

  const fleschEase = round1(
    Math.max(0, Math.min(100, flesch({ sentence: sentences, word: words, syllable: syllables }))),
  );
  const fleschKincaidGrade = round1(
    Math.max(0, fleschKincaid({ sentence: sentences, word: words, syllable: syllables })),
  );
  const fog = round1(
    Math.max(0, gunningFog({ sentence: sentences, word: words, complexPolysillabicWord: polysyllabicWords })),
  );
  const smog = round1(Math.max(0, smogFormula({ sentence: sentences, polysillabicWord: polysyllabicWords })));
  const cl = round1(Math.max(0, colemanLiau({ sentence: sentences, word: words, letter: letters })));
  const ari = round1(
    Math.max(0, automatedReadability({ sentence: sentences, word: words, character: letters })),
  );
  const consensusGrade = round1((fleschKincaidGrade + fog + smog + cl + ari) / 5);

  return {
    words,
    sentences,
    syllables,
    polysyllabicWords,
    fleschEase,
    fleschLabel: fleschBand(fleschEase),
    fleschKincaidGrade,
    gunningFog: fog,
    smog,
    colemanLiau: cl,
    ari,
    consensusGrade,
  };
}
