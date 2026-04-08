/** Preset category labels — single source for UI (see plan.md). */
export const PRESET_CATEGORIES = [
  "Food",
  "Transport",
  "Utilities",
  "Entertainment",
  "Shopping",
  "Health",
  "Other",
] as const;

export type PresetCategory = (typeof PRESET_CATEGORIES)[number];
