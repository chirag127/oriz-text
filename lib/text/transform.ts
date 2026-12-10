// Pure text transforms (merged from oriz-text and oriz-case). No DOM. Tested in tests/unit/transform.test.ts.

/** Splits any text or identifier into lowercase words (camelCase, snake, kebab, spaces, acronyms, digits). */
export function words(input: string): string[] {
  if (!input) return [];
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-zA-Z])(\d)/g, '$1 $2')
    .replace(/(\d)([a-zA-Z])/g, '$1 $2')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

const cap = (w: string): string => (w ? (w[0] ?? '').toUpperCase() + w.slice(1) : w);

const SMALL_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'if',
  'in',
  'nor',
  'of',
  'on',
  'or',
  'per',
  'the',
  'to',
  'via',
  'vs',
]);

export const camelCase = (s: string): string => {
  const w = words(s);
  return w.length ? (w[0] ?? '') + w.slice(1).map(cap).join('') : '';
};
export const pascalCase = (s: string): string => words(s).map(cap).join('');
export const snakeCase = (s: string): string => words(s).join('_');
export const constantCase = (s: string): string => words(s).join('_').toUpperCase();
export const kebabCase = (s: string): string => words(s).join('-');
export const cobolCase = (s: string): string => words(s).join('-').toUpperCase();
export const dotCase = (s: string): string => words(s).join('.');
export const pathCase = (s: string): string => words(s).join('/');

/** Title Case for headings: small words stay lower unless first or last. Keeps punctuation. */
export function titleCase(s: string): string {
  const parts = s.toLowerCase().split(/(\s+)/);
  const wordIdx = parts.map((p, i) => (/\S/.test(p) ? i : -1)).filter((i) => i >= 0);
  const first = wordIdx[0];
  const last = wordIdx[wordIdx.length - 1];
  return parts
    .map((p, i) => {
      if (!/\S/.test(p)) return p;
      const bare = p.replace(/[^\p{L}\p{N}]/gu, '');
      if (i !== first && i !== last && SMALL_WORDS.has(bare)) return p;
      return p.replace(/\p{L}/u, (c) => c.toUpperCase());
    })
    .join('');
}

/** Sentence case: lower everything, then capitalize the first letter of each sentence. */
export function sentenceCase(s: string): string {
  return s.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase());
}

/** Capitalize the first letter of every word and keep the rest as typed. */
export function capitalizeWords(s: string): string {
  return s.replace(/(^|\s)(\p{L})/gu, (_, sp: string, c: string) => sp + c.toUpperCase());
}

export function alternatingCase(s: string): string {
  let up = false;
  return [...s]
    .map((ch) => {
      if (!/\p{L}/u.test(ch)) return ch;
      up = !up;
      return up ? ch.toUpperCase() : ch.toLowerCase();
    })
    .join('');
}

export function inverseCase(s: string): string {
  return [...s].map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase())).join('');
}

export type CaseId =
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'capitalize'
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'constant'
  | 'kebab'
  | 'cobol'
  | 'dot'
  | 'path'
  | 'alternating'
  | 'inverse';

export interface CaseDef {
  readonly id: CaseId;
  readonly label: string;
  readonly hint: string;
  readonly fn: (s: string) => string;
  /** Identifier cases work per line so a list of names converts one by one. */
  readonly perLine: boolean;
}

export const CASES: readonly CaseDef[] = [
  { id: 'upper', label: 'UPPERCASE', hint: 'All capitals', fn: (s) => s.toUpperCase(), perLine: false },
  { id: 'lower', label: 'lowercase', hint: 'All small letters', fn: (s) => s.toLowerCase(), perLine: false },
  { id: 'title', label: 'Title Case', hint: 'Headings and titles', fn: titleCase, perLine: true },
  { id: 'sentence', label: 'Sentence case', hint: 'Normal prose', fn: sentenceCase, perLine: false },
  {
    id: 'capitalize',
    label: 'Capitalize Each Word',
    hint: 'First letter of every word',
    fn: capitalizeWords,
    perLine: false,
  },
  { id: 'camel', label: 'camelCase', hint: 'JavaScript variables', fn: camelCase, perLine: true },
  { id: 'pascal', label: 'PascalCase', hint: 'Classes and components', fn: pascalCase, perLine: true },
  { id: 'snake', label: 'snake_case', hint: 'Python, SQL', fn: snakeCase, perLine: true },
  { id: 'constant', label: 'CONSTANT_CASE', hint: 'Environment variables', fn: constantCase, perLine: true },
  { id: 'kebab', label: 'kebab-case', hint: 'URLs, CSS, file names', fn: kebabCase, perLine: true },
  { id: 'cobol', label: 'COBOL-CASE', hint: 'HTTP headers', fn: cobolCase, perLine: true },
  { id: 'dot', label: 'dot.case', hint: 'Config keys', fn: dotCase, perLine: true },
  { id: 'path', label: 'path/case', hint: 'File paths, routes', fn: pathCase, perLine: true },
  { id: 'alternating', label: 'aLtErNaTiNg', hint: 'Playful text', fn: alternatingCase, perLine: false },
  { id: 'inverse', label: 'iNVERSE cASE', hint: 'Flip every letter', fn: inverseCase, perLine: false },
];

