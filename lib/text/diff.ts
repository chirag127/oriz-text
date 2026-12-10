// Line and word diff helpers built on the `diff` package (Myers algorithm).
import { diffLines as myersDiffLines, diffWords as myersDiffWords } from 'diff';

export type DiffKind = 'equal' | 'add' | 'del';

export interface DiffLine {
  readonly kind: DiffKind;
  readonly text: string;
  readonly leftLine: number | null;
  readonly rightLine: number | null;
}

export interface DiffResult {
  readonly lines: readonly DiffLine[];
  readonly added: number;
  readonly removed: number;
  readonly unchanged: number;
}

export interface WordSpan {
  readonly kind: DiffKind;
  readonly text: string;
}

export function compareLines(
  leftText: string,
  rightText: string,
  opts: { readonly ignoreWhitespace?: boolean; readonly ignoreCase?: boolean } = {},
): DiffResult {
  const left = leftText.replace(/\r\n?/g, '\n');
  const right = rightText.replace(/\r\n?/g, '\n');
  const norm = (s: string) => (opts.ignoreCase ? s.toLowerCase() : s);
  const origLeft = left.split('\n');
  const origRight = right.split('\n');
  // jsdiff treats a last line without "\n" as different from the same line with one; end both inputs alike.
  const withEol = (s: string) => (s === '' ? '' : `${s}\n`);
  const changes = myersDiffLines(withEol(norm(left)), withEol(norm(right)), {
    ignoreWhitespace: opts.ignoreWhitespace ?? false,
  });

  const lines: DiffLine[] = [];
  let leftNum = 1;
  let rightNum = 1;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  for (const part of changes) {
    const raw = part.value.endsWith('\n') ? part.value.slice(0, -1).split('\n') : part.value.split('\n');
    for (const _ of raw) {
      if (part.added) {
        const text = origRight[rightNum - 1] ?? _;
        lines.push({ kind: 'add', text, leftLine: null, rightLine: rightNum });
        rightNum += 1;
        added += 1;
      } else if (part.removed) {
        const text = origLeft[leftNum - 1] ?? _;
        lines.push({ kind: 'del', text, leftLine: leftNum, rightLine: null });
        leftNum += 1;
        removed += 1;
      } else {
        const text = origRight[rightNum - 1] ?? _;
        lines.push({ kind: 'equal', text, leftLine: leftNum, rightLine: rightNum });
        leftNum += 1;
        rightNum += 1;
        unchanged += 1;
      }
    }
  }

  return { lines, added, removed, unchanged };
}

export function compareWords(leftText: string, rightText: string, ignoreCase = false): WordSpan[] {
  return myersDiffWords(leftText, rightText, { ignoreCase }).map((p) => ({
    kind: p.added ? 'add' : p.removed ? 'del' : 'equal',
    text: p.value,
  }));
}

export function formatUnifiedDiff(result: DiffResult, onlyChanges = false): string {
  return result.lines
    .filter((l) => !onlyChanges || l.kind !== 'equal')
    .map((l) => `${l.kind === 'add' ? '+' : l.kind === 'del' ? '-' : ' '} ${l.text}`)
    .join('\n');
}
