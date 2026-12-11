---
type: Reference
description: Migration and library decisions for oriz-text (round 21).
tags: [decisions, migration, libraries]
generated:
  by: claude
  at: 2026-12-11
---

# Decisions

## Consolidated old repos (2026-12-11)

Merged features from `oriz-text`, `oriz-case`, `oriz-md`, `oriz-tts`, `oriz-name` and `oriz-muse` (writing helper) plus the round 20/21 text tool list into this Next.js 16 static export.

## Libraries

- Diff: `diff` 9.0.0 (Myers algorithm, line and word diff).
- Markdown: `marked` 18.4.1 + `dompurify` 3.5.1, loaded via dynamic `import()` inside `MarkdownEditorTool` so they do not inflate other pages.
- Readability: `syllable`, `flesch`, `flesch-kincaid`, `gunning-fog`, `smog-formula`, `coleman-liau`, `automated-readability` (all MIT, deterministic).
- Language detection: `franc-min` 6.2.0 (MIT) offline + `chromeDetectLanguage` on-device.
- Indian scripts: `@indic-transliteration/sanscript` 1.3.5 (MIT), isolated in `lib/text/transliterate.ts`.
- AI: `@chirag127/oz-ai` 3.0.0 + `@chirag127/ai-settings` 0.2.0, strictly client-side, consent once per device, per-feature privacy floors (`no-log` for Summarizer, Rewriter, Translate and Continue writing), no ads on AI tool pages.