export function convertCase(input: string, id: CaseId): string {
  const def = CASES.find((c) => c.id === id);
  if (!def) throw new Error(`Unknown case: ${id}`);
  return def.perLine ? input.split(/\r?\n/).map(def.fn).join('\n') : def.fn(input);
}

// --- line tools ---

export interface LineOptions {
  readonly trim?: boolean;
  readonly caseInsensitive?: boolean;
  readonly removeEmpty?: boolean;
}

const splitLines = (s: string): string[] => s.replace(/\r\n?/g, '\n').split('\n');

export function dedupeLines(s: string, opts: LineOptions = {}): { text: string; removed: number } {
  const seen = new Set<string>();
  const out: string[] = [];
  let removed = 0;
  for (const line of splitLines(s)) {
    if (opts.removeEmpty && line.trim() === '') {
      removed += 1;
      continue;
    }
    let key = opts.trim ? line.trim() : line;
    if (opts.caseInsensitive) key = key.toLowerCase();
    if (seen.has(key)) {
      removed += 1;
      continue;
    }
    seen.add(key);
    out.push(line);
  }
  return { text: out.join('\n'), removed };
}

export interface SortOptions extends LineOptions {
  readonly numeric?: boolean;
  readonly descending?: boolean;
  readonly byLength?: boolean;
}

export function sortLines(s: string, opts: SortOptions = {}): string {
  let lines = splitLines(s);
  if (opts.removeEmpty) lines = lines.filter((l) => l.trim() !== '');
  const collator = new Intl.Collator(undefined, {
    numeric: opts.numeric ?? false,
    sensitivity: opts.caseInsensitive ? 'base' : 'variant',
  });
  lines.sort((a, b) =>
    opts.byLength ? a.length - b.length || collator.compare(a, b) : collator.compare(a, b),
  );
  if (opts.descending) lines.reverse();
  return lines.join('\n');
}

export const reverseLines = (s: string): string => splitLines(s).reverse().join('\n');

export function shuffleLines(s: string, rand: () => number = Math.random): string {
  const lines = splitLines(s);
  for (let i = lines.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = lines[i] as string;
    lines[i] = lines[j] as string;
    lines[j] = tmp;
  }
  return lines.join('\n');
}

export function numberLines(s: string, start = 1, separator = '. '): string {
  return splitLines(s)
    .map((l, i) => `${i + start}${separator}${l}`)
    .join('\n');
}

export function addPrefixSuffix(s: string, prefix: string, suffix: string): string {
  return splitLines(s)
    .map((l) => `${prefix}${l}${suffix}`)
    .join('\n');
}

// --- whitespace ---

export const trimLines = (s: string): string =>
  splitLines(s)
    .map((l) => l.trim())
    .join('\n');

export const removeBlankLines = (s: string): string =>
  splitLines(s)
    .filter((l) => l.trim() !== '')
    .join('\n');

export const collapseSpaces = (s: string): string =>
  splitLines(s)
    .map((l) => l.replace(/[ \t ]+/g, ' ').trim())
    .join('\n');

/** Joins hard-wrapped lines inside paragraphs (text copied from PDFs) while keeping blank-line breaks. */
export function unwrapLines(s: string): string {
  return s
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((p) =>
      p
        .replace(/-\n(?=\p{Ll})/gu, '')
        .replace(/\s*\n\s*/g, ' ')
        .trim(),
    )
    .filter(Boolean)
    .join('\n\n');
}

export const stripHtml = (s: string): string =>
  s
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

/** Replaces curly quotes, dashes and ellipses with plain ASCII, and removes zero-width characters. */
export const plainPunctuation = (s: string): string =>
  s
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/…/g, '...')
    .replace(/[​-‍﻿]/g, '');

// --- reverse ---

