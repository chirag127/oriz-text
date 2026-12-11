'use client';

import { useState } from 'react';
import { AiBox } from '@/components/ai/AiBox';
import { InputField, SelectField, TextField } from '@/components/tools/shared';
import {
  buildContinueInstruction,
  buildDraftInstruction,
  GENRES,
  type Genre,
  LENGTHS,
  type LengthId,
  STYLES,
  TONES,
} from '@/lib/text/writing';

export function WritingAssistantTool() {
  const [genre, setGenre] = useState<Genre>('blog');
  const [topic, setTopic] = useState('Why a morning walk helps you focus at work');
  const [style, setStyle] = useState<string>('plain');
  const [tone, setTone] = useState<string>('friendly');
  const [length, setLength] = useState<LengthId>('medium');
  const [draft, setDraft] = useState('');
  const [direction, setDirection] = useState('');

  const styleLabel = STYLES.find((s) => s.id === style)?.label;

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField
          label="Type"
          value={genre}
          onChange={(v) => setGenre(v as Genre)}
          options={GENRES.map((g) => ({ value: g.id, label: g.label }))}
        />
        <SelectField
          label="Style"
          value={style}
          onChange={setStyle}
          options={STYLES.map((s) => ({ value: s.id, label: s.label }))}
        />
        <SelectField
          label="Tone"
          value={tone}
          onChange={setTone}
          options={TONES.map((t) => ({ value: t, label: t }))}
        />
        <SelectField
          label="Length"
          value={length}
          onChange={(v) => setLength(v as LengthId)}
          options={LENGTHS.map((l) => ({ value: l.id, label: `${l.label} (${l.words})` }))}
        />
      </div>
      <TextField label="Topic or brief" value={topic} onChange={setTopic} rows={3} testId="writer-topic" />
      <AiBox
        feature="draft"
        label="Write a draft"
        instruction={buildDraftInstruction({ genre, topic, style: styleLabel, tone, length })}
        input={topic}
        outputLabel="Draft (editable)"
        onResult={setDraft}
        testId="writer-draft"
      />
      <section className="grid gap-4 rounded-lg border p-4" aria-labelledby="continue-heading">
        <h2 id="continue-heading" className="text-base font-semibold">
          Continue writing
        </h2>
        <TextField
          label="Text so far"
          value={draft}
          onChange={setDraft}
          rows={6}
          hint="Paste or edit your text; AI continues from the end."
        />
        <InputField
          label="Direction (optional)"
          value={direction}
          onChange={setDirection}
          placeholder="add a closing tip"
        />
        <AiBox
          feature="continue-writing"
          label="Continue with AI"
          instruction={buildContinueInstruction(direction)}
          input={draft.slice(-4000)}
          outputLabel="Continuation (editable)"
        />
      </section>
    </div>
  );
}
