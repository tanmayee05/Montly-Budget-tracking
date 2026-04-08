import { useMemo } from "react";
import { PRESET_CATEGORIES } from "@/src/server/constants/categories";

type State = {
  presets: string[];
  error: string | null;
  loading: boolean;
};

/** Presets from shared constants (Vite SPA — no HTTP). */
export function usePresetCategories(): State {
  return useMemo(
    () => ({
      presets: [...PRESET_CATEGORIES],
      error: null,
      loading: false,
    }),
    [],
  );
}
