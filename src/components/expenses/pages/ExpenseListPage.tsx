"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { buildCategoryList } from "@/src/components/expenses/category-utils";
import { DeleteConfirmDialog } from "@/src/components/expenses/DeleteConfirmDialog";
import { EditExpenseDialog } from "@/src/components/expenses/EditExpenseDialog";
import { ExpenseListItem } from "@/src/components/expenses/ExpenseListItem";
import { formatInr } from "@/src/components/expenses/format-inr";
import {
  loadExpenses,
  removeExpense,
  type Expense,
} from "@/src/components/expenses/storage";
import { uploadReceipt } from "@/src/components/receipts/receipts-api";
import { usePresetCategories } from "@/src/components/expenses/usePresetCategories";
import {
  DashboardCard,
  DASHBOARD_CARD_DASHED_CLASS,
  SECTION_HELPER_CLASS,
  SectionTitle,
  formControlClass,
} from "@/src/components/expenses/dashboard-ui";

const ALL = "";

function sortByDateDesc(a: Expense, b: Expense): number {
  return b.date.localeCompare(a.date);
}

function matchesDateRange(expenseDate: string, from: string, to: string): boolean {
  if (from && expenseDate < from) return false;
  if (to && expenseDate > to) return false;
  return true;
}

export function ExpenseListPage() {
  const { presets } = usePresetCategories();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categoryFilter, setCategoryFilter] = useState(ALL);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [editing, setEditing] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const [attachError, setAttachError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setExpenses(await loadExpenses());
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const ex = await loadExpenses();
        if (!cancelled) setExpenses(ex);
      } catch {
        if (!cancelled) setExpenses([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const categoryOptions = useMemo(
    () => buildCategoryList(presets, expenses),
    [presets, expenses],
  );

  const visible = useMemo(() => {
    let base =
      categoryFilter === ALL
        ? expenses
        : expenses.filter((e) => e.category === categoryFilter);
    if (dateFrom || dateTo) {
      base = base.filter((e) => matchesDateRange(e.date, dateFrom, dateTo));
    }
    return [...base].sort(sortByDateDesc);
  }, [expenses, categoryFilter, dateFrom, dateTo]);

  const hasActiveFilters =
    categoryFilter !== ALL || dateFrom !== "" || dateTo !== "";

  function clearFilters() {
    setCategoryFilter(ALL);
    setDateFrom("");
    setDateTo("");
  }

  async function handleDeleteConfirm() {
    if (deleting) {
      try {
        await removeExpense(deleting.id);
        await refresh();
      } catch {
        /* keep dialog closed; list refresh may show stale row until retry */
      }
    }
    setDeleting(null);
  }

  async function handleAttachReceipt(expenseId: string, file: File) {
    setAttachError(null);
    try {
      await uploadReceipt(file, { expenseId });
      await refresh();
    } catch (err) {
      setAttachError(
        err instanceof Error ? err.message : "Could not attach receipt.",
      );
    }
  }

  return (
    <main className="flex flex-col gap-8 sm:gap-10" aria-label="All expenses">
      <header className="border-b border-emerald-200/60 pb-8 dark:border-emerald-900/40">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          💰 INR
        </p>
        <h1 className="mt-2 bg-gradient-to-r from-emerald-700 via-teal-600 to-violet-600 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-emerald-400 dark:via-teal-400 dark:to-violet-400">
          Expenses
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          📋 Full list with category filter. Edit or delete rows as needed. Data stays in this
          MariaDB via the API.
        </p>
      </header>

      <DashboardCard variant="tint-violet" aria-labelledby="expense-filter-heading">
        <SectionTitle id="expense-filter-heading">Filter by category</SectionTitle>
        <p className={`mt-2 ${SECTION_HELPER_CLASS}`}>
          Preset categories and any category you have used on an expense appear here.
        </p>
        <div className="mt-4">
          <label htmlFor="expense-category-filter" className="sr-only">
            Category
          </label>
          <select
            id="expense-category-filter"
            className={formControlClass}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value={ALL}>All categories</option>
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </DashboardCard>

      <DashboardCard variant="tint-violet" aria-labelledby="expense-date-filter-heading">
        <SectionTitle id="expense-date-filter-heading">Filter by date</SectionTitle>
        <p className={`mt-2 ${SECTION_HELPER_CLASS}`}>
          Optional range on each expense&apos;s <strong>transaction date</strong> (YYYY-MM-DD).
          Leave a field empty for an open-ended range.
        </p>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex min-w-[10rem] flex-1 flex-col gap-1">
            <label htmlFor="expense-date-from" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              From
            </label>
            <input
              id="expense-date-from"
              type="date"
              className={formControlClass}
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="flex min-w-[10rem] flex-1 flex-col gap-1">
            <label htmlFor="expense-date-to" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              To
            </label>
            <input
              id="expense-date-to"
              type="date"
              className={formControlClass}
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          {hasActiveFilters ? (
            <button
              type="button"
              className="min-h-11 rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </DashboardCard>

      {visible.length === 0 ? (
        <section
          className={`${DASHBOARD_CARD_DASHED_CLASS} px-6 py-10 text-center`}
          aria-labelledby="expense-list-empty-heading"
        >
          <SectionTitle id="expense-list-empty-heading">
            {expenses.length === 0 ? "No expenses yet" : "No matches"}
          </SectionTitle>
          <p className={`mx-auto mt-3 max-w-md text-sm leading-relaxed ${SECTION_HELPER_CLASS}`}>
            {expenses.length === 0
              ? "Add an expense from the Add page."
              : "Try a different category, adjust the date range, or use Clear filters."}
          </p>
        </section>
      ) : (
        <DashboardCard aria-labelledby="expense-list-heading" padded={false}>
          {attachError ? (
            <p
              className="border-b border-red-200/90 bg-red-50/90 px-6 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200"
              role="alert"
            >
              {attachError}
            </p>
          ) : null}
          <div className="border-b border-zinc-200/90 px-6 py-5 dark:border-zinc-800">
            <SectionTitle id="expense-list-heading">All entries</SectionTitle>
            <p className={`mt-2 ${SECTION_HELPER_CLASS}`}>
              {visible.length} shown
              {hasActiveFilters ? " · filtered" : ""}, sorted by date (newest first).
            </p>
          </div>
          <ul
            className="divide-y divide-zinc-200/90 dark:divide-zinc-800"
            aria-label="Expense list"
          >
            {visible.map((e) => (
              <ExpenseListItem
                key={e.id}
                expense={e}
                variant="full"
                onEdit={() => setEditing(e)}
                onDelete={() => setDeleting(e)}
                onAttachReceipt={
                  e.receiptId
                    ? undefined
                    : (file) => void handleAttachReceipt(e.id, file)
                }
              />
            ))}
          </ul>
        </DashboardCard>
      )}

      <EditExpenseDialog
        expense={editing}
        open={editing !== null}
        onClose={() => setEditing(null)}
        onSaved={refresh}
      />

      <DeleteConfirmDialog
        open={deleting !== null}
        title="⚠️ Delete expense?"
        message={
          deleting
            ? (() => {
                const fmt = formatInr(deleting.amount);
                const desc =
                  deleting.description.length > 80
                    ? `${deleting.description.slice(0, 80)}…`
                    : deleting.description;
                return `Remove “${desc}” (${fmt} on ${deleting.date})? This cannot be undone.`;
              })()
            : ""
        }
        onCancel={() => setDeleting(null)}
        onConfirm={handleDeleteConfirm}
      />
    </main>
  );
}