export const reverseChars = (s: string): string => {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)]
      .map((g) => g.segment)
      .reverse()
      .join('');
  }
  return [...s].reverse().join('');
};

export const reverseWordOrder = (s: string): string =>
  splitLines(s)
    .map((l) => l.split(/(\s+)/).reverse().join(''))
    .join('\n');

// --- slug ---

export interface SlugOptions {
  readonly separator?: string;
  readonly lower?: boolean;
  readonly maxLength?: number;
}

/** ASCII URL slug: accents removed, words joined by the separator. */
export function slugify(input: string, opts: SlugOptions = {}): string {
  const sep = opts.separator ?? '-';
  const ascii = input.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ');
  const parts = ascii
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean);
  let out = parts.join(sep);
  if (opts.lower ?? true) out = out.toLowerCase();
  if (opts.maxLength && out.length > opts.maxLength) {
    out = out.slice(0, opts.maxLength);
    const cut = out.lastIndexOf(sep);
    if (cut > 0) out = out.slice(0, cut);
  }
  return out;
}

// --- find and replace ---

export interface ReplaceOptions {
  readonly regex?: boolean;
  readonly caseInsensitive?: boolean;
  readonly wholeWord?: boolean;
  readonly multiline?: boolean;
}

export interface ReplaceResult {
  readonly text: string;
  readonly count: number;
  readonly error?: string;
}

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Find and replace, plain or regex. In regex mode the replacement supports $1, $<name> and $&. */
export function findReplace(
  s: string,
  find: string,
  replacement: string,
  opts: ReplaceOptions = {},
): ReplaceResult {
  if (find === '') return { text: s, count: 0 };
  let pattern = opts.regex ? find : escapeRe(find);
  if (opts.wholeWord) pattern = `\\b(?:${pattern})\\b`;
  let re: RegExp;
  try {
    re = new RegExp(pattern, `g${opts.caseInsensitive ? 'i' : ''}${opts.multiline ? 'm' : ''}u`);
  } catch (err) {
    return { text: s, count: 0, error: err instanceof Error ? err.message : String(err) };
  }
  const count = [...s.matchAll(re)].filter((m) => m[0] !== '' || opts.regex).length;
  const text = opts.regex ? s.replace(re, replacement) : s.replace(re, () => replacement);
  return { text, count };
}

// --- lorem ipsum ---

const LOREM =
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(
    ' ',
  );
const CLASSIC = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit';

export type LoremUnit = 'paragraphs' | 'sentences' | 'words';

export interface LoremOptions {
  readonly unit?: LoremUnit;
  readonly count?: number;
  readonly startClassic?: boolean;
  readonly rand?: () => number;
}

export function lorem(opts: LoremOptions = {}): string {
  const unit = opts.unit ?? 'paragraphs';
  const n = Math.max(1, Math.min(500, Math.floor(opts.count ?? 3)));
  const rand = opts.rand ?? Math.random;
  const pick = (): string => LOREM[Math.floor(rand() * LOREM.length)] ?? 'lorem';
  const sentence = (): string => {
    const len = 6 + Math.floor(rand() * 10);
    const ws = Array.from({ length: len }, pick);
    if (len > 8) {
      const at = 3 + Math.floor(rand() * (len - 5));
      ws[at] = `${ws[at]},`;
    }
    return `${cap(ws.join(' '))}.`;
  };
  const paragraph = (): string => Array.from({ length: 3 + Math.floor(rand() * 4) }, sentence).join(' ');

  if (unit === 'words') {
    const ws = Array.from({ length: n }, pick);
    if (opts.startClassic !== false) {
      const classic = CLASSIC.replace(',', '').toLowerCase().split(' ');
      for (let i = 0; i < Math.min(n, classic.length); i += 1) ws[i] = classic[i] as string;
    }
    return cap(ws.join(' '));
  }
  const out =
    unit === 'sentences'
      ? Array.from({ length: n }, sentence).join(' ')
      : Array.from({ length: n }, paragraph).join('\n\n');
  return opts.startClassic === false ? out : out.replace(/^[^.]*\./, `${CLASSIC}.`);
}

// --- Unicode text styles (social bios) ---

const STYLE_OFFSETS = {
  bold: { upper: 0x1d400, lower: 0x1d41a, digit: 0x1d7ce },
  italic: { upper: 0x1d434, lower: 0x1d44e, digit: null },
  boldItalic: { upper: 0x1d468, lower: 0x1d482, digit: null },
  script: { upper: 0x1d4d0, lower: 0x1d4ea, digit: null },
  monospace: { upper: 0x1d670, lower: 0x1d68a, digit: 0x1d7f6 },
  doubleStruck: { upper: 0x1d538, lower: 0x1d552, digit: 0x1d7d8 },
  sans: { upper: 0x1d5a0, lower: 0x1d5ba, digit: 0x1d7e2 },
  sansBold: { upper: 0x1d5d4, lower: 0x1d5ee, digit: 0x1d7ec },
} as const;

