// Zero-dependency Unicode character inspector.

export interface UnicodeCharInfo {
  readonly char: string;
  readonly codePoint: string;
  readonly decimal: number;
  readonly utf8Hex: string;
  readonly htmlEntity: string;
  readonly jsEscape: string;
  readonly invisible: boolean;
}

const INVISIBLE_RE = /^[\p{Cf}\p{Cc}​-‏﻿­]$/u;

export function inspectUnicode(text: string, limit = 160): UnicodeCharInfo[] {
  const enc = new TextEncoder();
  return [...text].slice(0, limit).map((char) => {
    const cp = char.codePointAt(0) ?? 0;
    const hex = cp.toString(16).toUpperCase().padStart(4, '0');
    const utf8Hex = [...enc.encode(char)].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
    const jsEscape = cp <= 0xffff ? `\\u${hex}` : `\\u{${hex}}`;
    return {
      char,
      codePoint: `U+${hex}`,
      decimal: cp,
      utf8Hex,
      htmlEntity: `&#x${hex};`,
      jsEscape,
      invisible: INVISIBLE_RE.test(char),
    };
  });
}
