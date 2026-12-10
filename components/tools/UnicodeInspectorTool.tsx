'use client';

import { useMemo, useState } from 'react';
import { Actions, TextField } from '@/components/tools/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { inspectUnicode } from '@/lib/text/unicode';

const SAMPLE = 'Namaste नमस्ते​ ₹1,000';

export function UnicodeInspectorTool() {
  const [text, setText] = useState(SAMPLE);
  const chars = useMemo(() => inspectUnicode(text, 200), [text]);
  const hiddenCount = useMemo(() => chars.filter((c) => c.invisible).length, [chars]);

  return (
    <div className="grid gap-6">
      <TextField
        label="Text to inspect"
        value={text}
        onChange={setText}
        rows={4}
        placeholder="Paste text to see Unicode code points and hidden characters..."
        hint="Shows up to the first 200 code points."
        testId="unicode-input"
      />
      <Actions>
        <Button variant="outline" size="sm" onClick={() => setText(SAMPLE)}>
          Load sample (has zero-width space)
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setText('')}>
          Clear
        </Button>
        {hiddenCount > 0 && (
          <Badge variant="destructive" data-testid="unicode-hidden-badge">
            {hiddenCount} invisible character{hiddenCount === 1 ? '' : 's'} found
          </Badge>
        )}
      </Actions>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Char</th>
              <th className="px-3 py-2">Code point</th>
              <th className="px-3 py-2">Decimal</th>
              <th className="px-3 py-2">UTF-8 bytes</th>
              <th className="px-3 py-2">HTML entity</th>
              <th className="px-3 py-2">JS escape</th>
            </tr>
          </thead>
          <tbody className="divide-y font-mono text-xs" data-testid="unicode-table">
            {chars.map((c, idx) => (
              <tr
                // biome-ignore lint/suspicious/noArrayIndexKey: ordered character positions
                key={`${idx}-${c.codePoint}`}
                className={c.invisible ? 'bg-destructive/10' : undefined}
              >
                <td className="px-3 py-1.5 text-sm font-sans">
                  {c.invisible ? <Badge variant="outline">hidden</Badge> : c.char === ' ' ? '␣' : c.char}
                </td>
                <td className="px-3 py-1.5">{c.codePoint}</td>
                <td className="px-3 py-1.5">{c.decimal}</td>
                <td className="px-3 py-1.5">{c.utf8Hex}</td>
                <td className="px-3 py-1.5">{c.htmlEntity}</td>
                <td className="px-3 py-1.5">{c.jsEscape}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
