'use client';

import { useMemo, useState } from 'react';
import { CopyButton, TextField } from '@/components/tools/shared';
import { FANCY_STYLES, fancyText, reverseChars, reverseWordOrder } from '@/lib/text/transform';

export function FancyTextTool() {
  const [text, setText] = useState('Oriz Text 2026');

  const rows = useMemo(
    () => [
      ...FANCY_STYLES.map((s) => ({ id: s.id, label: s.label, value: fancyText(text, s.id) })),
      { id: 'reverse', label: 'Reversed letters', value: reverseChars(text) },
      { id: 'reverseWords', label: 'Reversed word order', value: reverseWordOrder(text) },
    ],
    [text],
  );

  return (
    <div className="grid gap-6">
      <TextField label="Your text" value={text} onChange={setText} rows={3} testId="fancy-input" />
      <p className="text-xs text-muted-foreground">
        Styled Unicode letters may not be read correctly by screen readers. Use them only for short
        decoration.
      </p>
      <ul className="divide-y rounded-lg border" data-testid="fancy-list">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{row.label}</p>
              <p className="break-all text-lg">{row.value || '—'}</p>
            </div>
            <CopyButton text={row.value} label={`Copy ${row.label.toLowerCase()}`} />
          </li>
        ))}
      </ul>
    </div>
  );
}
