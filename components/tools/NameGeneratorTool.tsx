'use client';

import { ExternalLinkIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AiBox } from '@/components/ai/AiBox';
import { Actions, CopyButton, InputField, SelectField } from '@/components/tools/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { generateNames, KINDS, type NameKind, VIBES, type Vibe } from '@/lib/text/names';

export function NameGeneratorTool() {
  const [keywords, setKeywords] = useState('cloud, notes');
  const [vibe, setVibe] = useState<Vibe>('techy');
  const [kind, setKind] = useState<NameKind>('startup');
  const [seed, setSeed] = useState(1);

  const kw = useMemo(
    () =>
      keywords
        .split(/[,\s]+/)
        .map((k) => k.trim())
        .filter(Boolean),
    [keywords],
  );
  const names = useMemo(
    () => generateNames({ keywords: kw, vibe, kind, count: 12, seed }),
    [kw, vibe, kind, seed],
  );

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <InputField label="Keywords (comma separated)" value={keywords} onChange={setKeywords} />
        <SelectField
          label="Vibe"
          value={vibe}
          onChange={(v) => setVibe(v as Vibe)}
          options={VIBES.map((v) => ({ value: v, label: v[0]?.toUpperCase() + v.slice(1) }))}
        />
        <SelectField
          label="Name for"
          value={kind}
          onChange={(v) => setKind(v as NameKind)}
          options={KINDS.map((k) => ({ value: k, label: k[0]?.toUpperCase() + k.slice(1) }))}
        />
      </div>
      <Actions>
        <Button onClick={() => setSeed((s) => s + 1)}>More ideas</Button>
        <CopyButton text={names.map((n) => n.name).join('\n')} label="Copy all names" />
      </Actions>
      <ul className="grid gap-3 sm:grid-cols-2" data-testid="name-results">
        {names.map((n) => (
          <li key={n.name} className="space-y-2 rounded-lg border p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-lg font-semibold">{n.name}</span>
              <Badge variant={n.score >= 75 ? 'default' : 'secondary'}>Score {n.score}</Badge>
            </div>
            <p className="font-mono text-xs text-muted-foreground">{n.handle}</p>
            <p className="text-xs text-muted-foreground">
              {n.technique} · availability guess: <strong>{n.availability.label}</strong>
            </p>
            <div className="flex flex-wrap gap-3 text-xs">
              {n.availability.links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline underline-offset-2"
                >
                  {l.label}
                  <ExternalLinkIcon className="size-3" aria-hidden="true" />
                  <span className="sr-only">for {n.name} (opens in a new tab)</span>
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <AiBox
        feature="names"
        label="More names with AI"
        instruction={`Suggest 15 short, original ${kind} names with a ${vibe} feel for the keywords given by the user. One name per line, with a 5 to 8 word reason after a dash. No numbering.`}
        input={kw.join(', ')}
        outputLabel="AI name ideas (editable)"
      />
    </div>
  );
}
