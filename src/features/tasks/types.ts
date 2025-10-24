import type { ToneValue } from '@/lib/tones';

export type RewriteSource = 'openai' | 'fallback';

export type Task = {
  id: string;
  original: string;
  rewritten: string;
  tone: ToneValue;
  completed: boolean;
  createdAt: number;
  rewriteSource: RewriteSource;
  isGenerating?: boolean;
};
