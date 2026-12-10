// Offline language detection via franc-min (MIT) and shared translation language list.
import { francAll } from 'franc-min';

const ISO3_META: Record<string, { readonly code: string; readonly name: string }> = {
  eng: { code: 'en', name: 'English' },
  hin: { code: 'hi', name: 'Hindi' },
  ben: { code: 'bn', name: 'Bengali' },
  tam: { code: 'ta', name: 'Tamil' },
  tel: { code: 'te', name: 'Telugu' },
  mar: { code: 'mr', name: 'Marathi' },
  guj: { code: 'gu', name: 'Gujarati' },
  kan: { code: 'kn', name: 'Kannada' },
  mal: { code: 'ml', name: 'Malayalam' },
  pan: { code: 'pa', name: 'Punjabi' },
  ori: { code: 'or', name: 'Odia' },
  urd: { code: 'ur', name: 'Urdu' },
  nep: { code: 'ne', name: 'Nepali' },
  sin: { code: 'si', name: 'Sinhala' },
  spa: { code: 'es', name: 'Spanish' },
  fra: { code: 'fr', name: 'French' },
  deu: { code: 'de', name: 'German' },
  por: { code: 'pt', name: 'Portuguese' },
  ita: { code: 'it', name: 'Italian' },
  nld: { code: 'nl', name: 'Dutch' },
  rus: { code: 'ru', name: 'Russian' },
  ara: { code: 'ar', name: 'Arabic' },
  cmn: { code: 'zh', name: 'Chinese (Mandarin)' },
  jpn: { code: 'ja', name: 'Japanese' },
  kor: { code: 'ko', name: 'Korean' },
  tur: { code: 'tr', name: 'Turkish' },
  vie: { code: 'vi', name: 'Vietnamese' },
  tha: { code: 'th', name: 'Thai' },
  ind: { code: 'id', name: 'Indonesian' },
  pol: { code: 'pl', name: 'Polish' },
  ukr: { code: 'uk', name: 'Ukrainian' },
  swe: { code: 'sv', name: 'Swedish' },
};

export interface LanguageGuess {
  readonly iso3: string;
  readonly iso1: string;
  readonly name: string;
  readonly score: number;
}

export function detectLanguageOffline(text: string, limit = 5): LanguageGuess[] {
  const clean = text.trim();
  if (clean.length < 10) return [];
  return francAll(clean, { minLength: 10 })
    .filter(([code]) => code !== 'und')
    .slice(0, limit)
    .map(([iso3, score]) => {
      const meta = ISO3_META[iso3];
      return {
        iso3,
        iso1: meta?.code ?? iso3,
        name: meta?.name ?? iso3.toUpperCase(),
        score: Math.round(score * 100),
      };
    });
}
