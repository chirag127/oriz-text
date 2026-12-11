'use client';

import { useMemo, useState } from 'react';
import { AiBox } from '@/components/ai/AiBox';
import { CopyButton, InputField } from '@/components/tools/shared';
import { Badge } from '@/components/ui/badge';
import { headlineIdeas } from '@/lib/text/headlines';

export function HeadlineIdeasTool() {
  const [topic, setTopic] = useState('save tax on salary');
  const ideas = useMemo(() => headlineIdeas(topic), [topic]);

  return (
    <div className="grid gap-6">
      <InputField label="Topic" value={topic} onChange={setTopic} placeholder="what your article is about" />
      <ul className="divide-y rounded-lg border" data-testid="headline-list">
        {ideas.map((idea) => (
          <li key={idea.text} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <span>{idea.text}</span>
            <span className="flex items-center gap-2">
              <Badge variant={idea.fitsSeoTitle ? 'secondary' : 'outline'}>
                {idea.length} chars{idea.fitsSeoTitle ? '' : ' · long'}
              </Badge>
              <CopyButton text={idea.text} label="Copy" />
            </span>
          </li>
        ))}
      </ul>
      <AiBox
        feature="headline"
        label="More headline ideas with AI"
        instruction="Write 10 honest, specific headline ideas for an article on the user's topic. Under 60 characters each. One per line, no numbering, no quotes, no clickbait."
        input={topic}
        outputLabel="AI headline ideas (editable)"
      />
    </div>
  );
}
