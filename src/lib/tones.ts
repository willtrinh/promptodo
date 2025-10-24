export type ToneValue = "motivational" | "sarcastic" | "epic" | "chaotic";

export interface ToneOption {
  value: ToneValue;
  label: string;
  description: string;
  prompt: string;
  emojiAlt: string;
  emojiImage: string;
}

export const toneOptions: ToneOption[] = [
  {
    value: "motivational",
    label: "Motivational",
    description: "Turn chores into rallying cries.",
    prompt:
      "Rewrite this task so it sounds inspiring, poetic, and motivating. Keep it punchy and under 20 words.",
    emojiAlt: "Fluent 3D flexed biceps emoji",
    emojiImage: "/emoji/biceps.png",
  },
  {
    value: "sarcastic",
    label: "Sarcastic",
    description: "Like a manager who has seen it all.",
    prompt:
      "Rewrite this task with dry humor and sarcasm. Keep it sharp, witty, and under 20 words.",
    emojiAlt: "Fluent 3D smirking face emoji",
    emojiImage: "/emoji/upside-down.png",
  },
  {
    value: "epic",
    label: "Epic",
    description: "Straight out of a fantasy quest log.",
    prompt:
      "Rewrite this task as if it belongs in an epic fantasy saga. Make it dramatic and under 20 words.",
    emojiAlt: "Fluent 3D crossed swords emoji",
    emojiImage: "/emoji/exploding.png",
  },
  {
    value: "chaotic",
    label: "Chaotic",
    description: "Unhinged brilliance encouraged.",
    prompt:
      "Rewrite this task in a chaotic yet delightful tone. Embrace weirdness, but keep it under 20 words.",
    emojiAlt: "Fluent 3D collision emoji",
    emojiImage: "/emoji/devil.png",
  },
];

export function isToneValue(value: unknown): value is ToneValue {
  return toneOptions.some((option) => option.value === value);
}

export function fallbackRewrite(task: string, tone: ToneValue): string {
  const base = task.trim();
  switch (tone) {
    case "motivational":
      return `Summon your inner hero: ${base}.`;
    case "sarcastic":
      return `Apparently we must ${base}, again.`;
    case "epic":
      return `Quest issued: ${base}, destiny awaits.`;
    case "chaotic":
    default:
      return `Roll initiative and ${base} like chaos royalty.`;
  }
}
