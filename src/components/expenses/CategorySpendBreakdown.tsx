"use client";

import type { Expense } from "@/src/components/expenses/storage";
import type { CategoryBudgetStore } from "@/src/components/expenses/category-budget-storage";
import { formatInr } from "@/src/components/expenses/format-inr";
import { spentByCategoryThisMonth } from "@/src/components/expenses/budget-math";
import {
  BudgetProgressBar,
  CategoryBadge,
  SECTION_HELPER_CLASS,
  SectionSubtitle,
} from "@/src/components/expenses/dashboard-ui";

type Props = {
  expenses: Expense[];
  store: CategoryBudgetStore;
};

function plannedForCategory(
  store: CategoryBudgetStore,
  category: string,
): number {
  const row = store.allocations.find((a) => a.category === category);
  return row?.amount ?? 0;
}

const MIX_SEGMENTS = [
  "bg-emerald-500 dark:bg-emerald-500",
  "bg-teal-500 dark:bg-teal-400",
  "bg-cyan-600 dark:bg-cyan-500",
  "bg-sky-600 dark:bg-sky-500",
  "bg-indigo-500 dark:bg-indigo-400",
  "bg-zinc-400 dark:bg-zinc-500",
] as const;

export function CategorySpendBreakdown({ expenses, store }: Props) {
  const spentMap = spentByCategoryThisMonth(expenses);
  const names = new Set<string>();
  for (const a of store.allocations) names.add(a.category);
  for (const k of spentMap.keys()) names.add(k);
  const categories = Array.from(names).sort((a, b) => a.localeCompare(b));

  if (categories.length === 0) {
    return null;
  }

  const mixRows = categories.map((cat) => ({
    cat,
    spent: spentMap.get(cat) ?? 0,
  }));
  const totalSpentMix = mixRows.reduce((s, r) => s + r.spent, 0);

  const positiveMix = mixRows.filter((r) => r.spent > 0);
  const mixSummary =
    totalSpentMix > 0
      ? positiveMix
          .map(
            (r) =>
              `${r.cat}: ${formatInr(r.spent)} (${((r.spent / totalSpentMix) * 100).toFixed(0)}%)`,
          )
          .join("; ")
      : "No spending recorded this month in listed categories.";

  return (
    <div className="mt-8 space-y-10 border-t border-emerald-200/50 pt-8 dark:border-emerald-900/40">
      {totalSpentMix > 0 ? (
        <div>
          <SectionSubtitle className="text-zinc-800 dark:text-zinc-200">
            📊 Spend mix (this month)
          </SectionSubtitle>
          <p className={`mt-1 ${SECTION_HELPER_CLASS}`}>
            Share of total spending across categories below (same data as the list).
          </p>
          <div
            className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-zinc-200 shadow-inner dark:bg-zinc-800"
            role="img"
            aria-label={`Spend mix by category: ${mixSummary}`}
          >
            {positiveMix.map((row, i) => {
              const pct = (row.spent / totalSpentMix) * 100;
              const color = MIX_SEGMENTS[i % MIX_SEGMENTS.length];
              return (
                <div
                  key={row.cat}
                  className={`min-h-full min-w-px motion-safe:transition-[width] motion-safe:duration-200 motion-reduce:transition-none ${color}`}
                  style={{ width: `${pct}%` }}
                  title={`${row.cat}: ${formatInr(row.spent)}`}
                />
              );
            })}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-2" aria-hidden="true">
            {positiveMix.map((row, i) => (
              <li key={`leg-${row.cat}`} className="flex items-center gap-1.5 text-xs">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${MIX_SEGMENTS[i % MIX_SEGMENTS.length]}`}
                />
                <CategoryBadge size="sm" fromCategory={row.cat} />
                <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                  {formatInr(row.spent)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div>
        <SectionSubtitle className="uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
          📊 By category
        </SectionSubtitle>
        <ul className="mt-4 flex flex-col gap-5">
          {categories.map((cat) => {
            const planned = plannedForCategory(store, cat);
            const spent = spentMap.get(cat) ?? 0;
            const pct =
              planned > 0 ? Math.min(100, (spent / planned) * 100) : spent > 0 ? 100 : 0;
            const over = planned > 0 && spent > planned;

            return (
              <li
                key={cat}
                className="rounded-xl border border-emerald-100/80 bg-gradient-to-r from-white/80 to-emerald-50/20 px-4 py-3 dark:border-emerald-900/35 dark:from-zinc-900/50 dark:to-emerald-950/20"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CategoryBadge fromCategory={cat} />
                  <span className="text-sm tabular-nums text-zinc-600 dark:text-zinc-400">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {formatInr(spent)}
                    </span>
                    {" / "}
                    <span>{formatInr(planned)}</span>
                    <span className="sr-only"> spent versus planned </span>
                  </span>
                </div>
                <div className="mt-2.5">
                  <BudgetProgressBar percent={pct} over={over} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
