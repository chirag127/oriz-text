// Zero-dependency translation language metadata, kept separate from franc-min so Translate stays light.

export interface TranslateLang {
  readonly code: string;
  readonly name: string;
  readonly chromeLikely: boolean;
}

export const TRANSLATE_LANGUAGES: readonly TranslateLang[] = [
  { code: 'en', name: 'English', chromeLikely: true },
  { code: 'hi', name: 'Hindi', chromeLikely: true },
  { code: 'bn', name: 'Bengali', chromeLikely: true },
  { code: 'ta', name: 'Tamil', chromeLikely: true },
  { code: 'te', name: 'Telugu', chromeLikely: true },
  { code: 'mr', name: 'Marathi', chromeLikely: true },
  { code: 'kn', name: 'Kannada', chromeLikely: true },
  { code: 'gu', name: 'Gujarati', chromeLikely: false },
  { code: 'ml', name: 'Malayalam', chromeLikely: false },
  { code: 'pa', name: 'Punjabi', chromeLikely: false },
  { code: 'ur', name: 'Urdu', chromeLikely: false },
  { code: 'es', name: 'Spanish', chromeLikely: true },
  { code: 'fr', name: 'French', chromeLikely: true },
  { code: 'de', name: 'German', chromeLikely: true },
  { code: 'pt', name: 'Portuguese', chromeLikely: true },
  { code: 'ja', name: 'Japanese', chromeLikely: true },
  { code: 'ko', name: 'Korean', chromeLikely: true },
  { code: 'zh', name: 'Chinese', chromeLikely: true },
  { code: 'ar', name: 'Arabic', chromeLikely: true },
];
