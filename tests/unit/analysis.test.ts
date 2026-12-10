import { describe, expect, it } from 'vitest';
import { compareLines, compareWords, formatUnifiedDiff } from '@/lib/text/diff';
import { headlineIdeas } from '@/lib/text/headlines';
import { detectLanguageOffline } from '@/lib/text/language';
import { docStats, exportHtmlDocument, extractToc, headingSlug } from '@/lib/text/markdown';
import { fleschBand, formatMinutes, readability, textStats, topWords } from '@/lib/text/stats';
import { INDIC_SCRIPTS, transliterateIndic } from '@/lib/text/transliterate';
import { inspectUnicode } from '@/lib/text/unicode';

describe('textStats', () => {
  it('counts words, sentences, paragraphs and lines', () => {
    const s = textStats('Hello world. This is a test!\n\nNew paragraph here.');
    expect(s.words).toBe(9);
    expect(s.sentences).toBe(3);
    expect(s.paragraphs).toBe(2);
    expect(s.lines).toBe(3);
  });
  it('counts Indic graphemes and words', () => {
    const s = textStats('नमस्ते भारत');
    expect(s.words).toBe(2);
    expect(s.bytes).toBeGreaterThan(s.characters);
  });
  it('handles empty text', () => {
    const s = textStats('');
    expect([s.words, s.characters, s.lines, s.sentences]).toEqual([0, 0, 0, 0]);
  });
  it('formats minutes', () => {
    expect(formatMinutes(0)).toBe('0 min');
    expect(formatMinutes(0.5)).toBe('30 sec');
    expect(formatMinutes(2.5)).toBe('2 min 30 sec');
  });
  it('ranks top words without stop words', () => {
    const top = topWords('the cat and the cat and a dog');
    expect(top[0]).toMatchObject({ word: 'cat', count: 2 });
    expect(top.find((t) => t.word === 'the')).toBeUndefined();
  });
});

describe('readability', () => {
  it('returns null for no English words', () => {
    expect(readability('')).toBeNull();
    expect(readability('१२३')).toBeNull();
  });
  it('scores simple text as easy and bounds 0-100', () => {
    const r = readability('The cat sat on the mat. The dog ran to the park. We had fun.');
    expect(r).not.toBeNull();
    expect(r?.fleschEase).toBeGreaterThan(80);
    expect(r?.fleschEase).toBeLessThanOrEqual(100);
    expect(r?.sentences).toBe(3);
  });
  it('maps Flesch bands', () => {
    expect(fleschBand(95)).toMatch(/Very easy/);
    expect(fleschBand(10)).toMatch(/Very difficult/);
  });
});

describe('diff', () => {
  it('finds added and removed lines with line numbers', () => {
    const r = compareLines('a\nb\nc', 'a\nB\nc\nd');
    expect(r.added).toBe(2);
    expect(r.removed).toBe(1);
    expect(r.unchanged).toBe(2);
    expect(formatUnifiedDiff(r, true)).toBe('- b\n+ B\n+ d');
  });
  it('ignores case and keeps original text', () => {
    const r = compareLines('Hello', 'hello', { ignoreCase: true });
    expect(r.added + r.removed).toBe(0);
    expect(r.lines[0]?.text).toBe('hello');
  });
  it('diffs words', () => {
    const spans = compareWords('quick brown fox', 'quick red fox');
    expect(spans.filter((s) => s.kind === 'del').map((s) => s.text.trim())).toContain('brown');
    expect(spans.filter((s) => s.kind === 'add').map((s) => s.text.trim())).toContain('red');
  });
});

describe('markdown helpers', () => {
  it('dedupes heading slugs', () => {
    const seen = new Map<string, number>();
    expect(headingSlug('Hello World!', seen)).toBe('hello-world');
    expect(headingSlug('Hello World', seen)).toBe('hello-world-1');
  });
  it('extracts TOC and skips fenced code', () => {
    const toc = extractToc('# One\n```\n# not\n```\n## Two');
    expect(toc.map((t) => [t.level, t.text])).toEqual([
      [1, 'One'],
      [2, 'Two'],
    ]);
  });
  it('computes doc stats and escapes export title', () => {
    expect(docStats('one two three')).toMatchObject({ words: 3, readingMinutes: 1 });
    expect(exportHtmlDocument('<x>', '<p>hi</p>')).toContain('<title>&lt;x&gt;</title>');
  });
});

describe('language and scripts', () => {
  it('detects Hindi and English offline', () => {
    expect(
      detectLanguageOffline('यह उपकरण पूरी तरह आपके ब्राउज़र में चलता है और आपका डेटा कहीं नहीं भेजा जाता।')[0]?.iso1,
    ).toBe('hi');
    expect(
      detectLanguageOffline(
        'This language detector runs offline in your browser without sending any text.',
      )[0]?.iso1,
    ).toBe('en');
    expect(detectLanguageOffline('short')).toEqual([]);
  });
  it('transliterates ITRANS to Devanagari and back', () => {
    expect(transliterateIndic('namaste', 'itrans', 'devanagari')).toBe('नमस्ते');
    expect(transliterateIndic('नमस्ते', 'devanagari', 'iast')).toBe('namaste');
    expect(transliterateIndic('x', 'tamil', 'tamil')).toBe('x');
    expect(INDIC_SCRIPTS.length).toBe(12);
  });
  it('inspects code points and flags invisible characters', () => {
    const info = inspectUnicode('a​😀');
    expect(info.map((c) => c.codePoint)).toEqual(['U+0061', 'U+200B', 'U+1F600']);
    expect(info[1]?.invisible).toBe(true);
    expect(info[2]?.utf8Hex).toBe('F0 9F 98 80');
    expect(info[2]?.jsEscape).toBe('\\u{1F600}');
  });
});

describe('headline templates', () => {
  it('fills the topic and checks SEO title length', () => {
    const ideas = headlineIdeas('how to save tax on salary', 2026);
    expect(ideas).toHaveLength(15);
    expect(ideas[0]?.text).toBe('How to save tax on salary: A Step-by-Step Guide');
    expect(ideas[2]?.text).toBe('Save Tax On Salary in 2026: What You Need to Know');
    expect(ideas.every((i) => i.fitsSeoTitle === i.length <= 60)).toBe(true);
    expect(headlineIdeas('   ')).toEqual([]);
  });
});
