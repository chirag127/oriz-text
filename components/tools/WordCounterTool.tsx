'use client';

import { useMemo, useState } from 'react';
import { Actions, Check, CopyButton, StatGrid, TextField } from '@/components/tools/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMinutes, READING_WPM, SPEAKING_WPM, textStats, topWords } from '@/lib/text/stats';

const LIMITS = [
  { name: 'X / Twitter post', max: 280 },
  { name: 'SEO title', max: 60 },
  { name: 'Meta description', max: 160 },
  { name: 'SMS segment', max: 160 },
  { name: 'LinkedIn post', max: 3000 },
] as const;

const SAMPLE =
  'Clear writing saves every reader time. Short sentences carry one idea each, so the reader never has to go back and re-read.\n\nPaste your draft here to check word count, character limits and reading time right in your browser.';

export function WordCounterTool() {
  const [text, setText] = useState(SAMPLE);
  const [skipStopWords, setSkipStopWords] = useState(true);

  const stats = useMemo(() => textStats(text), [text]);
  const keywords = useMemo(() => topWords(text, 10, skipStopWords), [text, skipStopWords]);

  return (
    <div className="grid gap-6">
      <TextField
        label="Text to count"
        value={text}
        onChange={setText}
        rows={9}
        placeholder="Type or paste your text here..."
        testId="word-counter-input"
      />
      <Actions>
        <CopyButton text={text} label="Copy text" />
        <Button variant="outline" size="sm" onClick={() => setText('')}>
          Clear
        </Button>
      </Actions>

      <StatGrid
        testId="word-counter-stats"
        stats={[
          { label: 'Words', value: stats.words.toLocaleString() },
          { label: 'Characters', value: stats.characters.toLocaleString() },
          { label: 'No spaces', value: stats.charactersNoSpaces.toLocaleString() },
          { label: 'Sentences', value: stats.sentences.toLocaleString() },
          { label: 'Paragraphs', value: stats.paragraphs.toLocaleString() },
          { label: 'Lines', value: stats.lines.toLocaleString() },
          { label: `Reading (${READING_WPM} wpm)`, value: formatMinutes(stats.readingMinutes) },
          { label: `Speaking (${SPEAKING_WPM} wpm)`, value: formatMinutes(stats.speakingMinutes) },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border p-4">
          <h2 className="text-base font-semibold">Character limits</h2>
          <ul className="space-y-2 text-sm">
            {LIMITS.map((item) => {
              const over = stats.characters > item.max;
              return (
                <li key={item.name} className="flex items-center justify-between gap-2">
                  <span>{item.name}</span>
                  <span className="flex items-center gap-2 tabular-nums">
                    <span className="text-muted-foreground">
                      {stats.characters}/{item.max}
                    </span>
                    <Badge variant={over ? 'destructive' : 'secondary'}>{over ? 'Over' : 'OK'}</Badge>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-muted-foreground">
            UTF-8 size: {stats.bytes.toLocaleString()} bytes. Unique words:{' '}
            {stats.uniqueWords.toLocaleString()}.
          </p>
        </div>

        <div className="space-y-3 rounded-lg border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Top words</h2>
            <Check label="Hide common words" checked={skipStopWords} onChange={setSkipStopWords} />
          </div>
          {keywords.length === 0 ? (
            <p className="text-sm text-muted-foreground">Add some text to see word frequency.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {keywords.map((k) => (
                <li key={k.word} className="flex items-center justify-between gap-2">
                  <span className="font-mono">{k.word}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {k.count} ({k.share.toFixed(1)}%)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
