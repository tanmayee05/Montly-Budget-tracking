import { Link } from "react-router-dom";
import type { Expense } from "@/src/components/expenses/storage";
import type { CategoryBudgetStore } from "@/src/components/expenses/category-budget-storage";
import { isCategoryPlanMeaningfullySet } from "@/src/components/expenses/category-budget-storage";
import { formatInr } from "@/src/components/expenses/format-inr";
import {
  computeRemaining,
  sumSpentThisMonth,
  totalPlannedFromAllocations,
} from "@/src/components/expenses/budget-math";
import {
  DASHBOARD_CARD_CLASS,
  DASHBOARD_CARD_DASHED_CLASS,
  SECTION_HELPER_CLASS,
  SectionTitle,
  StatTile,
} from "@/src/components/expenses/dashboard-ui";

type Props = {
  expenses: Expense[];
  categoryStore: CategoryBudgetStore;
};

/** Compact KPI strip for dashboard home only (no per-category chart). */
export function BudgetSummary({ expenses, categoryStore }: Props) {
  const totalPlanned = totalPlannedFromAllocations(categoryStore.allocations);
  const meaningful = isCategoryPlanMeaningfullySet(categoryStore);

  if (!meaningful) {
    return (
      <section
        className={`${DASHBOARD_CARD_DASHED_CLASS} p-6 shadow-md`}
        aria-labelledby="budget-summary-empty-heading"
      >
        <SectionTitle id="budget-summary-empty-heading">
          💰 Budget
        </SectionTitle>
        <p className="mt-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          No monthly plan yet. Set category budgets on the{" "}
          <Link
            to="/budget"
            className="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
          >
            Budget
          </Link>{" "}
          page — we&apos;ll show spent, plan, and remaining here in color.
        </p>
      </section>
    );
  }

  const spent = sumSpentThisMonth(expenses);
  const remaining = computeRemaining(totalPlanned, spent);
  const over = spent > totalPlanned;
  const remainingVariant = remaining < 0 ? "danger" : "remaining";

  return (
    <section
      className={`${DASHBOARD_CARD_CLASS} p-6 shadow-md ${
        over
          ? "border-amber-400/90 bg-gradient-to-br from-amber-50 via-white to-rose-50/40 dark:border-amber-600 dark:from-amber-950/40 dark:via-zinc-900 dark:to-rose-950/30"
          : ""
      }`}
      aria-labelledby="budget-summary-heading"
    >
      <SectionTitle id="budget-summary-heading">📊 This month</SectionTitle>
      <p className={`mt-2 ${SECTION_HELPER_CLASS}`}>
        Planned total {formatInr(totalPlanned)} —{" "}
        <Link
          to="/budget"
          className="font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
        >
          Edit on Budget
        </Link>
      </p>
      {over ? (
        <p
          className="mt-4 flex items-start gap-2 rounded-xl border-2 border-amber-500/80 bg-amber-100/95 px-4 py-3 text-sm font-semibold text-amber-950 shadow-sm dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-100"
          role="status"
        >
          <span aria-hidden className="text-lg leading-none">
            ⚠️
          </span>
          <span>
            Over budget — spending exceeds your planned monthly total.
          </span>
        </p>
      ) : null}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <StatTile variant="spent" label="Spent" value={formatInr(spent)} />
        <StatTile
          variant="budget"
          label="Budget (sum)"
          value={formatInr(totalPlanned)}
        />
        <StatTile
          variant={remainingVariant}
          label="Remaining"
          value={formatInr(remaining)}
          valueClassName={
            remaining < 0 ? "text-red-700 dark:text-red-400" : ""
          }
        />
      </div>
    </section>
  );
}
