# Oriz Text: agent instructions

Free browser-only text tools served under `oriz.in/text/` from one static-assets-only Cloudflare Worker (`oriz-text`).

Read `okf/index.md` first for architecture, commands and decisions.

## Stack

- Next.js 16.5.1 App Router with `output: 'export'`, `basePath: '/text'` and `trailingSlash: true`.
- Webpack build (`next build --webpack`), Serwist 9.6.0 PWA (`app/sw.ts` -> `public/sw.js`).
- React 19, Tailwind CSS 4, shadcn/ui default look on Base UI (`@base-ui/react`), Lucide icons.
- Shared kit vendored in `vendor/*.tgz`: `@chirag127/layout`, `@chirag127/seo`, `@chirag127/oz-ai`, `@chirag127/ai-settings`, `@chirag127/consent`, `@chirag127/ads`.
- Pagefind 1.6.0 indexes `out/` into `out/pagefind/`.
- TypeScript strict, Biome, Vitest, Playwright + `@axe-core/playwright`.

## Commands

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Type-check | `pnpm typecheck` | no output, exit 0 |
| Lint | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  N passed (N)` |
| Build | `pnpm build` | `file check OK: N/19000 files, 0 oversized, 0 .map files` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 220 KB gzip per page, N pages)` |
| E2E + axe | `pnpm test:e2e` | `N passed` |
| Local preview | `pnpm preview` | `Serving ... at http://127.0.0.1:4323/text/` |

## Rules

- Keep every page at or under 220 KB gzipped first-load JS (`pnpm check:budget`).
- Keep `out/` under 19,000 files and zero `.map` files (`scripts/check-files.ts`).
- Static Worker only (`wrangler.jsonc`): no `main` script, `assets.base_path: "/text"`, `not_found_handling: "404-page"`.
- AI runs only in the browser via `@chirag127/oz-ai` + `<AiAssist>`, after once-per-device consent. Never place ads on AI tool pages.
- Every tool is registered once in `lib/tools/registry.ts` (drives sidebar, home page, sitemap, `llms.txt`, SEO and JSON-LD).
- OKF v0.3 notes live in `okf/`. Never create `CLAUDE.md` or `log.md`.
