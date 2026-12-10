// Browser-only Markdown -> sanitized HTML renderer. Dynamically imported by the Markdown page
// so marked + DOMPurify stay off the first-load bundle of every other route.
import DOMPurify from 'dompurify';
import { Marked } from 'marked';
import { headingSlug } from './markdown';

let hooked = false;

function ensurePurifyHook(): void {
  if (hooked || typeof window === 'undefined') return;
  hooked = true;
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    // GFM task-list checkboxes have no label; give them one so screen readers announce state.
    if (node.tagName === 'INPUT' && node.getAttribute('type') === 'checkbox') {
      node.setAttribute('aria-label', node.hasAttribute('checked') ? 'Task done' : 'Task not done');
    }
    if (node.tagName === 'A' && node.getAttribute('href')?.startsWith('http')) {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    }
  });
}

export function renderMarkdownHtml(md: string): string {
  ensurePurifyHook();
  const seen = new Map<string, number>();
  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const plain = html.replace(/<[^>]+>/g, '');
        const slug = headingSlug(plain, seen);
        return `<h${depth} id="${slug}">${html}</h${depth}>\n`;
      },
    },
  });
  const raw = marked.parse(md, { async: false }) as string;
  return DOMPurify.sanitize(raw, {
    ADD_ATTR: ['target', 'rel', 'id', 'class', 'align'],
    ADD_TAGS: ['input'],
    FORBID_ATTR: ['style', 'onerror', 'onload'],
  });
}
