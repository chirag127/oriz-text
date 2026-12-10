'use client';

import { useMemo, useState } from 'react';
import { Check, InputField, Output, SelectField, TextField } from '@/components/tools/shared';
import { slugify } from '@/lib/text/transform';

const SAMPLE = 'How to Save Tax on Salary in 2026?\nCafé & Bakery: Best Recipes\nWhat is GST? A Simple Guide';

export function SlugGeneratorTool() {
  const [text, setText] = useState(SAMPLE);
  const [separator, setSeparator] = useState('-');
  const [lower, setLower] = useState(true);
  const [maxLength, setMaxLength] = useState('60');

  const result = useMemo(() => {
    const max = Number(maxLength);
    return text
      .split(/\r?\n/)
      .map((line) => slugify(line, { separator, lower, maxLength: max > 0 ? max : undefined }))
      .join('\n');
  }, [text, separator, lower, maxLength]);

  return (
    <div className="grid gap-6">
      <TextField label="Titles (one per line)" value={text} onChange={setText} rows={6} testId="slug-input" />
      <div className="grid gap-4 sm:grid-cols-3 sm:items-end">
        <SelectField
          label="Separator"
          value={separator}
          onChange={setSeparator}
          options={[
            { value: '-', label: 'Hyphen (-)' },
            { value: '_', label: 'Underscore (_)' },
            { value: '.', label: 'Dot (.)' },
          ]}
        />
        <InputField
          label="Maximum length (0 = none)"
          type="number"
          min={0}
          value={maxLength}
          onChange={setMaxLength}
        />
        <Check label="Lowercase" checked={lower} onChange={setLower} />
      </div>
      <Output label="Slugs" text={result} filename="slugs.txt" testId="slug-output" rows={6} />
    </div>
  );
}
