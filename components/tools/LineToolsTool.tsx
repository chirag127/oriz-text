'use client';

import { useState } from 'react';
import { Actions, Check, InputField, Output, TextField } from '@/components/tools/shared';
import { Button } from '@/components/ui/button';
import {
  addPrefixSuffix,
  dedupeLines,
  numberLines,
  reverseLines,
  shuffleLines,
  sortLines,
} from '@/lib/text/transform';

const SAMPLE = 'item 10\nitem 2\nitem 1\nitem 2\nitem 3';

export function LineToolsTool() {
  const [text, setText] = useState(SAMPLE);
  const [output, setOutput] = useState(SAMPLE);
  const [status, setStatus] = useState('Pick an action to transform the lines.');
  const [numeric, setNumeric] = useState(true);
  const [caseInsensitive, setCaseInsensitive] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');

  const run = (next: string, note: string) => {
    setOutput(next);
    setStatus(note);
  };

  return (
    <div className="grid gap-6">
      <TextField
        label="Lines (one item per line)"
        value={text}
        onChange={setText}
        rows={8}
        testId="line-tools-input"
      />

      <div className="flex flex-wrap gap-4">
        <Check label="Numbers in order (2 before 10)" checked={numeric} onChange={setNumeric} />
        <Check label="Ignore case" checked={caseInsensitive} onChange={setCaseInsensitive} />
        <Check label="Drop empty lines" checked={removeEmpty} onChange={setRemoveEmpty} />
      </div>

      <Actions>
        <Button
          size="sm"
          onClick={() => run(sortLines(text, { numeric, caseInsensitive, removeEmpty }), 'Sorted A to Z.')}
        >
          Sort A–Z
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            run(
              sortLines(text, { numeric, caseInsensitive, removeEmpty, descending: true }),
              'Sorted Z to A.',
            )
          }
        >
          Sort Z–A
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => run(sortLines(text, { byLength: true, removeEmpty }), 'Sorted shortest to longest.')}
        >
          Sort by length
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            const res = dedupeLines(text, { trim: true, caseInsensitive, removeEmpty });
            run(res.text, `Removed ${res.removed} duplicate or empty line${res.removed === 1 ? '' : 's'}.`);
          }}
        >
          Remove duplicates
        </Button>
        <Button size="sm" variant="outline" onClick={() => run(reverseLines(text), 'Reversed line order.')}>
          Reverse
        </Button>
        <Button size="sm" variant="outline" onClick={() => run(shuffleLines(text), 'Shuffled lines.')}>
          Shuffle
        </Button>
        <Button size="sm" variant="outline" onClick={() => run(numberLines(text), 'Added line numbers.')}>
          Number lines
        </Button>
      </Actions>

      <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <InputField label="Prefix" value={prefix} onChange={setPrefix} placeholder="- " />
        <InputField label="Suffix" value={suffix} onChange={setSuffix} placeholder="," />
        <Button
          size="sm"
          variant="outline"
          onClick={() => run(addPrefixSuffix(text, prefix, suffix), 'Applied prefix and suffix.')}
        >
          Add to every line
        </Button>
      </div>

      <p className="text-sm text-muted-foreground" role="status" data-testid="line-tools-status">
        {status}
      </p>

      <Output label="Result" text={output} filename="lines.txt" testId="line-tools-output" rows={8} />
    </div>
  );
}
