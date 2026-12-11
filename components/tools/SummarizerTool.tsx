'use client';

import { chromeSummarize } from '@chirag127/oz-ai';
import { useMemo, useState } from 'react';
import { AiBox } from '@/components/ai/AiBox';
import { Actions, InputField, Output, TextField } from '@/components/tools/shared';
import { Button } from '@/components/ui/button';
import { extractiveSummary } from '@/lib/text/writing';

const SAMPLE =
  'Static websites are fast because the server sends ready-made HTML files. There is no database query on each visit. A content delivery network can copy the files to many cities, so pages load close to the reader. Static sites are also cheaper to host, and many hosts serve them for free. They are harder to hack because there is no server code to attack. The trade-off is that dynamic features, such as search or comments, need client-side code or a separate service. For tools that run in the browser, a static site is often the best fit.';

export function SummarizerTool() {
  const [text, setText] = useState(SAMPLE);
  const [count, setCount] = useState('3');
  const [chromeOut, setChromeOut] = useState('');
  const [status, setStatus] = useState('');

  const offline = useMemo(() => extractiveSummary(text, Number(count) || 3), [text, count]);

  const runChrome = async () => {
    setStatus('Working on this device…');
    try {
      const out = await chromeSummarize(text, { type: 'key-points', length: 'short', allowDownload: true });
      setChromeOut(out ?? '');
      setStatus(
        out
          ? 'Summarized on this device with Chrome Summarizer.'
          : 'Chrome Summarizer is not available here.',
      );
    } catch (err) {
      setStatus(`Chrome Summarizer failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  return (
    <div className="grid gap-6">
      <TextField label="Text to summarize" value={text} onChange={setText} rows={9} testId="summary-input" />
      <div className="grid gap-4 sm:grid-cols-[12rem_1fr] sm:items-end">
        <InputField label="Key sentences" type="number" min={1} max={10} value={count} onChange={setCount} />
        <p className="text-sm text-muted-foreground">
          The offline summary picks the most important sentences.
        </p>
      </div>
      <Output
        label="Offline summary (on your device)"
        text={offline}
        filename="summary.txt"
        testId="summary-output"
        rows={5}
      />
      <Actions>
        <Button variant="outline" onClick={() => void runChrome()} disabled={!text.trim()}>
          Summarize with Chrome on-device AI
        </Button>
      </Actions>
      {status && (
        <p className="text-sm text-muted-foreground" role="status">
          {status}
        </p>
      )}
      {chromeOut && <Output label="Chrome summary" text={chromeOut} filename="summary-chrome.txt" rows={5} />}
      <AiBox
        feature="summarize"
        label="Summarize with AI"
        instruction="Summarize the user's text in 3 to 5 short bullet points in plain English. Keep names, numbers and dates exact. Output only the bullets."
        input={text}
        outputLabel="AI summary (editable)"
      />
    </div>
  );
}
