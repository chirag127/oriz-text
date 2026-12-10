// Pure text segmentation and settings logic for Text to Speech, migrated from oriz-tts.

export interface Segment {
  readonly text: string;
  readonly start: number;
  readonly end: number;
}

export function segmentText(text: string): Segment[] {
  const segments: Segment[] = [];
  const re = /[^.!?…\n]*(?:[.!?…]+|\n+|$)/g;
  for (let m = re.exec(text); m !== null; m = re.exec(text)) {
    const raw = m[0];
    if (m.index === re.lastIndex) re.lastIndex += 1;
    if (raw.trim().length === 0) continue;
    const leading = raw.length - raw.trimStart().length;
    const trailingWs = raw.length - raw.trimEnd().length;
    const start = m.index + leading;
    const end = m.index + raw.length - trailingWs;
    if (end > start) segments.push({ text: text.slice(start, end), start, end });
  }
  return segments;
}

export function segmentAtOffset(segments: readonly Segment[], offset: number): number {
  for (let i = 0; i < segments.length; i += 1) {
    const s = segments[i];
    if (s && offset >= s.start && offset < s.end) return i;
  }
  for (let i = 0; i < segments.length; i += 1) {
    const s = segments[i];
    if (s && s.start >= offset) return i;
  }
  return -1;
}

export function ttsWordCount(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

const clamp = (n: number, lo: number, hi: number): number =>
  Number.isNaN(n) ? lo : Math.min(hi, Math.max(lo, n));

export const clampRate = (rate: number): number => clamp(rate, 0.5, 2);
export const clampPitch = (pitch: number): number => clamp(pitch, 0, 2);
export const clampVolume = (volume: number): number => clamp(volume, 0, 1);

export function estimateSpeakSeconds(text: string, rate: number): number {
  const words = ttsWordCount(text);
  if (words === 0) return 0;
  return Math.max(1, Math.round(((words / 190) * 60) / clampRate(rate)));
}

export interface TtsSettings {
  readonly voiceURI: string | null;
  readonly rate: number;
  readonly pitch: number;
  readonly volume: number;
}

export const DEFAULT_TTS_SETTINGS: TtsSettings = {
  voiceURI: null,
  rate: 1,
  pitch: 1,
  volume: 1,
};

const SETTINGS_KEY = 'oriz-text:tts-settings';

export function normalizeTtsSettings(raw: unknown): TtsSettings {
  const o = (raw ?? {}) as Record<string, unknown>;
  return {
    voiceURI: typeof o.voiceURI === 'string' ? o.voiceURI : null,
    rate: clampRate(typeof o.rate === 'number' ? o.rate : 1),
    pitch: clampPitch(typeof o.pitch === 'number' ? o.pitch : 1),
    volume: clampVolume(typeof o.volume === 'number' ? o.volume : 1),
  };
}

export function loadTtsSettings(store?: Storage): TtsSettings {
  const s = store ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!s) return { ...DEFAULT_TTS_SETTINGS };
  try {
    const raw = s.getItem(SETTINGS_KEY);
    return raw ? normalizeTtsSettings(JSON.parse(raw)) : { ...DEFAULT_TTS_SETTINGS };
  } catch {
    return { ...DEFAULT_TTS_SETTINGS };
  }
}

export function saveTtsSettings(settings: TtsSettings, store?: Storage): void {
  const s = store ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!s) return;
  try {
    s.setItem(SETTINGS_KEY, JSON.stringify(normalizeTtsSettings(settings)));
  } catch {
    // Storage disabled or full.
  }
}
