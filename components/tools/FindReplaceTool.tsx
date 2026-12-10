'use client';

import { useMemo, useState } from 'react';
import { Check, InputField, Output, TextField } from '@/components/tools/shared';
import { Alert } from '@/components/ui/alert';
import { findReplace } from '@/lib/text/transform';

const SAMPLE = 'Call 98765 43210 or 91234 56789 before 5 pm.\nEmail: hello@example.com';

export function FindReplaceTool() {
  const [text, setText] = useState(SAMPLE);
  const [find, setFind] = useState('(\\d{5}) (\\d{5})');
  const [replace, setReplace] = useState('$1-$2');
  const [regex, setRegex] = useState(true);
  const [caseInsensitive, setCaseInsensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [multiline, setMultiline] = useState(false);

  const result = useMemo(
    () => findReplace(text, find, replace, { regex, caseInsensitive, wholeWord, multiline }),
    [text, find, replace, regex, caseInsensitive, wholeWord, multiline],
  );

  return (
    <div className="grid gap-6">
      <TextField label="Text" value={text} onChange={setText} rows={7} testId="find-input" />
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField label="Find" value={find} onChange={setFind} placeholder="word or pattern" />
        <InputField
          label="Replace with"
          value={replace}
          onChange={setReplace}
          placeholder="leave empty to delete"
        />
      </div>
      <div className="flex flex-wrap gap-4">
        <Check label="Regular expression" checked={regex} onChange={setRegex} />
        <Check label="Ignore case" checked={caseInsensitive} onChange={setCaseInsensitive} />
        <Check label="Whole words only" checked={wholeWord} onChange={setWholeWord} />
        <Check label="Multiline (^ and $ per line)" checked={multiline} onChange={setMultiline} />
      </div>
      {result.error ? (
        <Alert variant="destructive">Invalid pattern: {result.error}</Alert>
      ) : (
        <p className="text-sm text-muted-foreground" role="status" data-testid="find-count">
          {result.count} match{result.count === 1 ? '' : 'es'} replaced.
        </p>
      )}
      <Output label="Result" text={result.text} filename="replaced.txt" testId="find-output" rows={7} />
    </div>
  );
}
