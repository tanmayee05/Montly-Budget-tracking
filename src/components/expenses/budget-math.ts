import type { Expense } from "@/src/components/expenses/storage";

/** `dateStr` is `YYYY-MM-DD`; compares calendar month in the user's local timezone. */
export function isExpenseDateInCurrentLocalMonth(
  dateStr: string,
  now: Date = new Date(),
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const expenseYm = dateStr.slice(0, 7);
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const currentYm = `${y}-${String(m).padStart(2, "0")}`;
  return expenseYm === currentYm;
}

export function sumSpentThisMonth(
  expenses: Expense[],
  now: Date = new Date(),
): number {
  return expenses
    .filter((e) => isExpenseDateInCurrentLocalMonth(e.date, now))
    .reduce((sum, e) => sum + e.amount, 0);
}

export function computeRemaining(budgetAmount: number, spent: number): number {
  return budgetAmount - spent;
}

/** Sum of planned amounts — headline monthly budget (003). */
export function totalPlannedFromAllocations(
  allocations: { amount: number }[],
): number {
  return allocations.reduce((s, a) => s + a.amount, 0);
}

/** Spent this calendar month per expense category (local month). */
export function spentByCategoryThisMonth(
  expenses: Expense[],
  now: Date = new Date(),
): Map<string, number> {
  const map = new Map<string, number>();
  for (const e of expenses) {
    if (!isExpenseDateInCurrentLocalMonth(e.date, now)) continue;
    const prev = map.get(e.category) ?? 0;
    map.set(e.category, prev + e.amount);
  }
  return map;
}
