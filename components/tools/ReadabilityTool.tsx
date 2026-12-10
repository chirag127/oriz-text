'use client';

import { useMemo, useState } from 'react';
import { Actions, StatGrid, TextField } from '@/components/tools/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { readability } from '@/lib/text/stats';

const SAMPLE =
  'Plain English helps busy readers understand your point on the first pass. Keep sentences short and use everyday words where they fit. When a sentence grows past twenty-five words, split it into two clear thoughts so people do not lose the thread.';

function longSentences(text: string, minWords = 25): string[] {
  const parts =
    typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
      ? [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)].map((s) => s.segment.trim())
      : text.split(/(?<=[.!?])\s+/);
  return parts.filter((s) => s.split(/\s+/).filter(Boolean).length >= minWords);
}

export function ReadabilityTool() {
  const [text, setText] = useState(SAMPLE);
  const report = useMemo(() => readability(text), [text]);
  const flagged = useMemo(() => longSentences(text), [text]);

  return (
    <div className="grid gap-6">
      <TextField
        label="English text to check"
        value={text}
        onChange={setText}
        rows={8}
        placeholder="Paste at least two or three full sentences in English..."
        testId="readability-input"
      />
      <Actions>
        <Button variant="outline" size="sm" onClick={() => setText('')}>
          Clear
        </Button>
      </Actions>

      {report ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background p-4">
            <div>
              <p className="text-xs text-muted-foreground">Flesch reading ease</p>
              <p className="text-2xl font-bold tabular-nums" data-testid="readability-score">
                {report.fleschEase} / 100
              </p>
            </div>
            <Badge variant={report.fleschEase >= 60 ? 'secondary' : 'outline'}>{report.fleschLabel}</Badge>
          </div>

          <StatGrid
            stats={[
              { label: 'Average grade level', value: `Grade ${report.consensusGrade}` },
              { label: 'Flesch-Kincaid grade', value: report.fleschKincaidGrade },
              { label: 'Gunning fog', value: report.gunningFog },
              { label: 'SMOG index', value: report.smog },
              { label: 'Coleman-Liau', value: report.colemanLiau },
              { label: 'Automated readability (ARI)', value: report.ari },
              { label: 'Syllables', value: report.syllables.toLocaleString() },
              { label: 'Complex words (3+ syl)', value: report.polysyllabicWords.toLocaleString() },
            ]}
          />

          <div className="space-y-2 rounded-lg border p-4">
            <h2 className="text-base font-semibold">Long sentences (25+ words): {flagged.length}</h2>
            {flagged.length === 0 ? (
              <p className="text-sm text-muted-foreground">None found. Your sentences are concise.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {flagged.map((s) => (
                  <li key={s.slice(0, 40)} className="rounded-md bg-muted/60 p-2.5">
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Add English words above to compute readability scores.
        </p>
      )}
    </div>
  );
}
