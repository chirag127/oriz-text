// Pure Markdown helpers migrated from oriz-md: TOC extraction, slugs, stats, HTML export.
// Browser rendering (marked + dompurify) lives in markdown-render.ts so it can be lazy-loaded.

export function headingSlug(text: string, seen: Map<string, number> = new Map()): string {
  const base = text
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const key = base || 'section';
  const n = seen.get(key) ?? 0;
  seen.set(key, n + 1);
  return n === 0 ? key : `${key}-${n}`;
}

export interface TocItem {
  readonly level: number;
  readonly text: string;
  readonly slug: string;
}

/** Extracts ATX headings outside fenced code blocks. Slugs match headingSlug() dedupe order. */
export function extractToc(md: string): TocItem[] {
  const lines = md.split(/\r?\n/);
  const seen = new Map<string, number>();
  const out: TocItem[] = [];
  let inFence = false;
  let fence = '';
  for (const raw of lines) {
    const line = raw.replace(/\t/g, '    ');
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceMatch?.[1]) {
      const marker = fenceMatch[1][0] ?? '`';
      if (!inFence) {
        inFence = true;
        fence = marker;
      } else if (marker === fence) {
        inFence = false;
        fence = '';
      }
      continue;
    }
    if (inFence) continue;
    const h = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (!h?.[1] || !h[2]) continue;
    const text = h[2].trim();
    if (!text) continue;
    out.push({ level: h[1].length, text, slug: headingSlug(text, seen) });
  }
  return out;
}

export interface DocStats {
  readonly words: number;
  readonly chars: number;
  readonly lines: number;
  readonly readingMinutes: number;
}

export function docStats(md: string): DocStats {
  const chars = md.length;
  const lines = md === '' ? 0 : md.split(/\r?\n/).length;
  const words = (md.trim().match(/\S+/g) ?? []).length;
  const readingMinutes = Math.max(words === 0 ? 0 : 1, Math.ceil(words / 200));
  return { words, chars, lines, readingMinutes };
}

/** Wraps sanitized body HTML in a standalone light/dark HTML document. */
export function exportHtmlDocument(title: string, bodyHtml: string): string {
  const safeTitle = (title || 'Document').replace(/[<>&]/g, (c) =>
    c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&amp;',
  );
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle}</title>
<style>
:root { color-scheme: light dark; }
body { max-width: 46rem; margin: 3rem auto; padding: 0 1.25rem;
  font: 16px/1.7 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: CanvasText; background: Canvas; }
h1,h2,h3,h4 { line-height: 1.25; margin-top: 2rem; }
code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .9em;
  background: color-mix(in srgb, CanvasText 8%, Canvas); padding: .15em .35em; border-radius: 4px; }
pre { background: color-mix(in srgb, CanvasText 6%, Canvas); padding: 1rem; border-radius: 8px; overflow-x: auto; }
pre code { background: none; padding: 0; }
blockquote { border-left: 3px solid color-mix(in srgb, CanvasText 30%, Canvas); margin: 1rem 0; padding: .2rem 1rem; }
table { border-collapse: collapse; width: 100%; }
th,td { border: 1px solid color-mix(in srgb, CanvasText 20%, Canvas); padding: .5rem .75rem; text-align: left; }
img { max-width: 100%; }
hr { border: none; border-top: 1px solid color-mix(in srgb, CanvasText 20%, Canvas); margin: 2rem 0; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

export const SAMPLE_MARKDOWN = `# Welcome to Markdown Studio

A fast **split-screen** Markdown editor. Everything runs in your browser and never leaves your device.

## What you can do

- Live GitHub-Flavored Markdown preview
- Automatic table of contents from your headings
- Tables, task lists and code blocks
- Export a standalone HTML document or print to PDF
- Drafts autosave to local storage

## Example table

| Feature | Where it runs | Uploads |
| --- | --- | --- |
| Live preview | Your browser | None |
| HTML export | Your browser | None |

## Task list

- [x] Write in Markdown
- [x] Check the live preview
- [ ] Export HTML or copy Markdown

\`\`\`ts
export function greet(name: string): string {
  return \`Hello, \${name}\`;
}
\`\`\`

> Plain text ages better than every proprietary file format.
`;
