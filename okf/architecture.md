---
type: Architecture
description: How oriz-text builds 21 static text tool routes under /text/ for a static-assets-only Cloudflare Worker.
tags: [architecture, nextjs, pwa, cloudflare, text]
generated:
  by: claude
  at: 2026-12-11
---

# Architecture

## Routes under `/text/`

- Next.js `basePath: '/text'` with `output: 'export'` and `trailingSlash: true`.
- `wrangler.jsonc` mounts `out/` at `assets.base_path: "/text"`, `not_found_handling: "404-page"`, `html_handling: "auto-trailing-slash"`, no Worker script.
- 21 tool routes registered in `lib/tools/registry.ts` across 6 groups:
  - Count and analyze: `word-counter`, `readability`, `language-detector`, `unicode-inspector`.
  - Convert and clean: `case-converter`, `text-cleaner`, `line-tools`, `find-replace`, `slug-generator`, `fancy-text`.
  - Compare and format: `text-diff`, `markdown-editor`.
  - Speak and translate: `text-to-speech`, `transliterate`, `translate`.
  - Generate: `lorem-ipsum`, `name-generator`.
  - AI writing help: `summarizer`, `rewriter`, `writing-assistant`, `headline-ideas`.
- Supporting routes: `/` (tool directory), `/settings/` (AI settings, noindex), `/privacy/`, `/sitemap.xml`, `/llms.txt`, `/404.html`.

## Kit and AI

- Shell, header, sidebar, footer, theme toggle and Pagefind search: `@chirag127/layout`.
- SEO metadata, JSON-LD (`WebApplication`, `HowTo`, `FAQPage`, `BreadcrumbList`, `WebSite`) and `llms.txt`: `@chirag127/seo`.
- AI chain and Chrome built-in AI helpers: `@chirag127/oz-ai`.
- AI settings panel, shared local store, once-per-device consent and `<AiAssist>`: `@chirag127/ai-settings`.
- Consent and analytics gate: `@chirag127/consent`.
- AdSense gate (`AdSlot` rendered only on non-AI tool pages when `NEXT_PUBLIC_ADS_ENABLED=true`): `@chirag127/ads`.
