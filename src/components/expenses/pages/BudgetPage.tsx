import { Link } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { buildCategoryList } from "@/src/components/expenses/category-utils";
import { CategoryBudgetPlanner } from "@/src/components/expenses/CategoryBudgetPlanner";
import { CategorySpendBreakdown } from "@/src/components/expenses/CategorySpendBreakdown";
import {
  hydrateInitialCategoryBudget,
  loadCategoryBudgetFromDisk,
  isCategoryPlanMeaningfullySet,
  type CategoryBudgetStore,
} from "@/src/components/expenses/category-budget-storage";
import { loadExpenses, type Expense } from "@/src/components/expenses/storage";
import { usePresetCategories } from "@/src/components/expenses/usePresetCategories";
import {
  DASHBOARD_CARD_DASHED_CLASS,
  SECTION_HELPER_CLASS,
  SectionTitle,
} from "@/src/components/expenses/dashboard-ui";

export function BudgetPage() {
  const { presets } = usePresetCategories();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categoryStore, setCategoryStore] = useState<CategoryBudgetStore>({
    allocations: [],
  });
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    const [ex, cat] = await Promise.all([
      loadExpenses(),
      loadCategoryBudgetFromDisk(),
    ]);
    setExpenses(ex);
    setCategoryStore(cat);
  }, []);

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
            e instanceof Error ? e.message : "Could not load budget data.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(
    () => buildCategoryList(presets, expenses),
    [presets, expenses],
  );

  const planSet = isCategoryPlanMeaningfullySet(categoryStore);

  return (
    <main className="flex flex-col gap-8 sm:gap-10" aria-label="Budget plan">
      {loadError ? (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100"
          role="alert"
        >
          {loadError}
        </p>
      ) : null}
      <header className="border-b border-emerald-200/60 pb-8 dark:border-emerald-900/40">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          💰 INR · This month
        </p>
        <h1 className="mt-2 bg-gradient-to-r from-emerald-700 via-teal-600 to-violet-600 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-emerald-400 dark:via-teal-400 dark:to-violet-400">
          Budget
        </h1>
        <p className={`mt-3 max-w-2xl text-sm leading-relaxed ${SECTION_HELPER_CLASS}`}>
          📊 Set planned amounts per category. Totals are stored in MariaDB via the REST API.
        </p>
        <p className="mt-4 text-sm font-medium">
          <Link
            to="/"
            className="font-medium text-emerald-700 underline-offset-2 transition-colors hover:underline dark:text-emerald-400"
          >
            ← Back to dashboard
          </Link>
        </p>
      </header>

      {!planSet ? (
        <section
          className={`${DASHBOARD_CARD_DASHED_CLASS} p-6`}
          aria-labelledby="budget-empty-guidance-heading"
        >
          <SectionTitle id="budget-empty-guidance-heading">
            No monthly plan yet
          </SectionTitle>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Enter at least one category amount below and save. Until then, the home page
            shows a prompt instead of spent / remaining totals. This does{" "}
            <span className="font-medium">not</span> set a hidden ₹0 cap.
          </p>
        </section>
      ) : null}

      <section aria-label="Category budget planner">
        <CategoryBudgetPlanner
          categories={categories}
          store={categoryStore}
          onSaved={refreshAll}
        />
      </section>

      <section aria-label="Spend by category">
        <CategorySpendBreakdown expenses={expenses} store={categoryStore} />
      </section>
    </main>
  );
}
