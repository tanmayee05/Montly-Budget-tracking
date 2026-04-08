import {
  categoryBudgetStoreSchema,
  type CategoryBudgetStoreInput,
} from "@/src/server/validation/category-budgets";

export const CATEGORY_BUDGET_STORAGE_KEY = "expense-category-budget:v1";

export type CategoryBudgetStore = CategoryBudgetStoreInput;

const emptyStore = (): CategoryBudgetStore => ({ allocations: [] });

export function totalPlannedInStore(store: CategoryBudgetStore): number {
  return store.allocations.reduce((s, a) => s + a.amount, 0);
}

export function isCategoryPlanMeaningfullySet(store: CategoryBudgetStore): boolean {
  return totalPlannedInStore(store) > 0;
}

export async function loadCategoryBudgetFromDisk(): Promise<CategoryBudgetStore> {
  const res = await fetch("/api/category-budget");
  if (!res.ok) {
    throw new Error(`Failed to load category budget (${res.status})`);
  }
  const parsed: unknown = await res.json();
  const result = categoryBudgetStoreSchema.safeParse(parsed);
  if (!result.success) return emptyStore();
  return result.data;
}

/** Load from API (no localStorage legacy path when using MariaDB). */
export async function hydrateInitialCategoryBudget(): Promise<CategoryBudgetStore> {
  return loadCategoryBudgetFromDisk();
}

export async function saveCategoryBudgetStore(store: CategoryBudgetStore): Promise<void> {
  const payload = categoryBudgetStoreSchema.parse(store);
  const res = await fetch("/api/category-budget", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Save failed (${res.status})`);
  }
}
