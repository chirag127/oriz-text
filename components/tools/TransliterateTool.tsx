'use client';

import { useMemo, useState } from 'react';
import { Actions, Output, SelectField, TextField } from '@/components/tools/shared';
import { Button } from '@/components/ui/button';
import { INDIC_SCRIPTS, transliterateIndic } from '@/lib/text/transliterate';

const OPTIONS = INDIC_SCRIPTS.map((s) => ({ value: s.id, label: s.label }));

export function TransliterateTool() {
  const [from, setFrom] = useState('itrans');
  const [to, setTo] = useState('devanagari');
  const [text, setText] = useState('namaste bhArata. aap kaise hain?');

  const result = useMemo(() => {
    try {
      return transliterateIndic(text, from, to);
    } catch {
      return '';
    }
  }, [text, from, to]);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <SelectField label="From script" value={from} onChange={setFrom} options={OPTIONS} />
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setFrom(to);
            setTo(from);
            setText(result);
          }}
        >
          Swap
        </Button>
        <SelectField label="To script" value={to} onChange={setTo} options={OPTIONS} />
      </div>
      <TextField
        label="Input"
        value={text}
        onChange={setText}
        rows={5}
        hint={`Example in this script: ${INDIC_SCRIPTS.find((s) => s.id === from)?.sample ?? ''}`}
        testId="translit-input"
      />
      <Actions>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setText(INDIC_SCRIPTS.find((s) => s.id === from)?.sample ?? '')}
        >
          Load example
        </Button>
      </Actions>
      <Output label="Output" text={result} filename="transliterated.txt" testId="translit-output" rows={5} />
    </div>
  );
}
