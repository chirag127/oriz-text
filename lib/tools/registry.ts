// Single source of truth for every tool: sidebar, home grid, sitemap, page copy and JSON-LD.
// Server-only usage (pages, layout, sitemap); client tool components never import it.

export type ToolGroupId = 'count' | 'convert' | 'compare' | 'language' | 'generate' | 'write';

export interface ToolGroup {
  readonly id: ToolGroupId;
  readonly title: string;
  readonly blurb: string;
}

export interface ToolStep {
  readonly title: string;
  readonly text: string;
}

export interface ToolFaq {
  readonly question: string;
  readonly answer: string;
}

export interface ToolDef {
  readonly slug: string;
  readonly group: ToolGroupId;
  readonly name: string;
  readonly shortName: string;
  readonly tagline: string;
  readonly description: string;
  /** True when the tool sends text to an AI service on request. No ads next to AI output. */
  readonly ai: boolean;
  readonly steps: readonly ToolStep[];
  readonly faqs: readonly ToolFaq[];
}

export const TOOL_GROUPS: readonly ToolGroup[] = [
  { id: 'count', title: 'Count and analyze', blurb: 'Words, readability, language and characters.' },
  { id: 'convert', title: 'Convert and clean', blurb: 'Case, lines, whitespace, find and replace.' },
  { id: 'compare', title: 'Compare and format', blurb: 'Diff two texts and write Markdown.' },
  { id: 'language', title: 'Speak and translate', blurb: 'Read aloud, transliterate and translate.' },
  { id: 'generate', title: 'Generate', blurb: 'Placeholder text and name ideas.' },
  { id: 'write', title: 'AI writing help', blurb: 'Summarize, rewrite, draft and headline ideas.' },
];

const PRIVATE =
  'No. The tool runs in your browser. Your text is processed on your device and is not uploaded to our servers.';
const AI_PRIVACY =
  'The offline parts run on your device. When you press an AI button, only the text in that box is sent to the AI service chosen in AI settings, or answered on this device if you set it up. Do not paste private data.';

