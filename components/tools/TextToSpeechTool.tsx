'use client';

import { PauseIcon, PlayIcon, SquareIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Actions, SelectField, TextField } from '@/components/tools/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  estimateSpeakSeconds,
  loadTtsSettings,
  normalizeTtsSettings,
  saveTtsSettings,
  segmentText,
  type TtsSettings,
} from '@/lib/text/tts';

const SAMPLE =
  'Welcome to Oriz Text to Speech. This tool reads your text aloud with the voices on your device. The sentence being read is highlighted, so you can follow along.';

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly onChange: (v: number) => void;
}) {
  const id = label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>
        {label}: <span className="tabular-nums">{value.toFixed(1)}</span>
      </Label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-primary"
      />
    </div>
  );
}

export function TextToSpeechTool() {
  const [text, setText] = useState(SAMPLE);
  const [settings, setSettings] = useState<TtsSettings>(() => normalizeTtsSettings({}));
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [supported, setSupported] = useState(true);
  const [state, setState] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [current, setCurrent] = useState(-1);
  const queue = useRef(0);

  const segments = useMemo(() => segmentText(text), [text]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }
    setSettings(loadTtsSettings());
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', load);
      window.speechSynthesis.cancel();
    };
  }, []);

  const update = (patch: Partial<TtsSettings>) => {
    const next = normalizeTtsSettings({ ...settings, ...patch });
    setSettings(next);
    saveTtsSettings(next);
  };

  const stop = useCallback(() => {
    queue.current += 1;
    window.speechSynthesis.cancel();
    setState('idle');
    setCurrent(-1);
  }, []);

  const speakFrom = (index: number, run: number) => {
    const seg = segments[index];
    if (!seg || run !== queue.current) {
      if (run === queue.current) {
        setState('idle');
        setCurrent(-1);
      }
      return;
    }
    const u = new SpeechSynthesisUtterance(seg.text);
    const voice = voices.find((v) => v.voiceURI === settings.voiceURI);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.rate = settings.rate;
    u.pitch = settings.pitch;
    u.volume = settings.volume;
    u.onstart = () => setCurrent(index);
    u.onend = () => speakFrom(index + 1, run);
    u.onerror = () => {
      if (run === queue.current) setState('idle');
    };
    window.speechSynthesis.speak(u);
  };

  const play = () => {
    if (state === 'paused') {
      window.speechSynthesis.resume();
      setState('speaking');
      return;
    }
    window.speechSynthesis.cancel();
    queue.current += 1;
    setState('speaking');
    speakFrom(0, queue.current);
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setState('paused');
  };

  if (!supported) {
    return <Alert variant="destructive">This browser does not support the Web Speech API.</Alert>;
  }

  const voiceOptions = [
    { value: '', label: 'Browser default voice' },
    ...voices
      .slice()
      .sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name))
      .map((v) => ({
        value: v.voiceURI,
        label: `${v.name} (${v.lang})${v.localService ? ' · local' : ' · online'}`,
      })),
  ];

  return (
    <div className="grid gap-6">
      <TextField
        label="Text to read aloud"
        value={text}
        onChange={(v) => {
          stop();
          setText(v);
        }}
        rows={7}
        testId="tts-input"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-4">
          <SelectField
            label={`Voice (${voices.length} on this device)`}
            value={settings.voiceURI ?? ''}
            onChange={(v) => update({ voiceURI: v || null })}
            options={voiceOptions}
          />
        </div>
        <Slider
          label="Speed"
          value={settings.rate}
          min={0.5}
          max={2}
          step={0.1}
          onChange={(rate) => update({ rate })}
        />
        <Slider
          label="Pitch"
          value={settings.pitch}
          min={0}
          max={2}
          step={0.1}
          onChange={(pitch) => update({ pitch })}
        />
        <Slider
          label="Volume"
          value={settings.volume}
          min={0}
          max={1}
          step={0.1}
          onChange={(volume) => update({ volume })}
        />
        <p className="self-end text-sm text-muted-foreground">
          About {estimateSpeakSeconds(text, settings.rate)} s, {segments.length} sentences.
        </p>
      </div>
      <Actions>
        {state === 'speaking' ? (
          <Button onClick={pause}>
            <PauseIcon aria-hidden="true" /> Pause
          </Button>
        ) : (
          <Button onClick={play} disabled={segments.length === 0}>
            <PlayIcon aria-hidden="true" /> {state === 'paused' ? 'Resume' : 'Play'}
          </Button>
        )}
        <Button variant="outline" onClick={stop} disabled={state === 'idle'}>
          <SquareIcon aria-hidden="true" /> Stop
        </Button>
      </Actions>
      <div className="rounded-lg border p-4 leading-7" aria-live="off" data-testid="tts-follow">
        {segments.map((s, i) => (
          <span key={s.start} className={i === current ? 'tts-current' : undefined}>
            {s.text}{' '}
          </span>
        ))}
      </div>
    </div>
  );
}
