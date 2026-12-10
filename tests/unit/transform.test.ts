import { describe, expect, it } from 'vitest';
import {
  addPrefixSuffix,
  CASES,
  camelCase,
  collapseSpaces,
  convertCase,
  dedupeLines,
  fancyText,
  findReplace,
  kebabCase,
  lorem,
  numberLines,
  pascalCase,
  plainPunctuation,
  removeBlankLines,
  reverseChars,
  reverseLines,
  reverseWordOrder,
  sentenceCase,
  shuffleLines,
  slugify,
  snakeCase,
  sortLines,
  stripHtml,
  titleCase,
  trimLines,
  unwrapLines,
  words,
} from '@/lib/text/transform';

describe('words and identifier cases', () => {
  it('splits camelCase, acronyms, digits and separators', () => {
    expect(words('parseHTTPResponse_v2-final')).toEqual(['parse', 'http', 'response', 'v', '2', 'final']);
  });
  it('builds identifier cases', () => {
    expect(camelCase('user profile settings')).toBe('userProfileSettings');
    expect(pascalCase('user profile')).toBe('UserProfile');
    expect(snakeCase('userProfile')).toBe('user_profile');
    expect(kebabCase('User Profile')).toBe('user-profile');
  });
  it('title case keeps small words lower except first and last', () => {
    expect(titleCase('the lord of the rings')).toBe('The Lord of the Rings');
    expect(titleCase('what to look for')).toBe('What to Look For');
  });
  it('sentence case capitalizes sentence starts', () => {
    expect(sentenceCase('HELLO WORLD. how ARE you?')).toBe('Hello world. How are you?');
  });
  it('converts identifier cases per line', () => {
    expect(convertCase('first name\nlast name', 'snake')).toBe('first_name\nlast_name');
    expect(convertCase('Hello', 'upper')).toBe('HELLO');
  });
  it('has 15 unique cases and throws on unknown id', () => {
    expect(new Set(CASES.map((c) => c.id)).size).toBe(15);
    expect(() => convertCase('x', 'nope' as never)).toThrow();
  });
});

describe('line tools', () => {
  it('dedupes and counts removed lines', () => {
    const r = dedupeLines('a\nA\nb\na', { caseInsensitive: true });
    expect(r.text).toBe('a\nb');
    expect(r.removed).toBe(2);
  });
  it('sorts naturally and by length', () => {
    expect(sortLines('item 10\nitem 2\nitem 1', { numeric: true })).toBe('item 1\nitem 2\nitem 10');
    expect(sortLines('ccc\na\nbb', { byLength: true })).toBe('a\nbb\nccc');
    expect(sortLines('a\nb', { descending: true })).toBe('b\na');
  });
  it('reverses, numbers and wraps lines', () => {
    expect(reverseLines('1\n2\n3')).toBe('3\n2\n1');
    expect(numberLines('a\nb')).toBe('1. a\n2. b');
    expect(addPrefixSuffix('a\nb', '- ', ';')).toBe('- a;\n- b;');
  });
  it('shuffle keeps every line', () => {
    const out = shuffleLines('a\nb\nc\nd', () => 0.3);
    expect(out.split('\n').sort()).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('cleaning', () => {
  it('trims, collapses and removes blank lines', () => {
    expect(trimLines('  a  \n b')).toBe('a\nb');
    expect(collapseSpaces('a    b\t\tc')).toBe('a b c');
    expect(removeBlankLines('a\n\n \nb')).toBe('a\nb');
  });
  it('unwraps PDF line breaks and hyphenation, keeps paragraphs', () => {
    expect(unwrapLines('one two\nthree hy-\nphen\n\nnext para')).toBe('one two three hyphen\n\nnext para');
  });
  it('strips HTML and decodes basic entities', () => {
    expect(stripHtml('<p>a &amp; b</p><script>x()</script>')).toBe('a & b\n');
  });
  it('plain punctuation replaces smart chars and zero-width', () => {
    expect(plainPunctuation('“Hi” — it’s…​')).toBe('"Hi" - it\'s...');
  });
});

describe('reverse, slug, find and replace', () => {
  it('reverses graphemes and word order', () => {
    expect(reverseChars('abc')).toBe('cba');
    expect(reverseWordOrder('one two three')).toBe('three two one');
  });
  it('slugifies with accents, ampersand and max length on word boundary', () => {
    expect(slugify('Café & Bakery: Best Recipes!')).toBe('cafe-and-bakery-best-recipes');
    expect(slugify('How to Save Tax on Salary', { maxLength: 14 })).toBe('how-to-save');
    expect(slugify('A B', { separator: '_', lower: false })).toBe('A_B');
  });
  it('plain find replace escapes regex characters', () => {
    expect(findReplace('a.b.c', '.', '-')).toEqual({ text: 'a-b-c', count: 2 });
  });
  it('regex replace supports groups, whole word and case', () => {
    expect(findReplace('98765 43210', '(\\d{5}) (\\d{5})', '$1-$2', { regex: true }).text).toBe(
      '98765-43210',
    );
    expect(
      findReplace('cat category Cat', 'cat', 'dog', { wholeWord: true, caseInsensitive: true }).text,
    ).toBe('dog category dog');
  });
  it('reports invalid regex instead of throwing', () => {
    const r = findReplace('abc', '(', 'x', { regex: true });
    expect(r.error).toBeTruthy();
    expect(r.text).toBe('abc');
  });
});

describe('lorem and fancy text', () => {
  it('generates the requested words with classic opening', () => {
    const out = lorem({ unit: 'words', count: 5, rand: () => 0.5 });
    expect(out.split(' ')).toHaveLength(5);
    expect(out.startsWith('Lorem ipsum')).toBe(true);
  });
  it('generates paragraphs separated by blank lines', () => {
    const out = lorem({ unit: 'paragraphs', count: 2, rand: () => 0.1 });
    expect(out.split('\n\n')).toHaveLength(2);
    expect(out.startsWith('Lorem ipsum dolor sit amet, consectetur adipiscing elit.')).toBe(true);
  });
  it('maps math letters including Unicode holes', () => {
    expect(fancyText('Ab', 'bold')).toBe('𝐀𝐛');
    expect(fancyText('h', 'italic')).toBe('ℎ');
    expect(fancyText('C', 'doubleStruck')).toBe('ℂ');
    expect(fancyText('ab', 'upsideDown')).toBe('qɐ');
    expect(fancyText('A1', 'circled')).toBe('Ⓐ①');
  });
});
