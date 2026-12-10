import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found | Oriz Text',
  description: 'This page does not exist. Pick one of the free text tools instead.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">This page does not exist. Try one of these tools instead:</p>
      <ul className="grid gap-2">
        <li>
          <Link className="font-medium hover:underline" href="/">
            All text tools
          </Link>
        </li>
        <li>
          <Link className="font-medium hover:underline" href="/word-counter/">
            Word counter
          </Link>
        </li>
        <li>
          <Link className="font-medium hover:underline" href="/case-converter/">
            Case converter
          </Link>
        </li>
        <li>
          <Link className="font-medium hover:underline" href="/markdown-editor/">
            Markdown editor
          </Link>
        </li>
      </ul>
    </div>
  );
}
