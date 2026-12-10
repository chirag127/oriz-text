'use client';

import { useEffect, useMemo, useState } from 'react';
import { Actions, CopyButton, DownloadButton, TextField } from '@/components/tools/shared';
import { Button } from '@/components/ui/button';
import { docStats, exportHtmlDocument, extractToc, SAMPLE_MARKDOWN } from '@/lib/text/markdown';

const DRAFT_KEY = 'oriz-text:markdown-draft';

export function MarkdownEditorTool() {
  const [md, setMd] = useState(SAMPLE_MARKDOWN);
  const [html, setHtml] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) setMd(saved);
    } catch {
      // Storage blocked: start from the sample.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(DRAFT_KEY, md);
    } catch {
      // Storage full or blocked.
    }
  }, [md, loaded]);

  useEffect(() => {
    let active = true;
    void import('@/lib/text/markdown-render').then(({ renderMarkdownHtml }) => {
      if (active) setHtml(renderMarkdownHtml(md));
    });
    return () => {
      active = false;
    };
  }, [md]);

  const toc = useMemo(() => extractToc(md), [md]);
  const stats = useMemo(() => docStats(md), [md]);
  const title = toc[0]?.text ?? 'Document';

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <TextField label="Markdown" value={md} onChange={setMd} rows={22} testId="md-input" dir="ltr" />
        <div className="grid gap-1.5">
          <p className="text-sm font-medium" id="md-preview-label">
            Preview
          </p>
          <section
            aria-labelledby="md-preview-label"
            className="md-preview min-h-32 overflow-auto rounded-md border p-4 text-sm"
            data-testid="md-preview"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized by DOMPurify in markdown-render.ts
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        {stats.words} words, {stats.chars} characters, {stats.lines} lines, about {stats.readingMinutes} min
        read. Draft autosaves on this device.
      </p>
      <Actions>
        <CopyButton text={md} label="Copy Markdown" />
        <CopyButton text={html} label="Copy HTML" />
        <DownloadButton
          text={md}
          filename="document.md"
          label="Download .md"
          type="text/markdown;charset=utf-8"
        />
        <DownloadButton
          text={exportHtmlDocument(title, html)}
          filename="document.html"
          label="Download .html"
          type="text/html;charset=utf-8"
        />
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          Print / PDF
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setMd(SAMPLE_MARKDOWN)}>
          Reset to sample
        </Button>
      </Actions>
      {toc.length > 0 && (
        <nav aria-label="Document outline" className="rounded-lg border p-4">
          <h2 className="mb-2 text-base font-semibold">Outline</h2>
          <ul className="space-y-1 text-sm">
            {toc.map((item) => (
              <li key={item.slug} style={{ paddingLeft: `${(item.level - 1) * 0.75}rem` }}>
                <a href={`#${item.slug}`} className="hover:underline">
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
