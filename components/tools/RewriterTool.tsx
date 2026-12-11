'use client';

import { useState } from 'react';
import { AiBox } from '@/components/ai/AiBox';
import { SelectField, TextField } from '@/components/tools/shared';
import { buildRewriteInstruction, TONES } from '@/lib/text/writing';

const MODES = [
  { value: 'grammar', label: 'Fix grammar and spelling' },
  { value: 'clearer', label: 'Make it clearer' },
  { value: 'shorter', label: 'Make it shorter' },
  { value: 'formal', label: 'More formal' },
  { value: 'casual', label: 'More casual' },
  { value: 'plain', label: 'Plain simple English' },
  { value: 'bullets', label: 'Turn into bullet points' },
] as const;

export function RewriterTool() {
  const [text, setText] = useState(
    'i wanted to let you know that the report will be getting delayed because of the reason that the data is not came yet.',
  );
  const [mode, setMode] = useState('grammar');
  const [tone, setTone] = useState('');

  return (
    <div className="grid gap-6">
      <TextField label="Your text" value={text} onChange={setText} rows={7} testId="rewrite-input" />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="What to change" value={mode} onChange={setMode} options={MODES} />
        <SelectField
          label="Tone (optional)"
          value={tone}
          onChange={setTone}
          options={[{ value: '', label: 'Keep current tone' }, ...TONES.map((t) => ({ value: t, label: t }))]}
        />
      </div>
      <AiBox
        feature="rewrite"
        label="Rewrite with AI"
        instruction={`${buildRewriteInstruction(mode, tone || undefined)} Output only the rewritten text.`}
        input={text}
        outputLabel="Rewritten text (editable)"
        testId="rewrite-ai"
      />
    </div>
  );
}
