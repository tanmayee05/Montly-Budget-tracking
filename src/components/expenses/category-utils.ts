import type { Expense } from "@/src/components/expenses/storage";

export function buildCategoryList(
  presets: string[],
  expenseList: Expense[],
): string[] {
  const set = new Set<string>();
  for (const p of presets) {
    const t = p.trim();
    if (t) set.add(t);
  }
  for (const e of expenseList) {
    const t = e.category.trim();
    if (t) set.add(t);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
