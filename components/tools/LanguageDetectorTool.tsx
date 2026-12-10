'use client';

import { chromeDetectLanguage } from '@chirag127/oz-ai';
import { useEffect, useState } from 'react';
import { Actions, TextField } from '@/components/tools/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { LanguageGuess } from '@/lib/text/language';

const SAMPLES = [
  { label: 'Hindi', text: 'यह उपकरण पूरी तरह आपके ब्राउज़र में चलता है और आपका डेटा कहीं नहीं भेजा जाता।' },
  { label: 'Tamil', text: 'இந்த கருவி உங்கள் உலாவியில் முழுமையாக இயங்குகிறது மற்றும் உங்கள் தரவு பாதுகாப்பானது.' },
  { label: 'Bengali', text: 'এই টুলটি সম্পূর্ণভাবে আপনার ব্রাউজারে চলে এবং কোনো লেখা সার্ভারে পাঠানো হয় না।' },
  {
    label: 'English',
    text: 'This language detector runs offline in your browser without sending text anywhere.',
  },
  {
    label: 'Spanish',
    text: 'Esta herramienta detecta el idioma directamente en tu navegador sin enviar datos.',
  },
] as const;

export function LanguageDetectorTool() {
  const [text, setText] = useState<string>(SAMPLES[0].text);
  const [guesses, setGuesses] = useState<LanguageGuess[]>([]);
  const [chromeGuess, setChromeGuess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setChromeGuess(null);
    if (text.trim().length < 10) {
      setGuesses([]);
      return;
    }
    void import('@/lib/text/language').then(({ detectLanguageOffline }) => {
      if (active) setGuesses(detectLanguageOffline(text, 5));
    });
    void chromeDetectLanguage(text).then((code) => {
      if (active && code) setChromeGuess(code);
    });
    return () => {
      active = false;
    };
  }, [text]);

  return (
    <div className="grid gap-6">
      <TextField
        label="Text to identify"
        value={text}
        onChange={setText}
        rows={6}
        placeholder="Paste at least one full sentence..."
        hint="Works best with 10 or more characters."
        testId="lang-detect-input"
      />
      <Actions>
        {SAMPLES.map((s) => (
          <Button key={s.label} variant="outline" size="sm" onClick={() => setText(s.text)}>
            Sample: {s.label}
          </Button>
        ))}
        <Button variant="ghost" size="sm" onClick={() => setText('')}>
          Clear
        </Button>
      </Actions>

      <div className="space-y-3 rounded-lg border p-4" data-testid="lang-detect-result">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Detected languages (offline)</h2>
          {chromeGuess && <Badge variant="secondary">Chrome on-device: {chromeGuess}</Badge>}
        </div>
        {guesses.length === 0 ? (
          <p className="text-sm text-muted-foreground">Type at least 10 characters to detect the language.</p>
        ) : (
          <ol className="space-y-2 text-sm">
            {guesses.map((g, i) => (
              <li
                key={g.iso3}
                className="flex items-center justify-between gap-3 rounded-md border px-3 py-2"
              >
                <span className="font-medium">
                  {i + 1}. {g.name}{' '}
                  <span className="font-mono text-xs text-muted-foreground">
                    ({g.iso1} / {g.iso3})
                  </span>
                </span>
                <Badge variant={i === 0 ? 'default' : 'secondary'}>{g.score}%</Badge>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
