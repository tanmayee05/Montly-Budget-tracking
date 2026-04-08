import { useEffect, useState } from "react";
import { validateCategoryBudgetsSave } from "@/src/lib/categoryBudgetValidate";
import {
  saveCategoryBudgetStore,
  type CategoryBudgetStore,
} from "@/src/components/expenses/category-budget-storage";
import {
  DashboardCard,
  SECTION_HELPER_CLASS,
  SectionTitle,
  formControlClass,
  primaryButtonClass,
} from "@/src/components/expenses/dashboard-ui";

type Props = {
  categories: string[];
  store: CategoryBudgetStore;
  onSaved?: () => void;
};

function storeToAmountStrings(
  store: CategoryBudgetStore,
  categories: string[],
): Record<string, string> {
  const fromStore: Record<string, number> = {};
  for (const a of store.allocations) {
    fromStore[a.category] = a.amount;
  }
  const out: Record<string, string> = {};
  for (const c of categories) {
    out[c] = String(fromStore[c] ?? 0);
  }
  return out;
}

function rowFieldMessages(
  fieldErrors: Record<string, string[]>,
  index: number,
): string[] {
  const amountKey = `allocations.${index}.amount`;
  const categoryKey = `allocations.${index}.category`;
  return [
    ...(fieldErrors[amountKey] ?? []),
    ...(fieldErrors[categoryKey] ?? []),
  ];
}

export function CategoryBudgetPlanner({
  categories,
  store,
  onSaved,
}: Props) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [status, setStatus] = useState<"idle" | "saving" | "ok">("idle");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync when parent store or category list updates
    setInputs(storeToAmountStrings(store, categories));
    setFieldErrors({});
  }, [store, categories]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (categories.length === 0) return;
    setFieldErrors({});
    setStatus("saving");
    const allocations = categories.map((category) => ({
      category,
      amount: Number(inputs[category] ?? 0),
    }));
    const result = validateCategoryBudgetsSave({ allocations });
    if (!result.success) {
      setFieldErrors(result.fieldErrors);
      setStatus("idle");
      return;
    }
    try {
      await saveCategoryBudgetStore(result.data);
    } catch {
      setStatus("idle");
      setFieldErrors({
        _root: ["Could not save category budgets. Is the API running?"],
      });
      return;
    }
    setStatus("ok");
    onSaved?.();
    setTimeout(() => setStatus("idle"), 2000);
  }

  const hasCategories = categories.length > 0;
  const flatErrors = Object.entries(fieldErrors).filter(
    ([k]) => !k.startsWith("allocations."),
  );
  const errorSummary = flatErrors.flatMap(([, v]) => v);

  return (
    <DashboardCard variant="tint-violet" aria-labelledby="category-budget-heading">
      <SectionTitle id="category-budget-heading">📊 Category budgets</SectionTitle>
      <p className={`mt-2 ${SECTION_HELPER_CLASS} sm:text-sm`}>
        Plan spending in INR for each category this month. Your overall monthly budget is
        the{" "}
        <span className="font-semibold text-zinc-800 dark:text-zinc-200">sum</span> of
        these amounts.
      </p>
      {!hasCategories ? (
        <p className="mt-5 rounded-xl border-2 border-dashed border-violet-200/80 bg-gradient-to-r from-violet-50/70 to-emerald-50/40 px-4 py-4 text-sm text-violet-950 dark:border-violet-700 dark:from-violet-950/30 dark:to-emerald-950/20 dark:text-violet-100" role="status">
          Add at least one expense (or wait for preset categories) to set per-category
          budgets here.
        </p>
      ) : null}
      {hasCategories ? (
        <form className="mt-5 flex flex-col gap-5" onSubmit={handleSubmit}>
          <div
            role="group"
            aria-labelledby="category-budget-rows-label"
            className="rounded-xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/40 via-white to-violet-50/30 p-4 dark:border-emerald-800/45 dark:from-emerald-950/20 dark:via-zinc-900/50 dark:to-violet-950/20"
          >
            <p
              id="category-budget-rows-label"
              className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Planned amounts (INR)
            </p>
            <ul className="mt-4 flex flex-col gap-4">
            {categories.map((cat, index) => {
              const rowId = `cat-budget-${encodeURIComponent(cat)}`;
              const rowMsgs = rowFieldMessages(fieldErrors, index);
              return (
                <li
                  key={cat}
                  className="flex flex-col gap-2 rounded-lg border-b border-emerald-100/80 pb-4 last:border-0 dark:border-emerald-900/40 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                >
                  <label
                    htmlFor={rowId}
                    className="min-w-0 shrink-0 pt-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200 sm:w-44"
                  >
                    {cat}
                  </label>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:max-w-xs">
                    <input
                      id={rowId}
                      type="number"
                      min={0}
                      step="0.01"
                      inputMode="decimal"
                      value={inputs[cat] ?? "0"}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [cat]: e.target.value }))
                      }
                      className={formControlClass}
                      aria-label={`Planned budget for ${cat} in INR`}
                      aria-invalid={rowMsgs.length > 0}
                      aria-describedby={
                        rowMsgs.length > 0 ? `${rowId}-error` : undefined
                      }
                    />
                    {rowMsgs.length > 0 ? (
                      <p
                        id={`${rowId}-error`}
                        className="text-sm text-red-600 dark:text-red-400"
                        role="alert"
                      >
                        {rowMsgs.join(" ")}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
          </div>
          {errorSummary.length > 0 ? (
            <div
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100"
              role="alert"
            >
              {errorSummary.join(" ")}
            </div>
          ) : null}
          <button
            type="submit"
            disabled={status === "saving"}
            className={primaryButtonClass}
          >
            {status === "saving" ? "Saving…" : "Save category budgets"}
          </button>
          {status === "ok" ? (
            <p
              className="rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-3 text-sm font-semibold text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"
              role="status"
            >
              ✅ Category budgets saved.
            </p>
          ) : null}
        </form>
      ) : null}
    </DashboardCard>
  );
}