export type FancyStyle =
  | keyof typeof STYLE_OFFSETS
  | 'circled'
  | 'smallCaps'
  | 'strike'
  | 'underline'
  | 'upsideDown';

// Letters that Unicode keeps outside the math blocks (the "holes").
const HOLES: Record<number, number> = {
  119893: 0x210e,
  119965: 0x212c,
  119968: 0x2130,
  119969: 0x2131,
  119971: 0x210b,
  119972: 0x2110,
  119975: 0x2112,
  119976: 0x2133,
  119981: 0x211b,
  120122: 0x2102,
  120127: 0x210d,
  120133: 0x2115,
  120135: 0x2119,
  120136: 0x211a,
  120137: 0x211d,
  120145: 0x2124,
};

const SMALL_CAPS = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ';
const UPSIDE: Record<string, string> = {
  a: 'ɐ',
  b: 'q',
  c: 'ɔ',
  d: 'p',
  e: 'ǝ',
  f: 'ɟ',
  g: 'ƃ',
  h: 'ɥ',
  i: 'ᴉ',
  j: 'ɾ',
  k: 'ʞ',
  l: 'l',
  m: 'ɯ',
  n: 'u',
  o: 'o',
  p: 'd',
  q: 'b',
  r: 'ɹ',
  s: 's',
  t: 'ʇ',
  u: 'n',
  v: 'ʌ',
  w: 'ʍ',
  x: 'x',
  y: 'ʎ',
  z: 'z',
  '.': '˙',
  ',': "'",
  '?': '¿',
  '!': '¡',
  "'": ',',
  '(': ')',
  ')': '(',
};

export function fancyText(s: string, style: FancyStyle): string {
  if (style === 'strike' || style === 'underline') {
    const mark = style === 'strike' ? '̶' : '̲';
    return [...s].map((c) => (/\s/.test(c) ? c : c + mark)).join('');
  }
  if (style === 'upsideDown') {
    return [...s.toLowerCase()]
      .map((c) => UPSIDE[c] ?? c)
      .reverse()
      .join('');
  }
  if (style === 'smallCaps') {
    return [...s]
      .map((c) => (/[a-z]/i.test(c) ? (SMALL_CAPS[c.toLowerCase().charCodeAt(0) - 97] ?? c) : c))
      .join('');
  }
  if (style === 'circled') {
    return [...s]
      .map((c) => {
        const code = c.charCodeAt(0);
        if (c >= 'A' && c <= 'Z') return String.fromCodePoint(0x24b6 + code - 65);
        if (c >= 'a' && c <= 'z') return String.fromCodePoint(0x24d0 + code - 97);
        if (c >= '1' && c <= '9') return String.fromCodePoint(0x2460 + code - 49);
        if (c === '0') return '⓪';
        return c;
      })
      .join('');
  }
  const o = STYLE_OFFSETS[style];
  return [...s]
    .map((c) => {
      const code = c.charCodeAt(0);
      let cp: number | null = null;
      if (c >= 'A' && c <= 'Z') cp = o.upper + code - 65;
      else if (c >= 'a' && c <= 'z') cp = o.lower + code - 97;
      else if (c >= '0' && c <= '9' && o.digit !== null) cp = o.digit + code - 48;
      if (cp === null) return c;
      return String.fromCodePoint(HOLES[cp] ?? cp);
    })
    .join('');
}

export const FANCY_STYLES: readonly { id: FancyStyle; label: string }[] = [
  { id: 'bold', label: 'Bold' },
  { id: 'italic', label: 'Italic' },
  { id: 'boldItalic', label: 'Bold italic' },
  { id: 'script', label: 'Script' },
  { id: 'monospace', label: 'Monospace' },
  { id: 'doubleStruck', label: 'Double struck' },
  { id: 'sans', label: 'Sans serif' },
  { id: 'sansBold', label: 'Sans serif bold' },
  { id: 'circled', label: 'Circled' },
  { id: 'smallCaps', label: 'Small caps' },
  { id: 'strike', label: 'Strikethrough' },
  { id: 'underline', label: 'Underline' },
  { id: 'upsideDown', label: 'Upside down' },
];
