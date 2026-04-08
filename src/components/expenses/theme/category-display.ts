/** Display-only mapping per specs/006 — stable per category string. */

export type CategoryHue =
  | "food"
  | "travel"
  | "shopping"
  | "home"
  | "health"
  | "fun"
  | "hash0"
  | "hash1"
  | "hash2"
  | "hash3"
  | "hash4"
  | "hash5";

export type CategoryDisplay = {
  emoji: string;
  hue: CategoryHue;
};

const PRESETS: { keywords: string[]; emoji: string; hue: CategoryHue }[] = [
  { keywords: ["food", "dining", "grocery"], emoji: "🎉", hue: "food" },
  { keywords: ["travel", "transport", "fuel"], emoji: "🚗", hue: "travel" },
  { keywords: ["shop", "shopping", "retail"], emoji: "🛍️", hue: "shopping" },
  { keywords: ["bill", "utilities", "rent"], emoji: "🏠", hue: "home" },
  { keywords: ["health", "medical"], emoji: "💊", hue: "health" },
  { keywords: ["entertainment", "fun"], emoji: "🎬", hue: "fun" },
];

function hashBucket(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % 6;
}

/** Tailwind classes for category pill (light + dark). */
export const CATEGORY_HUE_BADGE_CLASS: Record<CategoryHue, string> = {
  food:
    "border-amber-200/90 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100",
  travel:
    "border-sky-200/90 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/45 dark:text-sky-100",
  shopping:
    "border-fuchsia-200/90 bg-fuchsia-50 text-fuchsia-950 dark:border-fuchsia-800 dark:bg-fuchsia-950/45 dark:text-fuchsia-100",
  home:
    "border-cyan-200/90 bg-cyan-50 text-cyan-950 dark:border-cyan-800 dark:bg-cyan-950/45 dark:text-cyan-100",
  health:
    "border-emerald-200/90 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100",
  fun:
    "border-violet-200/90 bg-violet-50 text-violet-950 dark:border-violet-800 dark:bg-violet-950/45 dark:text-violet-100",
  hash0:
    "border-rose-200/80 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100",
  hash1:
    "border-lime-200/80 bg-lime-50 text-lime-950 dark:border-lime-800 dark:bg-lime-950/35 dark:text-lime-100",
  hash2:
    "border-orange-200/80 bg-orange-50 text-orange-950 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-100",
  hash3:
    "border-teal-200/80 bg-teal-50 text-teal-950 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-100",
  hash4:
    "border-indigo-200/80 bg-indigo-50 text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-100",
  hash5:
    "border-pink-200/80 bg-pink-50 text-pink-950 dark:border-pink-800 dark:bg-pink-950/40 dark:text-pink-100",
};

export function getCategoryDisplay(category: string): CategoryDisplay {
  const lower = category.trim().toLowerCase();
  if (!lower) {
    return { emoji: "📌", hue: "hash0" };
  }
  for (const row of PRESETS) {
    if (row.keywords.some((k) => lower.includes(k))) {
      return { emoji: row.emoji, hue: row.hue };
    }
  }
  const b = hashBucket(lower);
  return { emoji: "📌", hue: `hash${b}` as CategoryHue };
}
