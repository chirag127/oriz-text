'use client';

import { useState } from 'react';
import { Actions, Check, InputField, Output, SelectField } from '@/components/tools/shared';
import { Button } from '@/components/ui/button';
import { type LoremUnit, lorem } from '@/lib/text/transform';

export function LoremTool() {
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState('3');
  const [classic, setClassic] = useState(true);
  const [seed, setSeed] = useState(0);
  const [text, setText] = useState(() => lorem({ unit: 'paragraphs', count: 3, rand: mulberry(0) }));

  const generate = (nextSeed = seed + 1) => {
    setSeed(nextSeed);
    setText(lorem({ unit, count: Number(count) || 1, startClassic: classic, rand: mulberry(nextSeed) }));
  };

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-3 sm:items-end">
        <SelectField
          label="Unit"
          value={unit}
          onChange={(v) => setUnit(v as LoremUnit)}
          options={[
            { value: 'paragraphs', label: 'Paragraphs' },
            { value: 'sentences', label: 'Sentences' },
            { value: 'words', label: 'Words' },
          ]}
        />
        <InputField
          label="How many (1 to 500)"
          type="number"
          min={1}
          max={500}
          value={count}
          onChange={setCount}
        />
        <Check label="Start with the classic opening" checked={classic} onChange={setClassic} />
      </div>
      <Actions>
        <Button onClick={() => generate()}>Generate</Button>
      </Actions>
      <Output
        label="Placeholder text"
        text={text}
        filename="lorem-ipsum.txt"
        testId="lorem-output"
        rows={10}
      />
    </div>
  );
}

function mulberry(seed: number): () => number {
  let a = (seed + 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
