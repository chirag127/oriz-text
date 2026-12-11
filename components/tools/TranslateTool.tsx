'use client';

import { chromeTranslate } from '@chirag127/oz-ai';
import { useState } from 'react';
import { AiBox } from '@/components/ai/AiBox';
import { Actions, Output, SelectField, TextField } from '@/components/tools/shared';
import { Button } from '@/components/ui/button';
import { TRANSLATE_LANGUAGES } from '@/lib/text/translate-langs';

const LANG_OPTIONS = TRANSLATE_LANGUAGES.map((l) => ({ value: l.code, label: l.name }));

export function TranslateTool() {
  const [text, setText] = useState('This tool translates text on your device when your browser supports it.');
  const [from, setFrom] = useState('auto');
  const [to, setTo] = useState('hi');
  const [chromeResult, setChromeResult] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const source = async (): Promise<string> => {
    if (from !== 'auto') return from;
    const { detectLanguageOffline } = await import('@/lib/text/language');
    return detectLanguageOffline(text, 1)[0]?.iso1 ?? 'en';
  };
  const toName = TRANSLATE_LANGUAGES.find((l) => l.code === to)?.name ?? to;

  const runChrome = async () => {
    setBusy(true);
    setStatus('');
    try {
      const out = await chromeTranslate(text, await source(), to, { allowDownload: true });
      if (out) {
        setChromeResult(out);
        setStatus('Translated on this device with Chrome built-in Translator.');
      } else {
        setStatus(
          'On-device translation is not available in this browser for this pair. Use the AI button below.',
        );
      }
    } catch (err) {
      setStatus(`On-device translation failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="From"
          value={from}
          onChange={setFrom}
          options={[{ value: 'auto', label: 'Detect language' }, ...LANG_OPTIONS]}
        />
        <SelectField label="To" value={to} onChange={setTo} options={LANG_OPTIONS} />
      </div>
      <TextField
        label="Text to translate"
        value={text}
        onChange={setText}
        rows={6}
        testId="translate-input"
      />
      <Actions>
        <Button onClick={() => void runChrome()} disabled={busy || !text.trim()}>
          {busy ? 'Translating…' : 'Translate on this device'}
        </Button>
      </Actions>
      {status && (
        <p className="text-sm text-muted-foreground" role="status">
          {status}
        </p>
      )}
      {chromeResult && (
        <Output label="Translation (on-device)" text={chromeResult} filename="translation.txt" rows={6} />
      )}
      <AiBox
        feature="translate"
        label={`Translate to ${toName} with AI`}
        instruction={`Translate the user's text into ${toName}. Keep meaning, tone and formatting. Output only the translation.`}
        input={text}
        outputLabel="AI translation (editable)"
        testId="translate-ai"
      />
    </div>
  );
}
