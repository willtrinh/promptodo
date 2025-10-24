import type { ToneValue } from '@/lib/tones';

export const STORAGE_KEY = 'promptodo:tasks:v1';
export const DEFAULT_TONE: ToneValue = 'motivational';
export const LOADING_DOT_DELAYS = [0, 0.2, 0.4] as const;

export const toneBadgeStyles: Record<ToneValue, string> = {
  motivational: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  chaotic: 'border-violet-200 bg-violet-50 text-violet-700',
  epic: 'border-amber-200 bg-amber-50 text-amber-700',
  sarcastic: 'border-rose-200 bg-rose-50 text-rose-700',
};

