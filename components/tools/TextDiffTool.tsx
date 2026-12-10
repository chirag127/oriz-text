'use client';

import { useMemo, useState } from 'react';
import { Actions, Check, CopyButton, SelectField, TextField } from '@/components/tools/shared';
import { compareLines, compareWords, formatUnifiedDiff } from '@/lib/text/diff';
import { cn } from '@/lib/utils';

const LEFT = 'Name: Asha\nCity: Pune\nPlan: Free\nThe quick brown fox jumps.';
const RIGHT = 'Name: Asha\nCity: Bhubaneswar\nPlan: Free\nNewsletter: yes\nThe quick red fox jumps.';

export function TextDiffTool() {
  const [left, setLeft] = useState(LEFT);
  const [right, setRight] = useState(RIGHT);
  const [mode, setMode] = useState('lines');
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [onlyChanges, setOnlyChanges] = useState(false);

  const lines = useMemo(
    () => compareLines(left, right, { ignoreWhitespace, ignoreCase }),
    [left, right, ignoreWhitespace, ignoreCase],
  );
  const words = useMemo(
    () =>
      mode === 'words'
        ? compareWords(left, right, ignoreCase).map((w, pos) => ({ ...w, key: `${pos}:${w.kind}` }))
        : [],
    [mode, left, right, ignoreCase],
  );
  const shown = lines.lines.filter((l) => !onlyChanges || l.kind !== 'equal');
  const unified = formatUnifiedDiff(lines, onlyChanges);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <TextField label="Original text" value={left} onChange={setLeft} rows={9} testId="diff-left" />
        <TextField label="Changed text" value={right} onChange={setRight} rows={9} testId="diff-right" />
      </div>
      <div className="grid gap-4 sm:grid-cols-[12rem_1fr] sm:items-end">
        <SelectField
          label="Compare by"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'lines', label: 'Lines' },
            { value: 'words', label: 'Words' },
          ]}
        />
        <div className="flex flex-wrap gap-4">
          <Check label="Ignore spaces" checked={ignoreWhitespace} onChange={setIgnoreWhitespace} />
          <Check label="Ignore case" checked={ignoreCase} onChange={setIgnoreCase} />
          {mode === 'lines' && (
            <Check label="Show only changes" checked={onlyChanges} onChange={setOnlyChanges} />
          )}
        </div>
      </div>

      <p className="text-sm" role="status" data-testid="diff-summary">
        {lines.added + lines.removed === 0
          ? 'No differences.'
          : `${lines.added} added, ${lines.removed} removed, ${lines.unchanged} unchanged lines.`}
      </p>

      {mode === 'lines' ? (
        <ul className="overflow-x-auto rounded-lg border font-mono text-sm" data-testid="diff-lines">
          {shown.map((line, idx) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: diff rows are positional
              key={idx}
              className={cn(
                'flex gap-2 border-b border-l-4 border-l-transparent px-2 py-1 whitespace-pre-wrap break-all last:border-b-0',
                line.kind === 'add' && 'border-l-emerald-600 bg-emerald-50 dark:bg-emerald-950/40',
                line.kind === 'del' && 'border-l-red-600 bg-red-50 dark:bg-red-950/40',
              )}
            >
              <span className="w-8 shrink-0 text-right text-xs text-muted-foreground" aria-hidden="true">
                {line.leftLine ?? line.rightLine}
              </span>
              <span className="w-3 shrink-0 font-bold" aria-hidden="true">
                {line.kind === 'add' ? '+' : line.kind === 'del' ? '−' : ' '}
              </span>
              <span className="sr-only">
                {line.kind === 'add' ? 'Added: ' : line.kind === 'del' ? 'Removed: ' : 'Same: '}
              </span>
              <span>{line.text === '' ? ' ' : line.text}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border p-3 leading-7 whitespace-pre-wrap" data-testid="diff-words">
          {words.map((w) =>
            w.kind === 'equal' ? (
              <span key={w.key}>{w.text}</span>
            ) : w.kind === 'add' ? (
              <ins
                key={w.key}
                className="rounded bg-emerald-100 text-emerald-900 no-underline dark:bg-emerald-900/50 dark:text-emerald-100"
              >
                {w.text}
              </ins>
            ) : (
              <del
                key={w.key}
                className="rounded bg-red-100 text-red-900 dark:bg-red-900/50 dark:text-red-100"
              >
                {w.text}
              </del>
            ),
          )}
        </p>
      )}
      <Actions>
        <CopyButton text={unified} label="Copy diff (+/-)" />
      </Actions>
    </div>
  );
}