export const TOOLS: readonly ToolDef[] = [
  {
    slug: 'word-counter',
    group: 'count',
    name: 'Word counter',
    shortName: 'Word counter',
    tagline: 'Count words, characters, sentences and paragraphs as you type.',
    description:
      'Free word and character counter with sentences, paragraphs, reading and speaking time, top keywords and social post limits. Runs in your browser.',
    ai: false,
    steps: [
      { title: 'Paste or type', text: 'Add your text to the box. Counts update on every key press.' },
      {
        title: 'Read the numbers',
        text: 'See words, characters with and without spaces, sentences and time.',
      },
      {
        title: 'Check limits',
        text: 'Compare against common limits such as a post, a title or a meta description.',
      },
    ],
    faqs: [
      {
        question: 'How are words counted?',
        answer:
          'Words are found with the browser word segmenter (Intl.Segmenter), so Hindi, Tamil and other scripts count correctly, and punctuation is not counted as a word.',
      },
      {
        question: 'How is reading time worked out?',
        answer: 'Reading time assumes 200 words per minute and speaking time assumes 130 words per minute.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'readability',
    group: 'count',
    name: 'Readability checker',
    shortName: 'Readability',
    tagline: 'Flesch reading ease, grade level and five more readability scores.',
    description:
      'Check English readability with Flesch reading ease, Flesch-Kincaid grade, Gunning fog, SMOG, Coleman-Liau and ARI, plus long-sentence hints.',
    ai: false,
    steps: [
      { title: 'Paste English text', text: 'Use at least a few full sentences for a useful score.' },
      { title: 'Read the scores', text: 'Each formula gives a grade level; the average is shown on top.' },
      { title: 'Fix long sentences', text: 'Sentences over 25 words are listed so you can split them.' },
    ],
    faqs: [
      {
        question: 'What is a good Flesch reading ease score?',
        answer:
          'For general readers aim for 60 or higher. Scores of 60 to 70 match plain English for readers aged about 13 to 15.',
      },
      {
        question: 'Do the formulas work for Hindi or other languages?',
        answer:
          'No. These formulas were built for English syllable and sentence patterns, so scores for other languages are not meaningful.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'language-detector',
    group: 'count',
    name: 'Language detector',
    shortName: 'Detect language',
    tagline: 'Find which language a text is written in, offline.',
    description:
      'Detect the language of any text with an offline trigram model, and with Chrome built-in language detection when available. Supports Indian languages.',
    ai: false,
    steps: [
      { title: 'Paste text', text: 'A sentence or more gives the best result.' },
      { title: 'See the guesses', text: 'The top languages are listed with a confidence score.' },
      {
        title: 'Confirm in Chrome',
        text: 'If your browser has built-in language detection, it adds a second opinion.',
      },
    ],
    faqs: [
      {
        question: 'Which languages are supported?',
        answer:
          'The offline model (franc-min) covers the most widely spoken languages, including Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi and Urdu.',
      },
      {
        question: 'Why is a short text detected wrongly?',
        answer: 'Very short text has too few letter patterns. Add a full sentence or two.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'unicode-inspector',
    group: 'count',
    name: 'Unicode character inspector',
    shortName: 'Unicode inspector',
    tagline: 'See code points, UTF-8 bytes and escapes for every character.',
    description:
      'Inspect each character in a text: Unicode code point, decimal value, UTF-8 bytes, HTML entity and JavaScript escape. Finds hidden zero-width characters.',
    ai: false,
    steps: [
      { title: 'Paste text', text: 'Paste the text that looks odd or has hidden characters.' },
      { title: 'Read the table', text: 'Each character shows its code point, bytes and escapes.' },
      { title: 'Copy an escape', text: 'Use the HTML entity or JavaScript escape in your code.' },
    ],
    faqs: [
      {
        question: 'How do I find invisible characters?',
        answer:
          'Zero-width spaces and joiners show as empty cells with code points such as U+200B. The text cleaner tool can remove them.',
      },
      {
        question: 'Why does one emoji show several rows?',
        answer:
          'Many emoji are built from several code points joined together, such as a base and a skin tone.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'case-converter',
    group: 'convert',
    name: 'Case converter',
    shortName: 'Case converter',
    tagline: 'UPPER, lower, Title, Sentence, camelCase, snake_case and more.',
    description:
      'Convert text to uppercase, lowercase, title case, sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and other styles.',
    ai: false,
    steps: [
      { title: 'Paste text', text: 'Paste a sentence, a heading or a list of names.' },
      { title: 'Pick a case', text: 'Choose one of 15 styles. Code styles convert each line on its own.' },
      { title: 'Copy the result', text: 'Copy or download the converted text.' },
    ],
    faqs: [
      {
        question: 'Which words stay small in title case?',
        answer:
          'Short words such as a, an, the, and, of, in and to stay lowercase unless they are the first or last word.',
      },
      {
        question: 'How do I convert many variable names at once?',
        answer:
          'Put one name on each line. camelCase, snake_case and other code styles convert line by line.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'text-cleaner',
    group: 'convert',
    name: 'Text cleaner',
    shortName: 'Text cleaner',
    tagline: 'Remove extra spaces, blank lines, line breaks and HTML tags.',
    description:
      'Clean pasted text: collapse spaces, trim lines, remove blank lines, join broken PDF lines, strip HTML tags and replace curly quotes and hidden characters.',
    ai: false,
    steps: [
      { title: 'Paste messy text', text: 'Text copied from a PDF, a web page or an email works well.' },
      { title: 'Tick the clean-ups', text: 'Choose which fixes to apply. They run in a fixed, safe order.' },
      { title: 'Copy clean text', text: 'Copy or download the result.' },
    ],
    faqs: [
      {
        question: 'How do I fix line breaks in text copied from a PDF?',
        answer:
          'Tick "Join broken lines". Lines inside a paragraph are joined, hyphenated word breaks are repaired, and blank lines between paragraphs stay.',
      },
      {
        question: 'What does "plain punctuation" change?',
        answer:
          'Curly quotes become straight quotes, long dashes become hyphens, the ellipsis character becomes three dots, and zero-width characters are removed.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'line-tools',
    group: 'convert',
    name: 'Sort and dedupe lines',
    shortName: 'Line tools',
    tagline: 'Sort, remove duplicates, reverse, shuffle and number lines.',
    description:
      'Sort lines alphabetically or by number, remove duplicate lines, reverse or shuffle a list, add line numbers, prefixes and suffixes. Free and private.',
    ai: false,
    steps: [
      { title: 'Paste a list', text: 'One item per line.' },
      {
        title: 'Choose an action',
        text: 'Sort, dedupe, reverse, shuffle, number, or add a prefix and suffix.',
      },
      { title: 'Copy the list', text: 'The result replaces nothing until you copy it.' },
    ],
    faqs: [
      {
        question: 'Does natural sort handle numbers?',
        answer: 'Yes. With "Numbers in order" on, item 2 comes before item 10.',
      },
      {
        question: 'Which copy is kept when removing duplicates?',
        answer: 'The first copy is kept and later copies are removed. The count of removed lines is shown.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'find-replace',
    group: 'convert',
    name: 'Find and replace',
    shortName: 'Find and replace',
    tagline: 'Plain or regex find and replace with match count.',
    description:
      'Find and replace text online with plain text or regular expressions, case and whole-word options, capture groups like $1, and a live match count.',
    ai: false,
    steps: [
      { title: 'Paste text', text: 'Add the text you want to change.' },
      { title: 'Enter find and replace', text: 'Turn on regex for patterns. Use $1 or $<name> for groups.' },
      { title: 'Check and copy', text: 'The match count updates live. Copy the result.' },
    ],
    faqs: [
      {
        question: 'Which regex syntax is used?',
        answer:
          'JavaScript regular expressions with the u flag. Invalid patterns show the error message instead of changing text.',
      },
      {
        question: 'How do I delete every match?',
        answer: 'Leave the replace box empty.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'slug-generator',
    group: 'convert',
    name: 'URL slug generator',
    shortName: 'Slug generator',
    tagline: 'Turn titles into clean URL slugs, one per line.',
    description:
      'Make SEO-friendly URL slugs from titles: accents removed, symbols dropped, words joined by hyphens or underscores, with an optional length limit.',
    ai: false,
    steps: [
      { title: 'Paste titles', text: 'One title per line for a batch.' },
      { title: 'Set options', text: 'Pick the separator, lowercase and a maximum length.' },
      { title: 'Copy slugs', text: 'Each line gets its own slug.' },
    ],
    faqs: [
      {
        question: 'What happens to accents and symbols?',
        answer: 'Accents are removed (é becomes e), & becomes "and", and other symbols are dropped.',
      },
      {
        question: 'Does the length limit cut words in half?',
        answer: 'No. The slug is cut at the last full word that fits.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'fancy-text',
    group: 'convert',
    name: 'Fancy text and reverse text',
    shortName: 'Fancy text',
    tagline: 'Bold, italic, script and upside-down Unicode text for bios.',
    description:
      'Generate Unicode bold, italic, script, monospace, double-struck, circled, small caps and upside-down text, and reverse text or word order.',
    ai: false,
    steps: [
      { title: 'Type a short text', text: 'A name or a short line works best.' },
      { title: 'Pick a style', text: 'Every style is shown at once.' },
      { title: 'Copy and paste', text: 'Paste the result into a bio, a post or a chat.' },
    ],
    faqs: [
      {
        question: 'Are fancy letters accessible?',
        answer:
          'Not always. Screen readers may read math letters one by one or skip them. Use them for short decoration, not for important text.',
      },
      {
        question: 'Why do some letters not change?',
        answer: 'Unicode has no styled version for every character, so digits and symbols may stay plain.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'text-diff',
    group: 'compare',
    name: 'Text compare (diff)',
    shortName: 'Text diff',
    tagline: 'Compare two texts line by line or word by word.',
    description:
      'Compare two versions of a text and see added and removed lines or words. Ignore spaces or case, show only changes, copy a unified diff.',
    ai: false,
    steps: [
      { title: 'Paste both versions', text: 'Original on the left, changed text on the right.' },
      { title: 'Pick a view', text: 'Lines for documents and code, words for prose edits.' },
      { title: 'Copy the diff', text: 'Copy the changes as plain text with + and - marks.' },
    ],
    faqs: [
      {
        question: 'Which diff algorithm is used?',
        answer: 'The Myers algorithm from the open-source diff library, the same idea used by git.',
      },
      {
        question: 'Can I ignore whitespace changes?',
        answer: 'Yes. Tick "Ignore spaces" to skip changes in indentation and spacing.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'markdown-editor',
    group: 'compare',
    name: 'Markdown editor and preview',
    shortName: 'Markdown editor',
    tagline: 'Write Markdown with live preview, outline and HTML export.',
    description:
      'Free online Markdown editor with live GitHub-flavored preview, tables, task lists, a table of contents, autosave, and standalone HTML export.',
    ai: false,
    steps: [
      { title: 'Write Markdown', text: 'Type on the left. The preview updates as you type.' },
      { title: 'Use the outline', text: 'Headings become a table of contents with links.' },
      { title: 'Export', text: 'Download Markdown or a standalone HTML file, or print to PDF.' },
    ],
    faqs: [
      {
        question: 'Is the preview safe for pasted HTML?',
        answer: 'Yes. The HTML is cleaned with DOMPurify, which removes scripts and event handlers.',
      },
      {
        question: 'Where is my draft saved?',
        answer: 'In your browser local storage on this device only. Clear it with the Reset button.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'text-to-speech',
    group: 'language',
    name: 'Text to speech',
    shortName: 'Text to speech',
    tagline: 'Read text aloud with your device voices, with highlighting.',
    description:
      'Free text to speech in your browser: pick a voice, set speed, pitch and volume, and follow the sentence being read. Indian English and Hindi voices where installed.',
    ai: false,
    steps: [
      { title: 'Paste text', text: 'Paste an article, notes or a story.' },
      { title: 'Pick a voice', text: 'Voices come from your device and browser. Set speed and pitch.' },
      { title: 'Play', text: 'The current sentence is highlighted. Pause, resume or stop at any time.' },
    ],
    faqs: [
      {
        question: 'Why are the voices different on each device?',
        answer:
          'The tool uses the Web Speech API, which reads with the voices installed in your operating system and browser.',
      },
      {
        question: 'Can I download the audio?',
        answer:
          'Not yet. Browsers do not expose the speech audio to web pages. Use your device screen recorder.',
      },
      {
        question: 'Is my text uploaded?',
        answer:
          'Some browsers use online voices that the browser vendor runs. Pick a voice marked local to keep text on the device.',
      },
    ],
  },
  {
    slug: 'transliterate',
    group: 'language',
    name: 'Indian script transliteration',
    shortName: 'Transliterate',
    tagline: 'Convert between Devanagari, Tamil, Bengali, Roman and more.',
    description:
      'Transliterate text between Indian scripts: Devanagari, Bengali, Gurmukhi, Gujarati, Odia, Tamil, Telugu, Kannada, Malayalam, ITRANS and IAST. Works offline.',
    ai: false,
    steps: [
      { title: 'Pick scripts', text: 'Choose the script you have and the script you want.' },
      { title: 'Type or paste', text: 'For Roman input use ITRANS, for example "namaste bhArata".' },
      { title: 'Copy', text: 'The converted text appears at once.' },
    ],
    faqs: [
      {
        question: 'Is transliteration the same as translation?',
        answer: 'No. Transliteration changes the letters, not the language. "नमस्ते" becomes "namaste".',
      },
      {
        question: 'Why does Tamil look different from the source?',
        answer: 'Tamil script has fewer consonants than Devanagari, so some sounds share one letter.',
      },
      { question: 'Is my text uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'translate',
    group: 'language',
    name: 'Translate text',
    shortName: 'Translate',
    tagline: 'Translate with Chrome built-in AI first, then an AI service.',
    description:
      'Translate text between English, Hindi, Bengali, Tamil, Telugu, Marathi, Kannada and more. Uses the on-device Chrome Translator when available.',
    ai: true,
    steps: [
      { title: 'Paste text', text: 'Choose the source language or let the tool detect it.' },
      { title: 'Pick the target', text: 'Indian and world languages are listed.' },
      {
        title: 'Translate',
        text: 'Chrome translates on your device when it can; otherwise an AI service is used after you agree.',
      },
    ],
    faqs: [
      {
        question: 'Which browsers translate on the device?',
        answer:
          'Desktop Chrome with the built-in Translator API. Other browsers fall back to the AI service you chose in AI settings.',
      },
      {
        question: 'How good is machine translation?',
        answer:
          'Good for understanding, not for legal or medical text. Ask a fluent speaker to check important text.',
      },
      { question: 'Is my text uploaded?', answer: AI_PRIVACY },
    ],
  },
  {
    slug: 'lorem-ipsum',
    group: 'generate',
    name: 'Lorem ipsum generator',
    shortName: 'Lorem ipsum',
    tagline: 'Placeholder paragraphs, sentences or words for mockups.',
    description:
      'Generate lorem ipsum placeholder text by paragraphs, sentences or words, with or without the classic opening, ready to copy into designs.',
    ai: false,
    steps: [
      { title: 'Pick a unit', text: 'Paragraphs, sentences or words.' },
      { title: 'Set the amount', text: 'From 1 to 500.' },
      { title: 'Copy', text: 'Copy the text or make a new batch.' },
    ],
    faqs: [
      {
        question: 'What does lorem ipsum mean?',
        answer: 'It is scrambled Latin from a text by Cicero, used since the 1500s as neutral filler text.',
      },
      {
        question: 'Can I skip "Lorem ipsum dolor sit amet"?',
        answer: 'Yes. Turn off "Start with the classic opening".',
      },
      { question: 'Is anything uploaded?', answer: PRIVATE },
    ],
  },
  {
    slug: 'name-generator',
    group: 'generate',
    name: 'Brand and username generator',
    shortName: 'Name generator',
    tagline: 'Brand, startup, product and username ideas from your keywords.',
    description:
      'Generate brand, startup, product, username and repo name ideas from keywords and a vibe, with a brandability score and quick domain and GitHub checks.',
    ai: true,
    steps: [
      { title: 'Add keywords', text: 'One to three words about your idea.' },
      { title: 'Pick a vibe and type', text: 'Techy, playful, luxe, minimal and more.' },
      {
        title: 'Check names',
        text: 'Scores and likely availability are shown; open the check links to confirm.',
      },
    ],
    faqs: [
      {
        question: 'Does the tool check if a domain is free?',
        answer:
          'It estimates likelihood offline from length and spelling and gives links to check .com, GitHub and npm. It never queries WHOIS itself.',
      },
      {
        question: 'Are the ideas the same every time?',
        answer: 'The same keywords and seed give the same list. Press "More ideas" for a new seed.',
      },
      { question: 'Is my text uploaded?', answer: AI_PRIVACY },
    ],
  },
  {
    slug: 'summarizer',
    group: 'write',
    name: 'Text summarizer',
    shortName: 'Summarizer',
    tagline: 'Offline key-sentence summary, or an AI summary on request.',
    description:
      'Summarize articles and notes: an instant offline key-sentence summary, Chrome built-in Summarizer when available, or an AI summary when you ask for it.',
    ai: true,
    steps: [
      { title: 'Paste text', text: 'An article, a report or meeting notes.' },
      { title: 'Get the offline summary', text: 'The key sentences are picked on your device at once.' },
      { title: 'Ask AI if needed', text: 'Use Chrome Summarizer or the AI button for a rewritten summary.' },
    ],
    faqs: [
      {
        question: 'How does the offline summary work?',
        answer:
          'Each sentence gets a score from how often its words appear in the whole text. The top sentences are shown in their original order.',
      },
      {
        question: 'Can AI summaries be wrong?',
        answer: 'Yes. AI can miss or invent details. Check names, numbers and dates against the original.',
      },
      { question: 'Is my text uploaded?', answer: AI_PRIVACY },
    ],
  },
  {
    slug: 'rewriter',
    group: 'write',
    name: 'Grammar fixer and rewriter',
    shortName: 'Rewriter',
    tagline: 'Fix grammar, change tone, simplify or shorten with AI.',
    description:
      'Fix grammar and spelling, make text clearer, shorter, more formal, more casual or plain English, or turn it into bullet points with optional AI help.',
    ai: true,
    steps: [
      { title: 'Paste text', text: 'A paragraph, an email or a post.' },
      {
        title: 'Pick what to change',
        text: 'Grammar, clearer, shorter, formal, casual, plain English or bullets.',
      },
      { title: 'Review the result', text: 'Edit the AI result before you use it.' },
    ],
    faqs: [
      {
        question: 'Which AI service is used?',
        answer:
          'The chain set in AI settings: free keyless services first, then on-device AI, then your own keys. You can reorder or turn off each one.',
      },
      {
        question: 'Does it change my meaning?',
        answer: 'It is told to keep the meaning, but always read the result before you use it.',
      },
      { question: 'Is my text uploaded?', answer: AI_PRIVACY },
    ],
  },
  {
    slug: 'writing-assistant',
    group: 'write',
    name: 'AI writing assistant',
    shortName: 'Writing assistant',
    tagline: 'Draft articles, emails, stories and poems, then continue them.',
    description:
      'Draft a blog post, email, essay, story, poem or song from a topic with a chosen style, tone and length, then continue writing where you stopped.',
    ai: true,
    steps: [
      { title: 'Describe the topic', text: 'One or two lines about what to write.' },
      { title: 'Pick type, style and tone', text: 'Choose length too.' },
      { title: 'Draft and continue', text: 'Edit the draft, then ask AI to continue from the end.' },
    ],
    faqs: [
      {
        question: 'Can I publish AI drafts?',
        answer: 'Edit them first. Check facts, add your own voice and make sure the text is original.',
      },
      {
        question: 'Is the draft saved?',
        answer: 'The draft stays in this tab. Copy or download it before you close the page.',
      },
      { question: 'Is my text uploaded?', answer: AI_PRIVACY },
    ],
  },
  {
    slug: 'headline-ideas',
    group: 'write',
    name: 'Headline idea generator',
    shortName: 'Headline ideas',
    tagline: 'Title and headline ideas from a topic, with length checks.',
    description:
      'Get headline and title ideas for posts, videos and emails from proven templates, or ask AI for more, with character counts for SEO titles.',
    ai: true,
    steps: [
      { title: 'Enter a topic', text: 'For example "save tax on salary".' },
      { title: 'Browse ideas', text: 'Template headlines appear at once, offline.' },
      { title: 'Ask AI for more', text: 'Optional. Check length against the 60-character title guide.' },
    ],
    faqs: [
      {
        question: 'How long should an SEO title be?',
        answer: 'About 50 to 60 characters, so search results do not cut it off.',
      },
      {
        question: 'Are template headlines clickbait?',
        answer: 'They are common patterns. Pick ones your article can honestly deliver on.',
      },
      { question: 'Is my text uploaded?', answer: AI_PRIVACY },
    ],
  },
];

export type ToolSlug = (typeof TOOLS)[number]['slug'];

export const toolHref = (slug: string): string => `/${slug}/`;

export function getTool(slug: string): ToolDef {
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}

export function getRelatedTools(slug: string, limit = 4): ToolDef[] {
  const tool = getTool(slug);
  const same = TOOLS.filter((t) => t.group === tool.group && t.slug !== slug);
  const others = TOOLS.filter((t) => t.group !== tool.group);
  return [...same, ...others].slice(0, limit);
}
