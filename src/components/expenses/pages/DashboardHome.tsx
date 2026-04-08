import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { BudgetSummary } from "@/src/components/expenses/BudgetSummary";
import { ExpenseListItem } from "@/src/components/expenses/ExpenseListItem";
import { formatInr } from "@/src/components/expenses/format-inr";
import {
  hydrateInitialCategoryBudget,
  type CategoryBudgetStore,
} from "@/src/components/expenses/category-budget-storage";
import { loadExpenses, type Expense } from "@/src/components/expenses/storage";
import { sumSpentThisMonth } from "@/src/components/expenses/budget-math";
import {
  DashboardCard,
  SECTION_HELPER_CLASS,
  SectionTitle,
  StatTile,
} from "@/src/components/expenses/dashboard-ui";

const RECENT_CAP = 10;

function sortByDateDesc(a: Expense, b: Expense): number {
  return b.date.localeCompare(a.date);
}

const linkClass =
  "font-medium text-emerald-700 underline-offset-2 transition-colors hover:text-emerald-800 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300";

export function DashboardHome() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categoryStore, setCategoryStore] = useState<CategoryBudgetStore>({
    allocations: [],
  });
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [ex, cat] = await Promise.all([
          loadExpenses(),
          hydrateInitialCategoryBudget(),
        ]);
        if (!cancelled) {
          setExpenses(ex);
          setCategoryStore(cat);
          setLoadError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(
            e instanceof Error ? e.message : "Could not load dashboard data.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const recent = [...expenses].sort(sortByDateDesc).slice(0, RECENT_CAP);
  const spentMonth = sumSpentThisMonth(expenses);

  return (
    <main className="flex flex-col gap-8 sm:gap-10" aria-label="Expense dashboard">
      {loadError ? (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100"
          role="alert"
        >
          {loadError} — check that MariaDB is running and{" "}
          <code className="rounded bg-red-100 px-1 dark:bg-red-900/80">npm run dev:api</code>{" "}
          (or <code className="rounded bg-red-100 px-1 dark:bg-red-900/80">npm run dev</code>)
          is active.
        </p>
      ) : null}
      <header className="border-b border-emerald-200/60 pb-8 dark:border-emerald-900/40">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          💰 INR · This month
        </p>
        <h1 className="mt-2 bg-gradient-to-r from-emerald-700 via-teal-600 to-violet-600 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-emerald-400 dark:via-teal-400 dark:to-violet-400">
          Dashboard
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Quick view of this month&apos;s spending and budget. Manage the full list, add
          entries, or edit your plan using the links below.
        </p>
        <p className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
          <Link to="/add" className={linkClass}>
            ➕ Add expense
          </Link>
          <Link to="/expenses" className={linkClass}>
            📋 All expenses
          </Link>
          <Link to="/budget" className={linkClass}>
            📊 Budget
          </Link>
        </p>
      </header>

      <section aria-label="Budget summary">
        <BudgetSummary expenses={expenses} categoryStore={categoryStore} />
      </section>

      <DashboardCard variant="tint-emerald" aria-labelledby="dash-month-heading">
        <SectionTitle id="dash-month-heading">💸 Spending this month</SectionTitle>
        <div className="mt-4">
          <StatTile
            variant="spent"
            label="Total (INR)"
            value={formatInr(spentMonth)}
          />
        </div>
        <p className={`mt-3 ${SECTION_HELPER_CLASS}`}>
          📅 Includes expenses dated in the current calendar month (local time).
        </p>
      </DashboardCard>

      <DashboardCard variant="tint-violet" aria-labelledby="dash-recent-heading">
        <SectionTitle id="dash-recent-heading">Recent expenses</SectionTitle>
        <p className={`mt-2 ${SECTION_HELPER_CLASS}`}>
          Up to {RECENT_CAP} latest by date.{" "}
          <Link to="/expenses" className={linkClass}>
            View all
          </Link>
        </p>
        {recent.length === 0 ? (
          <div
            className="mt-4 rounded-2xl border border-dashed border-violet-200/80 bg-violet-50/50 px-4 py-5 text-center dark:border-violet-800 dark:bg-violet-950/25"
            role="status"
          >
            <p className="text-sm font-medium text-violet-950 dark:text-violet-100">
              No expenses yet ✨
            </p>
            <p className="mt-2 text-xs text-violet-800/90 dark:text-violet-200/80">
              <Link to="/add" className={linkClass}>
                Add one
              </Link>{" "}
              to see it here.
            </p>
          </div>
        ) : (
          <ul className="mt-4" aria-label="Recent expense entries">
            {recent.map((e) => (
              <ExpenseListItem key={e.id} expense={e} variant="compact" />
            ))}
          </ul>
        )}
      </DashboardCard>
    </main>
  );
}
