---
type: Reference
description: Commands for building, checking and deploying oriz-text.
tags: [commands, ci]
generated:
  by: claude
  at: 2026-12-11
---

# Commands

Run from the repo root with pnpm 12 and Node 22.14+.

- `pnpm typecheck`: strict TypeScript check (`tsc --noEmit`).
- `pnpm lint`: Biome lint and format check (`biome check .`).
- `pnpm test`: Vitest unit tests (`tests/unit/*.test.ts`).
- `pnpm build`: `next build --webpack`, `scripts/postbuild.ts` (flattens RSC segments and checks `/text/_next/`), `pagefind --site out`, and `scripts/check-files.ts` (cap 19,000 files, 25 MiB max, 0 `.map`).
- `pnpm check:budget`: verifies every exported HTML page is at or under 220 KB gzip first-load JS.
- `pnpm test:e2e`: Playwright smoke, functional and axe-core WCAG 2.2 AA tests against `scripts/serve-out.ts`.
- `pnpm deploy`: deploys `out/` to the `oriz-text` Cloudflare Worker.
