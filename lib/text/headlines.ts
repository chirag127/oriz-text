// Offline headline templates (no AI). Each template fills the topic into a proven headline pattern.

const TEMPLATES: readonly ((topic: string, year: number) => string)[] = [
  (t) => `How to ${t}: A Step-by-Step Guide`,
  (t) => `${t}: The Complete Beginner's Guide`,
  (t, y) => `${t} in ${y}: What You Need to Know`,
  (t) => `7 Simple Ways to ${t}`,
  (t) => `10 Mistakes to Avoid When You ${t}`,
  (t) => `The Easiest Way to ${t} (Even If You Are Busy)`,
  (t) => `Why Most People Fail to ${t}, and How You Can Succeed`,
  (t) => `${t}: Myths vs Facts`,
  (t) => `What I Learned When I Tried to ${t}`,
  (t) => `A Quick Checklist to ${t}`,
  (t) => `${t} Explained in 5 Minutes`,
  (t) => `Do You Really Need to ${t}? An Honest Look`,
  (t) => `The Only ${t} Guide You Will Need`,
  (t) => `${t}: Questions People Ask Most`,
  (t) => `Before You ${t}, Read This`,
];

const titleWord = (w: string): string => (w ? (w[0] ?? '').toUpperCase() + w.slice(1) : w);

export interface HeadlineIdea {
  readonly text: string;
  readonly length: number;
  readonly fitsSeoTitle: boolean;
}

/** Fills the topic into each template. `sentenceTopic` keeps the topic as typed inside "How to ..." forms. */
export function headlineIdeas(topic: string, year = new Date().getFullYear()): HeadlineIdea[] {
  const raw = topic
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '');
  if (!raw) return [];
  const verbPhrase = raw.replace(/^how to\s+/i, '');
  const titled = verbPhrase.split(' ').map(titleWord).join(' ');
  return TEMPLATES.map((fn, i) => {
    const text = fn(i === 1 || i === 2 || i === 7 || i === 10 || i === 13 ? titled : verbPhrase, year);
    return { text, length: [...text].length, fitsSeoTitle: [...text].length <= 60 };
  });
}
