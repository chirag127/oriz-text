// Indic script transliteration via @indic-transliteration/sanscript (MIT).
import Sanscript from '@indic-transliteration/sanscript';

export interface ScriptOption {
  readonly id: string;
  readonly label: string;
  readonly sample: string;
}

export const INDIC_SCRIPTS: readonly ScriptOption[] = [
  { id: 'itrans', label: 'ITRANS (Roman phonetic)', sample: 'namaste bhaarat' },
  { id: 'iast', label: 'IAST (Roman diacritics)', sample: 'namaste bhārata' },
  { id: 'hk', label: 'Harvard-Kyoto', sample: 'namaste bhArata' },
  { id: 'devanagari', label: 'Devanagari (Hindi / Marathi / Sanskrit)', sample: 'नमस्ते भारत' },
  { id: 'bengali', label: 'Bengali / Assamese', sample: 'নমস্তে ভারত' },
  { id: 'gurmukhi', label: 'Gurmukhi (Punjabi)', sample: 'ਨਮਸਤੇ ਭਾਰਤ' },
  { id: 'gujarati', label: 'Gujarati', sample: 'નમસ્તે ભારત' },
  { id: 'oriya', label: 'Odia', sample: 'ନମସ୍ତେ ଭାରତ' },
  { id: 'tamil', label: 'Tamil', sample: 'நமஸ்தே பாரத' },
  { id: 'telugu', label: 'Telugu', sample: 'నమస్తే భారత' },
  { id: 'kannada', label: 'Kannada', sample: 'ನಮಸ್ತೇ ಭಾರತ' },
  { id: 'malayalam', label: 'Malayalam', sample: 'നമസ്തേ ഭാരത' },
];

export function transliterateIndic(text: string, from: string, to: string): string {
  if (!text) return '';
  if (from === to) return text;
  return Sanscript.t(text, from, to);
}
