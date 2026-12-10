'use client';

import { useMemo, useState } from 'react';
import { Check, Output, TextField } from '@/components/tools/shared';
import {
  collapseSpaces,
  plainPunctuation,
  removeBlankLines,
  stripHtml,
  trimLines,
  unwrapLines,
} from '@/lib/text/transform';

const SAMPLE =
  '<p>Text copied from a PDF often has  extra   spaces\nand hard line-\nbreaks inside one paragraph.</p>\n\n\n“Curly quotes” — and invisible​ spaces.';

export function TextCleanerTool() {
  const [text, setText] = useState(SAMPLE);
  const [doStripHtml, setDoStripHtml] = useState(true);
  const [doPlainPunct, setDoPlainPunct] = useState(true);
  const [doUnwrap, setDoUnwrap] = useState(true);
  const [doCollapse, setDoCollapse] = useState(true);
  const [doTrim, setDoTrim] = useState(true);
  const [doRemoveBlank, setDoRemoveBlank] = useState(false);

  const cleaned = useMemo(() => {
    let out = text;
    if (doStripHtml) out = stripHtml(out);
    if (doPlainPunct) out = plainPunctuation(out);
    if (doUnwrap) out = unwrapLines(out);
    if (doCollapse) out = collapseSpaces(out);
    if (doTrim) out = trimLines(out);
    if (doRemoveBlank) out = removeBlankLines(out);
    return out;
  }, [text, doStripHtml, doPlainPunct, doUnwrap, doCollapse, doTrim, doRemoveBlank]);

  return (
    <div className="grid gap-6">
      <TextField
        label="Messy text"
        value={text}
        onChange={setText}
        rows={7}
        placeholder="Paste text from a PDF, web page or email..."
        testId="cleaner-input"
      />

      <fieldset className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Clean-up rules</legend>
        <Check label="Strip HTML tags" checked={doStripHtml} onChange={setDoStripHtml} />
        <Check
          label="Plain punctuation & remove hidden chars"
          checked={doPlainPunct}
          onChange={setDoPlainPunct}
        />
        <Check label="Join broken PDF lines" checked={doUnwrap} onChange={setDoUnwrap} />
        <Check label="Collapse repeated spaces" checked={doCollapse} onChange={setDoCollapse} />
        <Check label="Trim start and end of lines" checked={doTrim} onChange={setDoTrim} />
        <Check label="Remove all blank lines" checked={doRemoveBlank} onChange={setDoRemoveBlank} />
      </fieldset>

      <Output
        label="Cleaned text"
        text={cleaned}
        filename="cleaned-text.txt"
        testId="cleaner-output"
        rows={7}
      />
    </div>
  );
}
