'use client';

import { useMemo, useState } from 'react';
import { Actions, Output, TextField } from '@/components/tools/shared';
import { Button } from '@/components/ui/button';
import { CASES, type CaseId, convertCase } from '@/lib/text/transform';

const SAMPLE = 'parse HTTP response v2\nuser profile settings';

export function CaseConverterTool() {
  const [text, setText] = useState(SAMPLE);
  const [selected, setSelected] = useState<CaseId>('camel');

  const result = useMemo(() => convertCase(text, selected), [text, selected]);
  const active = CASES.find((c) => c.id === selected) ?? CASES[0];

  return (
    <div className="grid gap-6">
      <TextField
        label="Input text"
        value={text}
        onChange={setText}
        rows={6}
        placeholder="Paste a heading, sentence or list of identifiers..."
        hint="Code styles (camelCase, snake_case, kebab-case) convert each line independently."
        testId="case-input"
      />

      <div className="space-y-2">
        <p className="text-sm font-medium">Choose a case</p>
        <div className="flex flex-wrap gap-2">
          {CASES.map((c) => (
            <Button
              key={c.id}
              size="sm"
              variant={c.id === selected ? 'default' : 'outline'}
              onClick={() => setSelected(c.id)}
              title={c.hint}
            >
              {c.label}
            </Button>
          ))}
        </div>
        {active && <p className="text-xs text-muted-foreground">{active.hint}</p>}
      </div>

      <Output
        label={`Result (${active?.label ?? selected})`}
        text={result}
        filename={`text-${selected}.txt`}
        testId="case-output"
        rows={6}
      />
      <Actions>
        <Button variant="ghost" size="sm" onClick={() => setText(result)} disabled={!result}>
          Move result back to input
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setText('')}>
          Clear
        </Button>
      </Actions>
    </div>
  );
}
